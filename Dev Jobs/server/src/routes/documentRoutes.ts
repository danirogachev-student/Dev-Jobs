import { Router } from 'express';
import * as documentController from '../controllers/documentController';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

// Documents belong to candidates.
router.get('/', authenticate, documentController.list);
router.post(
  '/',
  authenticate,
  authorize('CANDIDATE'),
  upload.single('file'),
  documentController.create
);
router.get('/:documentId', authenticate, documentController.get);
router.get('/:documentId/download', authenticate, documentController.download);
router.put('/:documentId', authenticate, documentController.update);
router.delete('/:documentId', authenticate, documentController.remove);

export default router;
