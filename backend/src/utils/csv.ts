import { Transaction } from '../models/transaction';

/**
 * CSV pensado para Excel en español y Power BI:
 * separador ";" (Excel en es-CL usa "," como decimal), BOM para que respete tildes,
 * y protección contra inyección de fórmulas (=, +, -, @ al inicio de un texto).
 * Mantener igual a mobile/src/utils/csv.ts.
 */
export const CSV_HEADER = ['fecha', 'tipo', 'categoria', 'descripcion', 'monto'];

function text(value: string): string {
  let s = value;
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Fecha local en formato AAAA-MM-DD. */
function day(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const rows = [...transactions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) =>
      [day(t.date), t.type === 'income' ? 'Ingreso' : 'Gasto', text(t.category), text(t.description), String(t.amount)].join(';'),
    );
  return '﻿' + [CSV_HEADER.join(';'), ...rows].join('\r\n') + '\r\n';
}
