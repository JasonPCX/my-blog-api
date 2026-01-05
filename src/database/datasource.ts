import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

export default new DataSource({
  // basic setup
  synchronize: false,
  migrations: ['./src/database/migrations/*.ts'],
  logging: process.env.NODE_ENV !== 'production',

  // optional
  migrationsRun: false,
  migrationsTableName: 'migrations',
  migrationsTransactionMode: 'all',

  // other options...
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: ['./src/**/*.entity.ts'],
});
