import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app';

const api = request(app);

/** Deja el almacenamiento vacío usando la propia API (funciona en memoria y en PostgreSQL). */
async function clear() {
  const { body } = await api.get('/api/transactions');
  for (const t of body) await api.delete(`/api/transactions/${t.id}`);
}

const cafe = { description: 'Café', amount: 2500, type: 'expense', category: 'Comida' };
const sueldo = { description: 'Sueldo', amount: 900000, type: 'income', category: 'Sueldo' };

describe('API de movimientos', () => {
  beforeEach(clear);

  it('GET /api/health responde ok', async () => {
    const res = await api.get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('crea un movimiento y lo devuelve con id', async () => {
    const res = await api.post('/api/transactions').send(cafe);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(cafe);
    expect(res.body.id).toEqual(expect.any(String));
    expect(Date.parse(res.body.date)).not.toBeNaN();
  });

  it('usa "General" si no se envía categoría', async () => {
    const res = await api.post('/api/transactions').send({ description: 'Varios', amount: 1000, type: 'expense' });
    expect(res.body.category).toBe('General');
  });

  it.each([
    [{ ...cafe, description: '  ' }, 'description'],
    [{ ...cafe, amount: 0 }, 'amount'],
    [{ ...cafe, amount: -10 }, 'amount'],
    [{ ...cafe, amount: '2500' }, 'amount'],
    [{ ...cafe, type: 'otro' }, 'type'],
  ])('rechaza datos inválidos (%o)', async (body, campo) => {
    const res = await api.post('/api/transactions').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toContain(campo);
  });

  it('lista los movimientos del más reciente al más antiguo', async () => {
    await api.post('/api/transactions').send({ ...cafe, date: '2026-01-01T12:00:00.000Z' });
    await api.post('/api/transactions').send({ ...sueldo, date: '2026-02-01T12:00:00.000Z' });
    const res = await api.get('/api/transactions');
    expect(res.body.map((t: { description: string }) => t.description)).toEqual(['Sueldo', 'Café']);
  });

  it('calcula el resumen de ingresos, gastos y balance', async () => {
    await api.post('/api/transactions').send(sueldo);
    await api.post('/api/transactions').send(cafe);
    await api.post('/api/transactions').send({ ...cafe, amount: 7500 });
    const res = await api.get('/api/transactions/summary');
    expect(res.body).toEqual({ income: 900000, expense: 10000, balance: 890000 });
  });

  it('elimina un movimiento y responde 404 si no existe', async () => {
    const { body } = await api.post('/api/transactions').send(cafe);
    expect((await api.delete(`/api/transactions/${body.id}`)).status).toBe(204);
    expect((await api.delete(`/api/transactions/${body.id}`)).status).toBe(404);
    expect((await api.delete('/api/transactions/no-es-un-uuid')).status).toBe(404);
  });

  it('exporta los movimientos en CSV, del más antiguo al más reciente', async () => {
    await api.post('/api/transactions').send({ ...sueldo, date: '2026-02-01T12:00:00.000Z' });
    await api.post('/api/transactions').send({ ...cafe, description: 'Café; "grande"', date: '2026-01-15T12:00:00.000Z' });
    await api.post('/api/transactions').send({ ...cafe, description: '=HYPERLINK("x")', date: '2026-03-01T12:00:00.000Z' });

    const res = await api.get('/api/transactions/export.csv');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('finanz-movimientos.csv');

    const lines = res.text.replace(/^﻿/, '').trim().split('\r\n');
    expect(lines[0]).toBe('fecha;tipo;categoria;descripcion;monto');
    expect(lines[1]).toBe('2026-01-15;Gasto;Comida;"Café; ""grande""";2500');
    expect(lines[2]).toBe('2026-02-01;Ingreso;Sueldo;Sueldo;900000');
    // Un texto que empieza con "=" no se interpreta como fórmula en Excel
    expect(lines[3]).toBe(`2026-03-01;Gasto;Comida;"'=HYPERLINK(""x"")";2500`);
  });

  it('responde 404 en rutas que no existen', async () => {
    const res = await api.get('/api/no-existe');
    expect(res.status).toBe(404);
  });
});
