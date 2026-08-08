import {
  Controller,
  Get,
  Post,
  Body,
  Res,
  Req,
  Render,
  UnauthorizedException,
  Query,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { LoginLogService } from '../login-log/login-log.service';

@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly loginLogService: LoginLogService,
  ) {}

  // 1. UI PAGE: Halaman Login Utama SSO (HBS)
  @Get('login')
  @Render('login')
  getLoginPage(@Query('redirect') redirect: string) {
    return { redirectUrl: redirect || '' };
  }

  // 2. UI PAGE: Hidden Iframe Silent Check (Cross-domain fallback)
  @Get('silent-check')
  @Render('silent-check')
  getSilentCheckPage() {
    return {};
  }

  // 3. API: Submit Form Login
  @Post('api/auth/login')
  async login(
    @Body() body: { email: string; pass: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.validateUser(body.email, body.pass);
    if (!user) throw new UnauthorizedException('Kredensial salah');

    const { accessToken, refreshToken } = this.authService.generateTokens(user);

    // Catat aktivitas login untuk kebutuhan analytics
    await this.loginLogService.recordLogin({
      userId: user.id,
      email: user.email,
      ip: req.ip || undefined,
      userAgent: req.headers['user-agent'] || undefined,
    });

    // Cookie Sesi Utama (Shared di Wildcard Domain)
    res.cookie('sso_refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      domain: process.env.COOKIE_DOMAIN || 'localhost', // Gunakan '.domain.com' di production
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 Hari
    });

    return { message: 'Login berhasil', accessToken, user };
  }

  // 4. API: Silent Refresh Token (Dipanggil di Background oleh Client App)
  @Post('api/auth/silent-refresh')
  silentRefresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cookies = req.cookies as Record<string, string> | undefined;
    const refreshToken: string | undefined = cookies?.['sso_refresh_token'];
    if (!refreshToken) {
      throw new UnauthorizedException('No SSO Session Cookie found');
    }

    try {
      const { accessToken, newRefreshToken, user } =
        this.authService.rotateRefreshToken(refreshToken);

      // Perbarui Cookie
      res.cookie('sso_refresh_token', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        domain: process.env.COOKIE_DOMAIN || 'localhost',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return { accessToken, user };
    } catch {
      res.clearCookie('sso_refresh_token', {
        domain: process.env.COOKIE_DOMAIN || 'localhost',
      });
      throw new UnauthorizedException('Session expired');
    }
  }

  // 5. API: Logout Global
  @Post('api/auth/logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('sso_refresh_token', {
      domain: process.env.COOKIE_DOMAIN || 'localhost',
    });
    return { message: 'Logged out successfully' };
  }
}
