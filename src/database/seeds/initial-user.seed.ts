import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../users/user.entity';
import { UserGroup } from '../../users/user-group.entity';
import { Seed } from './seed.interface';

const GROUP_ADMIN = 'admin';
const GROUP_USER = 'user';

async function ensureGroup(
  dataSource: DataSource,
  name: string,
  description?: string,
): Promise<UserGroup> {
  const repo = dataSource.getRepository(UserGroup);
  let group = await repo.findOne({ where: { name } });
  if (!group) {
    group = await repo.save(repo.create({ name, description }));
    console.log(`Group "${name}" berhasil dibuat`);
  }
  return group;
}

async function upsertUser(
  dataSource: DataSource,
  email: string,
  password: string,
  name: string,
  group: UserGroup,
) {
  const repo = dataSource.getRepository(User);
  const existing = await repo.findOne({ where: { email } });
  const passwordHash = await bcrypt.hash(password, 10);

  if (existing) {
    await repo.update(existing.id, {
      name,
      role: group.name === GROUP_ADMIN ? 'admin' : 'user',
      userGroupId: group.id,
    });
    console.log(`User ${email} sudah ada, group diset menjadi "${group.name}"`);
    return;
  }

  await repo.save(
    repo.create({
      email,
      passwordHash,
      name,
      role: group.name === GROUP_ADMIN ? 'admin' : 'user',
      userGroupId: group.id,
    }),
  );
  console.log(
    `User ${email} berhasil dibuat (group: ${group.name}, password: ${password})`,
  );
}

export const InitialUserSeed: Seed = {
  name: 'InitialUser',

  async run(dataSource: DataSource) {
    const adminGroup = await ensureGroup(
      dataSource,
      GROUP_ADMIN,
      'Grup untuk akun administrator',
    );
    const userGroup = await ensureGroup(
      dataSource,
      GROUP_USER,
      'Grup untuk akun user biasa',
    );

    // Akun Admin
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@domain.com';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin1234';
    const adminName = process.env.SEED_ADMIN_NAME || 'Administrator';

    // Akun User Biasa
    const userEmail = process.env.SEED_USER_EMAIL || 'user@domain.com';
    const userPassword = process.env.SEED_USER_PASSWORD || 'password123';
    const userName = process.env.SEED_USER_NAME || 'SSO User';

    await upsertUser(
      dataSource,
      adminEmail,
      adminPassword,
      adminName,
      adminGroup,
    );
    await upsertUser(dataSource, userEmail, userPassword, userName, userGroup);
  },
};
