import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import type { AuthUser } from '../auth/auth.middleware';

@Controller()
export class DashboardController {
  constructor(private readonly usersService: UsersService) {}

  @Get('dashboard')
  async getDashboard(@Req() req: Request, @Res() res: Response) {
    const authUser = (req as Request & { user: AuthUser }).user;
    const user = await this.usersService.findById(authUser.id);
    if (!user) throw new UnauthorizedException('User tidak ditemukan');

    // Admin diarahkan ke dashboard admin
    if (user.role === 'admin') {
      return res.redirect('/admin/dashboard');
    }

    const joinedDate = user.createdAt
      ? new Date(user.createdAt).toLocaleDateString('id-ID', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : '';
    return res.render('dashboard', { user, joinedDate });
  }

  @Patch('api/user/profile')
  async updateProfile(
    @Req() req: Request,
    @Body()
    body: { name?: string; currentPassword?: string; newPassword?: string },
  ) {
    const authUser = (req as Request & { user: AuthUser }).user;
    const user = await this.usersService.findById(authUser.id);
    if (!user) throw new UnauthorizedException('User tidak ditemukan');

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        throw new BadRequestException('Nama tidak boleh kosong');
      }
      await this.usersService.updateName(user.id, name);
    }

    if (body.newPassword) {
      const currentPassword = String(body.currentPassword || '');
      const passwordHash = await this.usersService.getPasswordHash(user.id);
      const isValid = passwordHash
        ? await bcrypt.compare(currentPassword, passwordHash)
        : false;
      if (!isValid) {
        throw new BadRequestException('Kata sandi saat ini salah');
      }

      const newPassword = String(body.newPassword);
      if (newPassword.length < 8) {
        throw new BadRequestException('Kata sandi baru minimal 8 karakter');
      }
      if (newPassword === currentPassword) {
        throw new BadRequestException(
          'Kata sandi baru tidak boleh sama dengan kata sandi lama',
        );
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await this.usersService.updatePassword(user.id, newHash);
    }

    return { message: 'Profil berhasil diperbarui' };
  }
}
