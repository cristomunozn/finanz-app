import { Router } from 'express';
import { transactionController } from '../controllers/transaction.controller';
import { asyncHandler } from '../middlewares/asyncHandler';

const router = Router();

router.get('/', asyncHandler(transactionController.list));
router.get('/summary', asyncHandler(transactionController.summary));
router.get('/export.csv', asyncHandler(transactionController.exportCsv));
router.post('/', asyncHandler(transactionController.create));
router.delete('/:id', asyncHandler(transactionController.remove));

export default router;
