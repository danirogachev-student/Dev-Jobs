import { api } from '../../../shared/api/client';
import { Bookmark, BookmarkRepository } from '../domain/types';

export const bookmarkRepository: BookmarkRepository = {
  async list() {
    const { data } = await api.get<Bookmark[]>('/bookmarks');
    return data;
  },
  async add(jobId: string) {
    const { data } = await api.post<Bookmark>('/bookmarks', { job: jobId });
    return data;
  },
  async remove(bookmarkId: string) {
    await api.delete(`/bookmarks/${bookmarkId}`);
  },
};
