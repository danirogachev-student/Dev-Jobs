import { api } from '../../../shared/api/client';
import {
  Interview,
  InterviewOutcome,
  InterviewRepository,
  ScheduleInterviewInput,
} from '../domain/types';

export const interviewRepository: InterviewRepository = {
  async listMine() {
    const { data } = await api.get<Interview[]>('/interviews');
    return data;
  },
  async listForApplication(applicationId: string) {
    const { data } = await api.get<Interview[]>(`/applications/${applicationId}/interviews`);
    return data;
  },
  async schedule(input: ScheduleInterviewInput) {
    const { data } = await api.post<Interview>('/interviews', input);
    return data;
  },
  async respond(id: string, accept: boolean) {
    const { data } = await api.put<Interview>(`/interviews/${id}`, {
      status: accept ? 'ACCEPTED' : 'DECLINED',
    });
    return data;
  },
  async update(
    id: string,
    payload: { status?: 'COMPLETED' | 'CANCELED'; outcome?: InterviewOutcome; notes?: string }
  ) {
    const { data } = await api.put<Interview>(`/interviews/${id}`, payload);
    return data;
  },
  async cancel(id: string) {
    const { data } = await api.delete<Interview>(`/interviews/${id}`);
    return data;
  },
};
