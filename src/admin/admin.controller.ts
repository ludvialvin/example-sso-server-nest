import { Controller, Get, Res, Req } from '@nestjs/common';
import type { Request, Response } from 'express';
import { UsersService } from '../users/users.service';
import { LoginLogService } from '../login-log/login-log.service';
import type { AuthUser } from '../auth/auth.middleware';

@Controller()
export class AdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly loginLogService: LoginLogService,
  ) {}

  @Get('admin/dashboard')
  async getAdminDashboard(@Req() req: Request, @Res() res: Response) {
    const authUser = (req as Request & { user: AuthUser }).user;
    const user = await this.usersService.findById(authUser.id);
    if (!user || user.role !== 'admin') {
      return res.redirect('/dashboard');
    }

    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    const [
      totalUsers,
      totalLogins,
      activeUsers,
      loginsToday,
      loginsPerUser,
      recentLogins,
      loginsPerDay,
    ] = await Promise.all([
      this.usersService.countUsers(),
      this.loginLogService.countAll(),
      this.loginLogService.countActiveUsers(),
      this.loginLogService.countSince(startOfToday),
      this.loginLogService.loginsPerUser(20),
      this.loginLogService.recentLogins(15),
      this.loginLogService.loginsPerDay(14),
    ]);

    const formatDateTime = (value?: Date | string) =>
      value
        ? new Date(value).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '-';

    const maxCount = Math.max(1, ...loginsPerDay.map((d) => d.count));

    return res.render('admin-dashboard', {
      user,
      stats: { totalUsers, totalLogins, activeUsers, loginsToday },
      loginsPerUser: loginsPerUser.map((row) => ({
        email: row.email,
        logins: Number(row.logins),
        lastLogin: formatDateTime(row.lastLogin),
      })),
      recentLogins: recentLogins.map((row) => ({
        email: row.email,
        ip: row.ip || '-',
        userAgent: row.userAgent || '-',
        loggedInAt: formatDateTime(row.loggedInAt),
      })),
      loginsPerDay: loginsPerDay.map((d) => ({
        count: d.count,
        label: new Date(`${d.day}T00:00:00`).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
        }),
        heightPct: Math.round((d.count / maxCount) * 100),
      })),
      hasLogins: totalLogins > 0,
    });
  }
}
