import { APP_GUARD } from '@nestjs/core';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { AuthMiddleware } from './auth/auth.middleware';
import { DashboardModule } from './dashboard/dashboard.module';
import { AdminModule } from './admin/admin.module';
import { UsersModule } from './users/users.module';
import { dataSourceOptions } from './database/data-source';

const isProduction = process.env.NODE_ENV === 'production';

@Module({
  imports: [
    TypeOrmModule.forRoot(dataSourceOptions),
    AuthModule,
    DashboardModule,
    AdminModule,
    UsersModule,
    JwtModule.register({}),
    // Rate limiting hanya aktif di production, nonaktif saat development
    ...(isProduction
      ? [
          ThrottlerModule.forRoot([
            {
              name: 'default',
              ttl: 60000,
              limit: 100,
            },
          ]),
        ]
      : []),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // ThrottlerGuard global hanya dipasang saat production (module juga hanya ada di production)
    ...(isProduction ? [{ provide: APP_GUARD, useClass: ThrottlerGuard }] : []),
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
