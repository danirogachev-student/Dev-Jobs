import { Schema, model, Document as MongoDoc, Types } from 'mongoose';
import { Role } from '../types';

export interface IUser extends MongoDoc {
  email: string;
  password: string;
  role: Role;
  name: string;
  headline?: string;
  location?: string;
  bio?: string;
  company?: Types.ObjectId; // set for EMPLOYER
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['CANDIDATE', 'EMPLOYER'], required: true },
    name: { type: String, required: true, trim: true },
    headline: { type: String, trim: true },
    location: { type: String, trim: true },
    bio: { type: String, trim: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company' },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', userSchema);
