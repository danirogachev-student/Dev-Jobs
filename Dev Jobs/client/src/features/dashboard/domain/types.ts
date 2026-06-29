import { Application } from '../../applications/domain/types';
import { Interview } from '../../interviews/domain/types';
import { Job } from '../../jobs/domain/types';

export interface EmployerDashboard {
  role: 'EMPLOYER';
  stats: { jobs: number; openJobs: number; applications: number; interviews: number };
  jobs: Job[];
  applications: Application[];
  interviews: Interview[];
}

export interface CandidateDashboard {
  role: 'CANDIDATE';
  stats: { applications: number; accepted: number; interviews: number };
  applications: Application[];
  interviews: Interview[];
}

export type Dashboard = EmployerDashboard | CandidateDashboard;

export interface DashboardRepository {
  get(): Promise<Dashboard>;
}
