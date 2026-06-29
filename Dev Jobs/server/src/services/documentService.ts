import fs from 'fs';
import path from 'path';
import { DocumentFile, DocumentKind } from '../models/Document';
import { Application } from '../models/Application';
import { UPLOAD_DIR } from '../middleware/upload';
import { AuthUser } from '../types';
import { ApiError } from '../utils/ApiError';

export async function listDocuments(ownerId: string) {
  return DocumentFile.find({ owner: ownerId }).sort({ createdAt: -1 });
}

export async function getDocument(id: string, ownerId: string) {
  const doc = await DocumentFile.findById(id);
  if (!doc) throw ApiError.notFound('Document not found');
  if (doc.owner.toString() !== ownerId) throw ApiError.forbidden();
  return doc;
}

export async function createDocument(
  ownerId: string,
  file: Express.Multer.File | undefined,
  data: { title?: string; kind?: DocumentKind }
) {
  if (!file) throw ApiError.badRequest('A file is required');
  if (!data.kind || (data.kind !== 'CV' && data.kind !== 'COVER_LETTER')) {
    throw ApiError.badRequest('kind must be CV or COVER_LETTER');
  }
  return DocumentFile.create({
    owner: ownerId,
    kind: data.kind,
    title: data.title || file.originalname,
    fileName: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  });
}

export async function updateDocument(id: string, ownerId: string, data: { title?: string }) {
  const doc = await getDocument(id, ownerId);
  if (data.title !== undefined) doc.title = data.title;
  await doc.save();
  return doc;
}

export async function deleteDocument(id: string, ownerId: string) {
  const doc = await getDocument(id, ownerId);
  const filePath = path.join(UPLOAD_DIR, doc.fileName);
  fs.promises.unlink(filePath).catch(() => undefined); // ignore missing file
  await doc.deleteOne();
}

export function resolveFilePath(fileName: string) {
  return path.join(UPLOAD_DIR, fileName);
}

/** Lets either party of an application (candidate or reviewing employer) fetch a
 *  document attached to it. Slot is the application field: 'cv' or 'coverLetter'. */
export async function getApplicationDocument(
  applicationId: string,
  slot: string,
  user: AuthUser
) {
  if (slot !== 'cv' && slot !== 'coverLetter') {
    throw ApiError.badRequest('slot must be cv or coverLetter');
  }
  const application = await Application.findById(applicationId);
  if (!application) throw ApiError.notFound('Application not found');

  const isParty =
    application.candidate.toString() === user.id || application.employer.toString() === user.id;
  if (!isParty) throw ApiError.forbidden();

  const docId = slot === 'cv' ? application.cv : application.coverLetter;
  if (!docId) throw ApiError.notFound('No document attached');

  const doc = await DocumentFile.findById(docId);
  if (!doc) throw ApiError.notFound('Document not found');
  return doc;
}
