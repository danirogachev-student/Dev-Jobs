import { Router } from 'express';
import * as jobController from '../controllers/jobController';
import * as applicationController from '../controllers/applicationController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', jobController.list);
router.post('/', authenticate, authorize('EMPLOYER'), jobController.create);
router.get('/:jobId', jobController.get);
router.put('/:jobId', authenticate, authorize('EMPLOYER'), jobController.update);
router.delete('/:jobId', authenticate, authorize('EMPLOYER'), jobController.remove);

// Nested: applications for a job, and applying to a job.
router.get(
  '/:jobId/applications',
  authenticate,
  authorize('EMPLOYER'),
  applicationController.listForJob
);
router.post('/:jobId/apply', authenticate, authorize('CANDIDATE'), applicationController.apply);

export default router;
