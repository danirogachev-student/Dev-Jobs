export type JobStatus = 'OPEN' | 'CLOSED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';

export interface CompanyRef {
  _id: string;
  name: string;
  location?: string;
  website?: string;
  logoUrl?: string;
}

export interface Job {
  _id: string;
  title: string;
  description: string;
  location?: string;
  technologies: string[];
  employmentType: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  status: JobStatus;
  company?: CompanyRef | string;
  employer: string;
  createdAt: string;
}

export interface JobFilter {
  keyword?: string;
  location?: string;
  technologies?: string;
}

export interface JobInput {
  title: string;
  description: string;
  location?: string;
  technologies?: string[];
  employmentType?: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  status?: JobStatus;
}

export interface JobRepository {
  list(filter: JobFilter): Promise<Job[]>;
  get(id: string): Promise<Job>;
  create(input: JobInput): Promise<Job>;
  update(id: string, input: Partial<JobInput>): Promise<Job>;
  remove(id: string): Promise<void>;
}
