import { Pool } from 'pg';
import { loadEnvFile } from 'node:process';

loadEnvFile();

//test db
export const pool = new Pool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});