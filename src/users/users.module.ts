import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserGroup } from './user-group.entity';
import { UserProfile } from './user-profile.entity';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserGroup, UserProfile])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
