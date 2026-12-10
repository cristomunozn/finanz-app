import { Router } from 'express';
import transactionRoutes from './transaction.routes';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));
router.use('/transactions', transactionRoutes);

export default router;
