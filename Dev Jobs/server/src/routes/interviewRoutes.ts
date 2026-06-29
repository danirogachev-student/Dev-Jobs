import { Router } from 'express';
import * as interviewController from '../controllers/interviewController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, interviewController.list);
router.post('/', authenticate, authorize('EMPLOYER'), interviewController.schedule);
router.get('/:interviewId', authenticate, interviewController.get);
router.put('/:interviewId', authenticate, interviewController.update);
router.delete('/:interviewId', authenticate, authorize('EMPLOYER'), interviewController.remove);

export default router;
