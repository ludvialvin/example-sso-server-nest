import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { LoginLogModule } from '../login-log/login-log.module';

@Module({
  imports: [JwtModule.register({}), UsersModule, LoginLogModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
