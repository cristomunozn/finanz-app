const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** PostgreSQL falla con un id de formato inválido: lo tratamos como "no existe". */
export function isUuid(id: string): boolean {
  return UUID_RE.test(id);
}
