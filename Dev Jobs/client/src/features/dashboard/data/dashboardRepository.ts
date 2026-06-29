import { api } from '../../../shared/api/client';
import { Dashboard, DashboardRepository } from '../domain/types';

export const dashboardRepository: DashboardRepository = {
  async get() {
    const { data } = await api.get<Dashboard>('/dashboard');
    return data;
  },
};
