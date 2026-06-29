import { Schema, model, Document as MongoDoc, Types } from 'mongoose';

export type InterviewMode = 'ONSITE' | 'VIDEO';
export type InterviewStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED' | 'CANCELED';
export type InterviewOutcome = 'PENDING' | 'PASSED' | 'FAILED';

export interface IInterview extends MongoDoc {
  application: Types.ObjectId;
  job: Types.ObjectId;
  candidate: Types.ObjectId;
  employer: Types.ObjectId;
  scheduledAt: Date;
  durationMinutes: number;
  mode: InterviewMode;
  location?: string; // for ONSITE
  videoLink?: string; // for VIDEO
  status: InterviewStatus;
  outcome: InterviewOutcome;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const interviewSchema = new Schema<IInterview>(
  {
    application: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    job: { type: Schema.Types.ObjectId, ref: 'JobPosting', required: true },
    candidate: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    employer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, required: true, default: 60 },
    mode: { type: String, enum: ['ONSITE', 'VIDEO'], required: true },
    location: { type: String, trim: true },
    videoLink: { type: String, trim: true },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'DECLINED', 'COMPLETED', 'CANCELED'],
      default: 'PENDING',
    },
    outcome: { type: String, enum: ['PENDING', 'PASSED', 'FAILED'], default: 'PENDING' },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Interview = model<IInterview>('Interview', interviewSchema);
