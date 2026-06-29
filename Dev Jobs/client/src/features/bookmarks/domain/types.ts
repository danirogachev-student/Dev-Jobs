import { Job } from '../../jobs/domain/types';

export interface Bookmark {
  _id: string;
  job: Job;
  createdAt: string;
}

export interface BookmarkRepository {
  list(): Promise<Bookmark[]>;
  add(jobId: string): Promise<Bookmark>;
  remove(bookmarkId: string): Promise<void>;
}
