import { AppDataSource } from '../data-source';
import { Seed } from './seed.interface';
import { InitialUserSeed } from './initial-user.seed';

const seeds: Seed[] = [InitialUserSeed];

// Daftar nama seed dari argumen CLI (opsional).
// Contoh: ts-node src/database/seeds/index.ts InitialUser
const requested = process.argv.slice(2);

async function runSeeds() {
  await AppDataSource.initialize();
  console.log('DataSource connected');

  const selected = requested.length
    ? seeds.filter((seed) =>
        requested.some(
          (name) => seed.name.toLowerCase() === name.toLowerCase(),
        ),
      )
    : seeds;

  if (!selected.length) {
    const available = seeds.map((seed) => seed.name).join(', ');
    throw new Error(`Seed tidak ditemukan. Seed yang tersedia: ${available}`);
  }

  for (const seed of selected) {
    console.log(`Running seed: ${seed.name}`);
    await seed.run(AppDataSource);
  }

  await AppDataSource.destroy();
  console.log('Seeds selesai dijalankan');
}

runSeeds().catch((err) => {
  console.error(err);
  process.exit(1);
});
