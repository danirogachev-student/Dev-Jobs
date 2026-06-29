export type DocumentKind = 'CV' | 'COVER_LETTER';

export interface DocumentFile {
  _id: string;
  kind: DocumentKind;
  title: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface UploadInput {
  file: File;
  kind: DocumentKind;
  title?: string;
}

export interface DocumentRepository {
  list(): Promise<DocumentFile[]>;
  upload(input: UploadInput): Promise<DocumentFile>;
  remove(id: string): Promise<void>;
  download(id: string, fallbackName?: string): Promise<void>;
}
