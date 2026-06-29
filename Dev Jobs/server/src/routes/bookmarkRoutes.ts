import { Router } from 'express';
import * as bookmarkController from '../controllers/bookmarkController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, authorize('CANDIDATE'), bookmarkController.list);
router.post('/', authenticate, authorize('CANDIDATE'), bookmarkController.add);
router.delete('/:bookmarkId', authenticate, authorize('CANDIDATE'), bookmarkController.remove);

export default router;
