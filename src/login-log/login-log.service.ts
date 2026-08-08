import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { LoginLog } from './login-log.entity';

export interface RecordLoginData {
  userId: string;
  email: string;
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class LoginLogService {
  constructor(
    @InjectRepository(LoginLog)
    private readonly loginLogRepository: Repository<LoginLog>,
  ) {}

  recordLogin(data: RecordLoginData) {
    const log = this.loginLogRepository.create({
      userId: data.userId,
      email: data.email,
      ip: data.ip || null,
      userAgent: data.userAgent || null,
    });
    return this.loginLogRepository.save(log);
  }

  countAll() {
    return this.loginLogRepository.count();
  }

  countSince(date: Date) {
    return this.loginLogRepository.count({
      where: { loggedInAt: MoreThanOrEqual(date) },
    });
  }

  async countActiveUsers() {
    const row = await this.loginLogRepository
      .createQueryBuilder('log')
      .select('COUNT(DISTINCT log.userId)', 'count')
      .getRawOne<{ count: string }>();
    return Number(row?.count ?? 0);
  }

  async loginsPerUser(limit = 20) {
    return this.loginLogRepository
      .createQueryBuilder('log')
      .select('log.userId', 'userId')
      .addSelect('log.email', 'email')
      .addSelect('COUNT(*)', 'logins')
      .addSelect('MAX(log.loggedInAt)', 'lastLogin')
      .groupBy('log.userId')
      .addGroupBy('log.email')
      .orderBy('logins', 'DESC')
      .addOrderBy('lastLogin', 'DESC')
      .limit(limit)
      .getRawMany<{
        userId: string;
        email: string;
        logins: string;
        lastLogin: Date;
      }>();
  }

  recentLogins(limit = 15) {
    return this.loginLogRepository.find({
      order: { loggedInAt: 'DESC' },
      take: limit,
    });
  }

  async loginsPerDay(days = 14) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const since = new Date(today);
    since.setDate(since.getDate() - (days - 1));

    const rows = await this.loginLogRepository
      .createQueryBuilder('log')
      .select("to_char(date_trunc('day', log.loggedInAt), 'YYYY-MM-DD')", 'day')
      .addSelect('COUNT(*)', 'count')
      .where('log.loggedInAt >= :since', { since })
      .groupBy('day')
      .orderBy('day', 'ASC')
      .getRawMany<{ day: string; count: string }>();

    const byDay = new Map<string, number>();
    for (const row of rows) byDay.set(row.day, Number(row.count));

    const result: { day: string; count: number }[] = [];
    for (let i = 0; i < days; i++) {
      const date = new Date(since);
      date.setDate(since.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      result.push({ day: key, count: byDay.get(key) ?? 0 });
    }
    return result;
  }
}
