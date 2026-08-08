import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { UsersModule } from '../users/users.module';
import { LoginLogModule } from '../login-log/login-log.module';

@Module({
  imports: [UsersModule, LoginLogModule],
  controllers: [AdminController],
})
export class AdminModule {}
