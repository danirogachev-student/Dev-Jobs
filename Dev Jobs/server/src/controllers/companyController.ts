import { Response } from 'express';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as companyService from '../services/companyService';

export const list = asyncHandler(async (_req, res) => {
  res.json(await companyService.listCompanies());
});

export const get = asyncHandler(async (req, res) => {
  res.json(await companyService.getCompany(req.params.companyId));
});

export const create = asyncHandler(async (req: AuthRequest, res: Response) => {
  const company = await companyService.createCompany(req.user!.id, req.body);
  res.status(201).json(company);
});

export const update = asyncHandler(async (req: AuthRequest, res: Response) => {
  const company = await companyService.updateCompany(req.params.companyId, req.user!.id, req.body);
  res.json(company);
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  await companyService.deleteCompany(req.params.companyId, req.user!.id);
  res.status(204).send();
});
