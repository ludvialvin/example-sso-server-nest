import { Injectable, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response, NextFunction } from 'express';
import { UsersService } from '../users/users.service';

const PUBLIC_PATHS = [
  '/login',
  '/silent-check',
  '/api/auth/login',
  '/api/auth/silent-refresh',
  '/api/auth/logout',
];

const REFRESH_COOKIE = 'sso_refresh_token';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const path = req.originalUrl.split('?')[0];
    const cookies = req.cookies as Record<string, string> | undefined;

    if (path.startsWith('/styles.css') || path === '/favicon.ico') {
      return next();
    }

    const refreshToken = cookies?.[REFRESH_COOKIE];

    if (refreshToken) {
      try {
        const payload = this.jwtService.verify<{ sub: string; email: string }>(
          refreshToken,
          {
            secret:
              process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key',
          },
        );

        const user = await this.usersService.findById(payload.sub);
        if (user) {
          // Redirect user yang sudah login agar tidak membuka halaman login
          if (path === '/login') {
            return res.redirect(
              user.role === 'admin' ? '/admin/dashboard' : '/dashboard',
            );
          }

          (req as Request & { user: AuthUser }).user = {
            id: user.id,
            email: user.email,
            name: user.name ?? null,
            role: user.role,
          };
          return next();
        }
      } catch {
        // Token tidak valid / kedaluwarsa, lanjut ke penanganan di bawah.
      }
    }

    if (PUBLIC_PATHS.includes(path)) {
      return next();
    }

    if (req.method === 'GET' && !path.startsWith('/api/')) {
      return res.redirect(
        `/login?redirect=${encodeURIComponent(req.originalUrl)}`,
      );
    }

    res.status(401).json({ message: 'Unauthorized' });
  }
}
