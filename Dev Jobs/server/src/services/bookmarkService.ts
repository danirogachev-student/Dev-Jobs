import { Bookmark } from '../models/Bookmark';
import { ApiError } from '../utils/ApiError';

export async function listBookmarks(userId: string) {
  return Bookmark.find({ user: userId })
    .populate({
      path: 'job',
      select: 'title location technologies status company',
      populate: { path: 'company', select: 'name logoUrl' },
    })
    .sort({ createdAt: -1 });
}

export async function addBookmark(userId: string, jobId: string) {
  if (!jobId) throw ApiError.badRequest('job is required');
  const existing = await Bookmark.findOne({ user: userId, job: jobId });
  if (existing) return existing;
  return Bookmark.create({ user: userId, job: jobId });
}

export async function removeBookmark(id: string, userId: string) {
  const bookmark = await Bookmark.findById(id);
  if (!bookmark) throw ApiError.notFound('Bookmark not found');
  if (bookmark.user.toString() !== userId) throw ApiError.forbidden();
  await bookmark.deleteOne();
}
