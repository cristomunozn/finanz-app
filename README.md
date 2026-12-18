# Finanz App

[![CI](https://github.com/cristomunozn/finanz-app/actions/workflows/ci.yml/badge.svg)](https://github.com/cristomunozn/finanz-app/actions/workflows/ci.yml)
[![Demo web](https://github.com/cristomunozn/finanz-app/actions/workflows/deploy-web.yml/badge.svg)](https://cristomunozn.github.io/finanz-app/)

App móvil y web de finanzas personales: registras un gasto solo con monto y categoría, y la app
te dice **cuánto puedes gastar hoy** hasta tu próximo sueldo.

**👉 [Probar la demo en vivo](https://cristomunozn.github.io/finanz-app/)** (funciona en el navegador, con datos de ejemplo)

## Funcionalidades

- **Presupuesto diario**: reparte tu saldo entre los días que faltan para tu día de pago y predice cómo terminarás el periodo. Los gastos grandes y puntuales (arriendo) no distorsionan el ritmo diario.
- **Rachas**: días seguidos gastando dentro del presupuesto.
- **Metas de ahorro**: lo que apartas deja de contar como dinero disponible.
- **Estadísticas**: gastos del mes por categoría e ingresos vs. gastos de los últimos 6 meses.
- **Exportar a CSV** para Excel o Power BI (desde la app o con `GET /api/transactions/export.csv`).
- **Modo demo**: la versión web funciona sin servidor, con datos de ejemplo guardados en el navegador.

## Tecnologías

| Capa | Herramientas |
|------|--------------|
| App | React Native + Expo, TypeScript, react-native-web |
| API | Node.js, Express, TypeScript, arquitectura en capas (rutas → controladores → servicios → repositorios) |
| Datos | PostgreSQL (o memoria, mediante el patrón repositorio) |
| Calidad | Vitest + Supertest (tests de API y de lógica), typecheck estricto |
| DevOps | Docker + docker compose, GitHub Actions (CI con PostgreSQL real), GitHub Pages (demo web) |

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

## Con Docker (lo más rápido)

```bash
docker compose up --build    # API + PostgreSQL con datos de ejemplo -> http://localhost:3000/api
```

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
| GET    | /api/transactions/export.csv| Descargar movimientos en CSV |
| GET    | /api/goals                  | Lista de metas de ahorro |
| POST   | /api/goals                  | Crear meta               |
| POST   | /api/goals/:id/contribute   | Abonar (+) o retirar (−) |
| DELETE | /api/goals/:id              | Eliminar meta            |

Ejemplo de body para POST:
```json
{ "description": "Café", "amount": 2500, "type": "expense", "category": "Comida" }
```

## Tests

```bash
npm test --prefix backend     # API en memoria
TEST_DATABASE_URL=postgres://usuario:clave@localhost:5432/finanz_test npm test --prefix backend   # contra PostgreSQL
npm test --prefix mobile      # presupuesto, rachas, estadísticas, CSV y datos de demo
```

> Los tests vacían las tablas: usa siempre una base de datos aparte para `TEST_DATABASE_URL`.

GitHub Actions corre el typecheck y los tests en cada push (el backend, en memoria y con
PostgreSQL 16), levanta la API con `docker compose` para una prueba de humo y publica la demo web.

## Analizar tus datos en Power BI

1. Con el backend corriendo: *Obtener datos → Web* → `http://localhost:3000/api/transactions/export.csv`
   (o descarga el CSV desde la app con **Exportar CSV**).
2. Separador `;`, codificación UTF-8. Columnas: `fecha`, `tipo`, `categoria`, `descripcion`, `monto`.

## Demo web en GitHub Pages

```bash
cd mobile
EXPO_PUBLIC_DEMO=true EXPO_BASE_URL=/finanz-app npm run export:web
```

El workflow `.github/workflows/deploy-web.yml` hace esto y lo publica automáticamente en cada push a `main`.

## Instalar en iPhone (sin App Store)

La versión web es una app instalable (PWA): en el iPhone, abre el enlace en **Safari** → botón **Compartir** →
**Agregar a pantalla de inicio**. Queda con su ícono, se abre a pantalla completa y funciona sin conexión.
El manifest y los íconos están en `mobile/pwa/` (los íconos se regeneran con `python3 scripts/make-icons.py`), y
`scripts/pwa-postexport.mjs` los agrega a la exportación.

### Hacer tu propia versión

Clona el repo y cambia `mobile/src/personalization.ts`: el nombre del saludo, la paleta (`default` o `pastel`) y
`localOnly`, que guarda todo en el dispositivo sin backend y parte sin datos. El nombre y el ícono de la app
instalable se cambian en `mobile/app.json` y `mobile/pwa/`.

Con `localOnly`, si se borra la app de la pantalla de inicio se borran sus datos: conviene **Exportar CSV** de vez
en cuando como respaldo.

## Próximos pasos

1. Registro rápido en lenguaje natural ("café 2500", "uber 4.800 ayer").
2. Navegación entre pantallas (Expo Router).
3. Autenticación de usuarios y datos por usuario.
4. Publicar la API (Render / AWS) para usar la app desde el teléfono fuera de casa.
