import { Router } from 'express';
import { transactionController } from '../controllers/transaction.controller';

const router = Router();

router.get('/', transactionController.list);
router.get('/summary', transactionController.summary);
router.post('/', transactionController.create);
router.delete('/:id', transactionController.remove);

export default router;
