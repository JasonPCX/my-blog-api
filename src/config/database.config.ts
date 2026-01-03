import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_USERNAME: process.env.DB_USERNAME,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_NAME: process.env.DB_NAME,
  DB_SYNCHRONIZE: process.env.DB_SYNCHRONIZE,
}));
