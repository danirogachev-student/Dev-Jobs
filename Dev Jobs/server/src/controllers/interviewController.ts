import { Response } from 'express';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as interviewService from '../services/interviewService';

export const list = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await interviewService.listInterviews(req.user!));
});

export const listForApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await interviewService.listApplicationInterviews(req.params.applicationId, req.user!));
});

export const get = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await interviewService.getInterview(req.params.interviewId, req.user!));
});

export const schedule = asyncHandler(async (req: AuthRequest, res: Response) => {
  const interview = await interviewService.scheduleInterview(req.user!.id, req.body);
  res.status(201).json(interview);
});

/** Single PUT endpoint dispatches by role: candidate responds, employer updates. */
export const update = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { interviewId } = req.params;
  if (req.user!.role === 'CANDIDATE') {
    const accept = req.body.status === 'ACCEPTED' || req.body.accept === true;
    res.json(await interviewService.respondToInterview(interviewId, req.user!.id, accept));
    return;
  }
  res.json(await interviewService.updateInterviewByEmployer(interviewId, req.user!.id, req.body));
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await interviewService.cancelInterview(req.params.interviewId, req.user!.id));
});
