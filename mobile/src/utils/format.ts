export function formatMoney(value: number): string {
  return '$' + Math.round(value).toLocaleString('es-CL');
}

/** Deja solo dígitos (sin ceros a la izquierda), para campos de monto en pesos. */
export function digitsOnly(text: string, maxLength = 12): string {
  return text.replace(/\D/g, '').replace(/^0+/, '').slice(0, maxLength);
}

/** "1500000" → "1.500.000" (vacío si es 0). */
export function formatDigits(digits: string): string {
  const n = Number(digits || 0);
  return n > 0 ? n.toLocaleString('es-CL') : '';
}
