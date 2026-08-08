import { DataSource } from 'typeorm';

export interface Seed {
  name: string;
  run(dataSource: DataSource): Promise<void>;
}
