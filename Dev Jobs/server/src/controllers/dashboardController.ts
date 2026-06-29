import { Response } from 'express';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as dashboardService from '../services/dashboardService';

export const get = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await dashboardService.getDashboard(req.user!));
});
