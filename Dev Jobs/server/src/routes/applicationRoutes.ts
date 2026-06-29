import { Router } from 'express';
import * as applicationController from '../controllers/applicationController';
import * as interviewController from '../controllers/interviewController';
import * as documentController from '../controllers/documentController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, applicationController.list);
router.get('/:applicationId', authenticate, applicationController.get);
router.put(
  '/:applicationId',
  authenticate,
  authorize('EMPLOYER'),
  applicationController.updateStatus
);
router.delete('/:applicationId', authenticate, applicationController.remove);

// Interviews tied to an application.
router.get('/:applicationId/interviews', authenticate, interviewController.listForApplication);

// Download a document attached to an application (candidate or reviewing employer).
router.get(
  '/:applicationId/documents/:slot/download',
  authenticate,
  documentController.downloadForApplication
);

export default router;
