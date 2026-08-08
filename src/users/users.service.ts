import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        userGroupId: true,
        passwordHash: true,
      },
    });
  }

  async createUser(email: string, password: string, name?: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.usersRepository.create({ email, passwordHash, name });
    return this.usersRepository.save(user);
  }

  findById(id: string) {
    return this.usersRepository.findOne({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        userGroupId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async getPasswordHash(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: { id: true, passwordHash: true },
    });
    return user?.passwordHash ?? null;
  }

  updateName(id: string, name: string) {
    return this.usersRepository.update(id, { name });
  }

  updatePassword(id: string, passwordHash: string) {
    return this.usersRepository.update(id, { passwordHash });
  }

  countUsers() {
    return this.usersRepository.count();
  }
}
