import { Pool } from 'pg';
import { Goal } from '../models/goal';
import { GoalRepository } from './goal.repository';
import { isUuid } from './uuid';

interface Row {
  id: string;
  name: string;
  target: string;
  saved: string;
  icon: string;
  created_at: Date;
}

const COLUMNS = 'id, name, target, saved, icon, created_at';

function toGoal(r: Row): Goal {
  return {
    id: r.id,
    name: r.name,
    target: Number(r.target),
    saved: Number(r.saved),
    icon: r.icon,
    createdAt: r.created_at.toISOString(),
  };
}

export function createPostgresGoalRepository(pool: Pool): GoalRepository {
  return {
    async findAll() {
      const { rows } = await pool.query<Row>(`SELECT ${COLUMNS} FROM goals ORDER BY created_at`);
      return rows.map(toGoal);
    },
    async create(data) {
      const { rows } = await pool.query<Row>(
        `INSERT INTO goals (name, target, icon) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
        [data.name, data.target, data.icon],
      );
      return toGoal(rows[0]);
    },
    async remove(id) {
      if (!isUuid(id)) return false;
      const { rowCount } = await pool.query('DELETE FROM goals WHERE id = $1', [id]);
      return (rowCount ?? 0) > 0;
    },
    async contribute(id, amount) {
      if (!isUuid(id)) return null;
      const { rows } = await pool.query<Row>(
        `UPDATE goals SET saved = GREATEST(saved + $2, 0) WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, amount],
      );
      return rows[0] ? toGoal(rows[0]) : null;
    },
  };
}
