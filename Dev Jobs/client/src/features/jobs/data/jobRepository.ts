import { api } from '../../../shared/api/client';
import { Job, JobFilter, JobInput, JobRepository } from '../domain/types';

export const jobRepository: JobRepository = {
  async list(filter: JobFilter) {
    const { data } = await api.get<Job[]>('/jobs', { params: filter });
    return data;
  },
  async get(id: string) {
    const { data } = await api.get<Job>(`/jobs/${id}`);
    return data;
  },
  async create(input: JobInput) {
    const { data } = await api.post<Job>('/jobs', input);
    return data;
  },
  async update(id: string, input: Partial<JobInput>) {
    const { data } = await api.put<Job>(`/jobs/${id}`, input);
    return data;
  },
  async remove(id: string) {
    await api.delete(`/jobs/${id}`);
  },
};
