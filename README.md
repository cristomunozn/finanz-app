# Finanz App

App móvil de finanzas personales: registrar ingresos/gastos y ver el balance.

## Estructura

```
Finanz-app/
├── backend/            API REST (Express + TypeScript)
│   └── src/
│       ├── config/         variables de entorno
│       ├── db/             conexión a PostgreSQL y creación de tablas
│       ├── models/         tipos / entidades
│       ├── repositories/   acceso a datos (PostgreSQL o memoria)
│       ├── services/       lógica de negocio
│       ├── controllers/    manejo de request/response + validación
│       ├── routes/         definición de endpoints
│       ├── middlewares/    errores, 404, manejo de errores async
│       ├── app.ts          configuración de Express
│       └── index.ts        arranque del servidor
├── database/           esquema SQL, datos de prueba y docker-compose (PostgreSQL)
└── mobile/             app React Native (Expo + TypeScript)
    ├── App.tsx
    └── src/
        ├── api/            llamadas al backend
        ├── components/     componentes reutilizables
        ├── screens/        pantallas
        ├── types/          tipos TypeScript
        └── utils/          helpers (formato de moneda, etc.)
```

## Requisitos

- Node.js 20+ (recomendado instalar con [nvm](https://github.com/nvm-sh/nvm))
- PostgreSQL 13+ (ver abajo). Es opcional: sin él, los datos se guardan en memoria y se pierden al reiniciar.
- App **Expo Go** en el teléfono (o un emulador Android/iOS), o un navegador para la versión web

## Base de datos (PostgreSQL en Ubuntu)

```bash
# Instalar PostgreSQL (queda corriendo y arranca solo con el PC)
sudo apt update && sudo apt install -y postgresql

# Crear el usuario y la base de datos de la app
sudo -u postgres psql -c "CREATE USER finanz WITH PASSWORD 'finanz';" -c "CREATE DATABASE finanz OWNER finanz;"
```

Luego, en `backend/.env`:

```
DATABASE_URL=postgres://finanz:finanz@localhost:5432/finanz
```

El backend crea la tabla automáticamente al arrancar (usa `database/schema.sql`).
Al iniciar verás `Datos guardados en: PostgreSQL`. Si comentas `DATABASE_URL`,
usa memoria.

Comandos útiles:

```bash
sudo systemctl status postgresql                  # ¿está corriendo?
sudo systemctl start postgresql                   # iniciarlo si está detenido
psql postgres://finanz:finanz@localhost:5432/finanz -c "SELECT * FROM transactions;"
```

> Alternativa con Docker: `docker compose -f database/docker-compose.yml up -d`
> (carga además los datos de ejemplo de `database/seed.sql`).

## Cómo ejecutar

```bash
# 1. Instalar dependencias
npm run install:all
cd mobile && npx expo install --fix && cd ..   # alinea versiones con el SDK de Expo

# 2. Backend (terminal 1)
cp backend/.env.example backend/.env
npm run backend          # -> http://localhost:3000/api

# 3. App móvil (terminal 2)
cp mobile/.env.example mobile/.env   # ajusta EXPO_PUBLIC_API_URL
npm run mobile           # escanea el QR con Expo Go
```

> En un teléfono físico `localhost` no funciona: usa la IP local de tu PC
> (`ip addr` / `hostname -I`), por ejemplo `http://192.168.1.50:3000/api`.

## Cómo ejecutar en la web

La app también corre en el navegador gracias a `react-native-web` (ya incluido en
las dependencias de `mobile/`).

```bash
# 1. Instalar dependencias (si aún no lo hiciste)
npm run install:all

# 2. Backend (terminal 1)
cp backend/.env.example backend/.env
npm run backend          # -> http://localhost:3000/api

# 3. App web (terminal 2)
cp mobile/.env.example mobile/.env
npm run web --prefix mobile    # abre http://localhost:8081 en el navegador
```

> En la web el navegador corre en tu misma PC, así que
> `EXPO_PUBLIC_API_URL=http://localhost:3000/api` funciona sin cambios.
> Si ya tienes `npm run mobile` abierto, también puedes pulsar `w` en esa terminal.

**Problemas comunes**

- `Unable to resolve "react-native-web/..."`: faltan las dependencias web. Instálalas con
  `cd mobile && npx expo install react-native-web react-dom @expo/metro-runtime`
  y reinicia Expo.
- La app sigue mostrando un error viejo tras instalar algo: reinicia Expo limpiando la
  caché con `npx expo start --web --clear` (dentro de `mobile/`).
- "No se pudo conectar con el servidor": revisa que el backend esté corriendo en la
  terminal 1 y que `EXPO_PUBLIC_API_URL` en `mobile/.env` apunte a él. Si cambias el
  `.env`, reinicia Expo para que tome el nuevo valor.

## Endpoints

| Método | Ruta                        | Descripción              |
|--------|-----------------------------|--------------------------|
| GET    | /api/health                 | Estado del servidor      |
| GET    | /api/transactions           | Lista de movimientos     |
| GET    | /api/transactions/summary   | Ingresos, gastos, balance|
| POST   | /api/transactions           | Crear movimiento         |
| DELETE | /api/transactions/:id       | Eliminar movimiento      |

Ejemplo de body para POST:
```json
{ "description": "Café", "amount": 2500, "type": "expense", "category": "Comida" }
```

## Próximos pasos sugeridos

1. Registro rápido en lenguaje natural ("café 2500", "uber 4.800 ayer").
2. Metas de ahorro y rachas dentro del presupuesto diario.
3. Navegación entre pantallas (React Navigation / Expo Router).
4. Categorías, filtros por mes y gráficos.
5. Autenticación de usuarios.
