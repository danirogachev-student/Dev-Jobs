import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookmarkRepository } from '../data/bookmarkRepository';
import { Bookmark } from '../domain/types';
import { getApiError } from '../../../shared/api/client';
import { Empty, ErrorMessage, Loading } from '../../../shared/ui/feedback';
import { humanize } from '../../../shared/ui/format';

export function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookmarkRepository
      .list()
      .then(setBookmarks)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id: string) => {
    try {
      await bookmarkRepository.remove(id);
      setBookmarks((b) => b.filter((x) => x._id !== id));
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="stack">
      <h1>Bookmarked jobs</h1>
      {error && <ErrorMessage message={error} />}
      {bookmarks.length === 0 ? (
        <Empty message="You have not bookmarked any jobs yet." />
      ) : (
        <ul className="list">
          {bookmarks
            .filter((b) => b.job)
            .map((b) => (
              <li key={b._id} className="list-item">
                <div>
                  <Link to={`/jobs/${b.job._id}`}>
                    <strong>{b.job.title}</strong>
                  </Link>
                  <div className="muted small">
                    {b.job.location || 'Remote'} · {humanize(b.job.status)}
                  </div>
                </div>
                <button className="btn btn-ghost danger" onClick={() => remove(b._id)}>
                  Remove
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
