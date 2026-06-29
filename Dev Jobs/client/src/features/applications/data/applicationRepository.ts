import { api } from '../../../shared/api/client';
import { downloadFile } from '../../../shared/api/download';
import {
  Application,
  ApplicationRepository,
  ApplicationStatus,
  ApplyInput,
} from '../domain/types';

export const applicationRepository: ApplicationRepository = {
  async listMine() {
    const { data } = await api.get<Application[]>('/applications');
    return data;
  },
  async get(id: string) {
    const { data } = await api.get<Application>(`/applications/${id}`);
    return data;
  },
  async listForJob(jobId: string) {
    const { data } = await api.get<Application[]>(`/jobs/${jobId}/applications`);
    return data;
  },
  async apply(jobId: string, input: ApplyInput) {
    const { data } = await api.post<Application>(`/jobs/${jobId}/apply`, input);
    return data;
  },
  async updateStatus(id: string, status: ApplicationStatus) {
    const { data } = await api.put<Application>(`/applications/${id}`, { status });
    return data;
  },
  async remove(id: string) {
    await api.delete(`/applications/${id}`);
  },
  async downloadDocument(id: string, slot: 'cv' | 'coverLetter', fallbackName?: string) {
    await downloadFile(`/applications/${id}/documents/${slot}/download`, fallbackName);
  },
};
