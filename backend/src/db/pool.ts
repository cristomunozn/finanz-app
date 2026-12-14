import { readFileSync } from 'fs';
import path from 'path';
import { Pool } from 'pg';
import { env } from '../config/env';

export const pool = env.databaseUrl ? new Pool({ connectionString: env.databaseUrl }) : null;

/** Crea las tablas si no existen, usando database/schema.sql (sirve igual desde src/ o dist/). */
export async function migrate() {
  if (!pool) return;
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  await pool.query(readFileSync(schemaPath, 'utf8'));
}
