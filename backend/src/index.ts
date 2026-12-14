import app from './app';
import { env } from './config/env';
import { migrate, pool } from './db/pool';
import { storageName } from './repositories';

async function main() {
  if (pool) {
    try {
      await migrate();
    } catch (err) {
      console.error('\nNo se pudo conectar a PostgreSQL con DATABASE_URL.');
      console.error('Revisa que el servicio esté activo (sudo systemctl status postgresql)');
      console.error('y que el usuario, la contraseña y la base de datos sean correctos.\n');
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  }

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`API escuchando en http://localhost:${env.port}/api`);
    console.log(`Datos guardados en: ${storageName}`);
  });
}

main();
