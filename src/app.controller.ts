import { Controller, Get, Redirect, Req } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUser } from './auth/auth.middleware';

@Controller()
export class AppController {
  @Get()
  @Redirect('/dashboard')
  getHome(@Req() req: Request) {
    const user = (req as Request & { user?: AuthUser }).user;
    return {
      url: user?.role === 'admin' ? '/admin/dashboard' : '/dashboard',
    };
  }
}
