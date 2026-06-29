import { Response } from 'express';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as documentService from '../services/documentService';

export const list = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await documentService.listDocuments(req.user!.id));
});

export const get = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await documentService.getDocument(req.params.documentId, req.user!.id));
});

export const create = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doc = await documentService.createDocument(req.user!.id, req.file, req.body);
  res.status(201).json(doc);
});

export const update = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await documentService.updateDocument(req.params.documentId, req.user!.id, req.body));
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  await documentService.deleteDocument(req.params.documentId, req.user!.id);
  res.status(204).send();
});

export const download = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doc = await documentService.getDocument(req.params.documentId, req.user!.id);
  res.download(documentService.resolveFilePath(doc.fileName), doc.originalName);
});

export const downloadForApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doc = await documentService.getApplicationDocument(
    req.params.applicationId,
    req.params.slot,
    req.user!
  );
  res.download(documentService.resolveFilePath(doc.fileName), doc.originalName);
});
