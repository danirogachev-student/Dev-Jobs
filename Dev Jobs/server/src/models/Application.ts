import { Schema, model, Document as MongoDoc, Types } from 'mongoose';

export type ApplicationStatus = 'SUBMITTED' | 'REVIEWING' | 'ACCEPTED' | 'REJECTED';

export interface IApplication extends MongoDoc {
  job: Types.ObjectId;
  candidate: Types.ObjectId;
  employer: Types.ObjectId; // owner of the job, denormalized for scoping
  cv?: Types.ObjectId; // Document
  coverLetter?: Types.ObjectId; // Document
  message?: string;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    job: { type: Schema.Types.ObjectId, ref: 'JobPosting', required: true },
    candidate: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    employer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    cv: { type: Schema.Types.ObjectId, ref: 'DocumentFile' },
    coverLetter: { type: Schema.Types.ObjectId, ref: 'DocumentFile' },
    message: { type: String, trim: true },
    status: {
      type: String,
      enum: ['SUBMITTED', 'REVIEWING', 'ACCEPTED', 'REJECTED'],
      default: 'SUBMITTED',
    },
  },
  { timestamps: true }
);

// A candidate can apply to a given job only once.
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

export const Application = model<IApplication>('Application', applicationSchema);
