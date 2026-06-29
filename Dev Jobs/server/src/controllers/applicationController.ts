import { Response } from 'express';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as applicationService from '../services/applicationService';

export const list = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await applicationService.listApplications(req.user!));
});

export const get = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await applicationService.getApplication(req.params.applicationId, req.user!));
});

export const listForJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await applicationService.listJobApplications(req.params.jobId, req.user!.id));
});

export const apply = asyncHandler(async (req: AuthRequest, res: Response) => {
  const application = await applicationService.applyToJob(req.params.jobId, req.user!.id, req.body);
  res.status(201).json(application);
});

export const updateStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const application = await applicationService.updateApplicationStatus(
    req.params.applicationId,
    req.user!.id,
    req.body.status
  );
  res.json(application);
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  await applicationService.deleteApplication(req.params.applicationId, req.user!);
  res.status(204).send();
});
