import { Schema, model, Document as MongoDoc, Types } from 'mongoose';

export type JobStatus = 'OPEN' | 'CLOSED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';

export interface IJobPosting extends MongoDoc {
  title: string;
  description: string;
  location?: string;
  technologies: string[];
  employmentType: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  status: JobStatus;
  company: Types.ObjectId;
  employer: Types.ObjectId; // owner User
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJobPosting>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, trim: true },
    technologies: { type: [String], default: [] },
    employmentType: {
      type: String,
      enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'],
      default: 'FULL_TIME',
    },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    status: { type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN' },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    employer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const JobPosting = model<IJobPosting>('JobPosting', jobSchema);
