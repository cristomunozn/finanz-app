# Finanz App

App móvil de finanzas personales: registrar ingresos/gastos y ver el balance.

## Estructura

```
Finanz-app/
├── backend/            API REST (Express + TypeScript)
│   └── src/
│       ├── config/         variables de entorno
│       ├── models/         tipos / entidades
│       ├── repositories/   acceso a datos (hoy: en memoria)
│       ├── services/       lógica de negocio
│       ├── controllers/    manejo de request/response + validación
│       ├── routes/         definición de endpoints
│       ├── middlewares/    errores, 404, etc.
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
- App **Expo Go** en el teléfono (o un emulador Android/iOS)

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

1. Conectar PostgreSQL (`database/`) reemplazando el repositorio en memoria.
2. Navegación entre pantallas (React Navigation / Expo Router).
3. Categorías, filtros por mes y gráficos.
4. Autenticación de usuarios.
