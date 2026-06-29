import { Router } from 'express';
import * as companyController from '../controllers/companyController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', companyController.list);
router.get('/:companyId', companyController.get);
router.post('/', authenticate, authorize('EMPLOYER'), companyController.create);
router.put('/:companyId', authenticate, authorize('EMPLOYER'), companyController.update);
router.delete('/:companyId', authenticate, authorize('EMPLOYER'), companyController.remove);

export default router;
