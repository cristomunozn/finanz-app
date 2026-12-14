import { Router } from 'express';
import goalRoutes from './goal.routes';
import transactionRoutes from './transaction.routes';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));
router.use('/transactions', transactionRoutes);
router.use('/goals', goalRoutes);

export default router;
