import 'reflect-metadata';
import { join } from 'path';
import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../users/user.entity';
import { UserGroup } from '../users/user-group.entity';
import { UserProfile } from '../users/user-profile.entity';
import { LoginLog } from '../login-log/login-log.entity';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'sso_db',
  entities: [User, UserGroup, UserProfile, LoginLog],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  // Skema DB dikelola lewat migration (folder src/database/migrations).
  // Jangan aktifkan synchronize agar skema selalu terkontrol via migration.
  synchronize: false,
  migrationsRun: process.env.DB_MIGRATIONS_RUN === 'true',
  logging: false,
};

// DataSource mandiri, bisa dipakai untuk migration CLI / script terpisah
export const AppDataSource = new DataSource(dataSourceOptions);
