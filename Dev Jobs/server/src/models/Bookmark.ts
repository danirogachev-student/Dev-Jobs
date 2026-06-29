import { Schema, model, Document as MongoDoc, Types } from 'mongoose';

export interface IBookmark extends MongoDoc {
  user: Types.ObjectId;
  job: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const bookmarkSchema = new Schema<IBookmark>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    job: { type: Schema.Types.ObjectId, ref: 'JobPosting', required: true },
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, job: 1 }, { unique: true });

export const Bookmark = model<IBookmark>('Bookmark', bookmarkSchema);
