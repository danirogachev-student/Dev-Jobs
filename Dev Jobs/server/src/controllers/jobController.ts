import { Response } from 'express';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as jobService from '../services/jobService';

export const list = asyncHandler(async (req, res) => {
  const { keyword, location, technologies } = req.query as Record<string, string>;
  res.json(await jobService.listJobs({ keyword, location, technologies }));
});

export const get = asyncHandler(async (req, res) => {
  res.json(await jobService.getJob(req.params.jobId));
});

export const create = asyncHandler(async (req: AuthRequest, res: Response) => {
  const job = await jobService.createJob(req.user!.id, req.body);
  res.status(201).json(job);
});

export const update = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await jobService.updateJob(req.params.jobId, req.user!.id, req.body));
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  await jobService.deleteJob(req.params.jobId, req.user!.id);
  res.status(204).send();
});
