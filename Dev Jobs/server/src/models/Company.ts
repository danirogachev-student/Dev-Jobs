import { Schema, model, Document as MongoDoc, Types } from 'mongoose';

export interface ICompany extends MongoDoc {
  name: string;
  description?: string;
  website?: string;
  location?: string;
  logoUrl?: string;
  owner: Types.ObjectId; // the EMPLOYER who created it
  createdAt: Date;
  updatedAt: Date;
}

const companySchema = new Schema<ICompany>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    website: { type: String, trim: true },
    location: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Company = model<ICompany>('Company', companySchema);
