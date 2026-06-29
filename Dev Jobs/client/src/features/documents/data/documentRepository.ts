import { api } from '../../../shared/api/client';
import { downloadFile } from '../../../shared/api/download';
import { DocumentFile, DocumentRepository, UploadInput } from '../domain/types';

export const documentRepository: DocumentRepository = {
  async list() {
    const { data } = await api.get<DocumentFile[]>('/documents');
    return data;
  },
  async upload(input: UploadInput) {
    const form = new FormData();
    form.append('file', input.file);
    form.append('kind', input.kind);
    if (input.title) form.append('title', input.title);
    const { data } = await api.post<DocumentFile>('/documents', form);
    return data;
  },
  async remove(id: string) {
    await api.delete(`/documents/${id}`);
  },
  async download(id: string, fallbackName?: string) {
    await downloadFile(`/documents/${id}/download`, fallbackName);
  },
};
