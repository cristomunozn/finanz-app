# Imagen de la API. Se construye desde la raíz del repo (necesita database/schema.sql):
#   docker build -f backend/Dockerfile -t finanz-api .

# --- Etapa 1: compilar TypeScript ---
FROM node:22-alpine AS build
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/tsconfig.json ./
COPY backend/src ./src
RUN npm run build

# --- Etapa 2: imagen final, solo con dependencias de producción ---
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/backend/dist ./dist
COPY database/schema.sql /app/database/schema.sql
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1
CMD ["node", "dist/index.js"]
