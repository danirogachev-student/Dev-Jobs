import { Schema, model, Document as MongoDoc, Types } from 'mongoose';

export type DocumentKind = 'CV' | 'COVER_LETTER';

export interface IDocumentFile extends MongoDoc {
  owner: Types.ObjectId; // Candidate
  kind: DocumentKind;
  title: string;
  fileName: string; // stored filename on disk
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<IDocumentFile>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    kind: { type: String, enum: ['CV', 'COVER_LETTER'], required: true },
    title: { type: String, required: true, trim: true },
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

// Model name "DocumentFile" to avoid clashing with the DOM/Mongoose Document type.
export const DocumentFile = model<IDocumentFile>('DocumentFile', documentSchema);
