import { Job } from '../../jobs/domain/types';

export type ApplicationStatus = 'SUBMITTED' | 'REVIEWING' | 'ACCEPTED' | 'REJECTED';

export interface DocumentRef {
  _id: string;
  title: string;
  kind: 'CV' | 'COVER_LETTER';
  originalName: string;
}

export interface CandidateRef {
  _id: string;
  name: string;
  email: string;
  headline?: string;
  location?: string;
  bio?: string;
}

export interface Application {
  _id: string;
  job: Job | string;
  candidate: CandidateRef | string;
  employer: string;
  cv?: DocumentRef;
  coverLetter?: DocumentRef;
  message?: string;
  status: ApplicationStatus;
  createdAt: string;
}

export interface ApplyInput {
  cv?: string;
  coverLetter?: string;
  message?: string;
}

export interface ApplicationRepository {
  listMine(): Promise<Application[]>;
  get(id: string): Promise<Application>;
  listForJob(jobId: string): Promise<Application[]>;
  apply(jobId: string, input: ApplyInput): Promise<Application>;
  updateStatus(id: string, status: ApplicationStatus): Promise<Application>;
  remove(id: string): Promise<void>;
  downloadDocument(id: string, slot: 'cv' | 'coverLetter', fallbackName?: string): Promise<void>;
}
