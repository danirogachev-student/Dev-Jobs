import { Router } from 'express';
import authRoutes from './authRoutes';
import companyRoutes from './companyRoutes';
import jobRoutes from './jobRoutes';
import applicationRoutes from './applicationRoutes';
import documentRoutes from './documentRoutes';
import interviewRoutes from './interviewRoutes';
import bookmarkRoutes from './bookmarkRoutes';
import dashboardRoutes from './dashboardRoutes';

const router = Router();

// Auth endpoints are mounted at the root (/api/login, /api/register, ...).
router.use('/', authRoutes);
router.use('/companies', companyRoutes);
router.use('/jobs', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/documents', documentRoutes);
router.use('/interviews', interviewRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
