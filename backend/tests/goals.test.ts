import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app';

const api = request(app);

async function clear() {
  const { body } = await api.get('/api/goals');
  for (const g of body) await api.delete(`/api/goals/${g.id}`);
}

describe('API de metas de ahorro', () => {
  beforeEach(clear);

  it('crea una meta con saldo inicial 0', async () => {
    const res = await api.post('/api/goals').send({ name: 'Vacaciones', target: 500000, icon: 'airplane' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Vacaciones', target: 500000, saved: 0, icon: 'airplane' });
  });

  it('usa el ícono "star" si el ícono no es válido', async () => {
    const res = await api.post('/api/goals').send({ name: 'Auto', target: 1000, icon: '<script>' });
    expect(res.body.icon).toBe('star');
  });

  it.each([
    [{ name: '', target: 1000 }],
    [{ name: 'x'.repeat(61), target: 1000 }],
    [{ name: 'Meta', target: 0 }],
    [{ name: 'Meta', target: 'mil' }],
  ])('rechaza metas inválidas (%o)', async (body) => {
    expect((await api.post('/api/goals').send(body)).status).toBe(400);
  });

  it('abona y retira dinero, sin dejar el saldo negativo', async () => {
    const { body: goal } = await api.post('/api/goals').send({ name: 'Notebook', target: 600000 });

    let res = await api.post(`/api/goals/${goal.id}/contribute`).send({ amount: 100000 });
    expect(res.body.saved).toBe(100000);

    res = await api.post(`/api/goals/${goal.id}/contribute`).send({ amount: -30000 });
    expect(res.body.saved).toBe(70000);

    res = await api.post(`/api/goals/${goal.id}/contribute`).send({ amount: -999999 });
    expect(res.body.saved).toBe(0);
  });

  it('rechaza abonos de 0 y metas que no existen', async () => {
    const { body: goal } = await api.post('/api/goals').send({ name: 'Bici', target: 200000 });
    expect((await api.post(`/api/goals/${goal.id}/contribute`).send({ amount: 0 })).status).toBe(400);
    expect(
      (await api.post('/api/goals/00000000-0000-0000-0000-000000000000/contribute').send({ amount: 10 })).status,
    ).toBe(404);
  });

  it('elimina una meta', async () => {
    const { body: goal } = await api.post('/api/goals').send({ name: 'Bici', target: 200000 });
    expect((await api.delete(`/api/goals/${goal.id}`)).status).toBe(204);
    expect((await api.get('/api/goals')).body).toEqual([]);
  });
});
