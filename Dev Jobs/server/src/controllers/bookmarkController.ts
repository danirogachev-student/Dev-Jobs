import { Response } from 'express';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as bookmarkService from '../services/bookmarkService';

export const list = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await bookmarkService.listBookmarks(req.user!.id));
});

export const add = asyncHandler(async (req: AuthRequest, res: Response) => {
  const bookmark = await bookmarkService.addBookmark(req.user!.id, req.body.job);
  res.status(201).json(bookmark);
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  await bookmarkService.removeBookmark(req.params.bookmarkId, req.user!.id);
  res.status(204).send();
});
