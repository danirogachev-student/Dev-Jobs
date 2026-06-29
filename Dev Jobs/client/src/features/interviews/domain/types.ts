export type InterviewMode = 'ONSITE' | 'VIDEO';
export type InterviewStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED' | 'CANCELED';
export type InterviewOutcome = 'PENDING' | 'PASSED' | 'FAILED';

export interface Interview {
  _id: string;
  application: string;
  job: { _id: string; title: string } | string;
  candidate: { _id: string; name: string; email?: string } | string;
  employer: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: InterviewMode;
  location?: string;
  videoLink?: string;
  status: InterviewStatus;
  outcome: InterviewOutcome;
  notes?: string;
}

export interface ScheduleInterviewInput {
  applicationId: string;
  scheduledAt: string;
  durationMinutes?: number;
  mode: InterviewMode;
  location?: string;
  videoLink?: string;
  notes?: string;
}

export interface InterviewRepository {
  listMine(): Promise<Interview[]>;
  listForApplication(applicationId: string): Promise<Interview[]>;
  schedule(input: ScheduleInterviewInput): Promise<Interview>;
  respond(id: string, accept: boolean): Promise<Interview>;
  update(
    id: string,
    data: { status?: 'COMPLETED' | 'CANCELED'; outcome?: InterviewOutcome; notes?: string }
  ): Promise<Interview>;
  cancel(id: string): Promise<Interview>;
}
