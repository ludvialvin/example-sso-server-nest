// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  // 1. Validasi Kredensial User
  async validateUser(email: string, pass: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;

    const isPasswordValid = await bcrypt.compare(pass, user.passwordHash);
    if (!isPasswordValid) return null;

    const { passwordHash: _ignored, ...result } = user;
    void _ignored;
    return result;
  }

  // 2. Generate Access Token (Short-lived) & Refresh Token (Long-lived)
  generateTokens(user: { id: string; email: string; role?: string }) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET || 'super-secret-access-key',
      expiresIn: '15m', // Access token berlaku 15 menit
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key',
      expiresIn: '7d', // Refresh token berlaku 7 hari
    });

    return { accessToken, refreshToken };
  }

  // 3. Verifikasi & Perbarui Token (Rotate Refresh Token)
  rotateRefreshToken(refreshToken: string) {
    try {
      // Verifikasi token signature
      const payload = this.jwtService.verify<{
        sub: string;
        email: string;
        role?: string;
      }>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key',
      });

      const user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      };
      const tokens = this.generateTokens(user);

      return {
        accessToken: tokens.accessToken,
        newRefreshToken: tokens.refreshToken,
        user,
      };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
