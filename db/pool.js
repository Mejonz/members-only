import { Pool } from 'pg';
import { loadEnvFile } from 'node:process';

// loadEnvFile();
if (process.env.NODE_ENV !== 'production') {
    loadEnvFile({ quiet: true});
}

//test db
// export const pool = new Pool({
//     host: process.env.DB_HOST,
//     user: process.env.DB_USER,
//     database: process.env.DB_DATABASE,
//     password: process.env.DB_PASSWORD,
//     port: process.env.DB_PORT
// });

export const pool = new Pool ({
    connectionString: process.env.DATABASE_URL
});