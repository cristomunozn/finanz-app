import { Router } from 'express';
import { goalController } from '../controllers/goal.controller';
import { asyncHandler } from '../middlewares/asyncHandler';

const router = Router();

router.get('/', asyncHandler(goalController.list));
router.post('/', asyncHandler(goalController.create));
router.delete('/:id', asyncHandler(goalController.remove));
router.post('/:id/contribute', asyncHandler(goalController.contribute));

export default router;
