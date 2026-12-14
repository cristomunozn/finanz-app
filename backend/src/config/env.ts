import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 3000,
  /**
   * Conexión a PostgreSQL, p. ej. postgres://finanz:finanz@localhost:5432/finanz
   * Si no está definida, el backend usa un repositorio en memoria (los datos se pierden al reiniciar).
   */
  databaseUrl: process.env.DATABASE_URL?.trim() || undefined,
};
