import { useState } from 'react';
import { interviewRepository } from '../data/interviewRepository';
import { Interview } from '../domain/types';
import { Role } from '../../../shared/types';
import { getApiError } from '../../../shared/api/client';
import { Empty, ErrorMessage } from '../../../shared/ui/feedback';
import { formatDateTime, humanize } from '../../../shared/ui/format';

interface Props {
  interviews: Interview[];
  role: Role;
  onChange: (interview: Interview) => void;
}

/** Lists interviews with role-aware actions: candidate accepts/declines,
 *  employer completes / records outcome / cancels. */
export function InterviewList({ interviews, role, onChange }: Props) {
  const [error, setError] = useState('');

  const act = async (fn: () => Promise<Interview>) => {
    setError('');
    try {
      onChange(await fn());
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (interviews.length === 0) return <Empty message="No interviews scheduled." />;

  return (
    <div className="stack">
      {error && <ErrorMessage message={error} />}
      <ul className="list">
        {interviews.map((iv) => (
          <li key={iv._id} className="list-item column">
            <div>
              <strong>{formatDateTime(iv.scheduledAt)}</strong> · {iv.durationMinutes} min ·{' '}
              {humanize(iv.mode)}
              <span className="badge">{humanize(iv.status)}</span>
              {iv.outcome !== 'PENDING' && <span className="badge">{humanize(iv.outcome)}</span>}
            </div>
            <div className="muted small">
              {iv.mode === 'VIDEO'
                ? iv.videoLink || 'Video link to follow'
                : iv.location || 'Location to follow'}
            </div>

            <div className="actions small-actions">
              {role === 'CANDIDATE' && iv.status === 'PENDING' && (
                <>
                  <button
                    className="btn btn-primary"
                    onClick={() => act(() => interviewRepository.respond(iv._id, true))}
                  >
                    Accept
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={() => act(() => interviewRepository.respond(iv._id, false))}
                  >
                    Decline
                  </button>
                </>
              )}

              {role === 'EMPLOYER' && (
                <>
                  {iv.status === 'ACCEPTED' && (
                    <button
                      className="btn btn-ghost"
                      onClick={() =>
                        act(() => interviewRepository.update(iv._id, { status: 'COMPLETED' }))
                      }
                    >
                      Mark completed
                    </button>
                  )}
                  {iv.status === 'COMPLETED' && iv.outcome === 'PENDING' && (
                    <>
                      <button
                        className="btn btn-ghost"
                        onClick={() =>
                          act(() => interviewRepository.update(iv._id, { outcome: 'PASSED' }))
                        }
                      >
                        Passed
                      </button>
                      <button
                        className="btn btn-ghost danger"
                        onClick={() =>
                          act(() => interviewRepository.update(iv._id, { outcome: 'FAILED' }))
                        }
                      >
                        Failed
                      </button>
                    </>
                  )}
                  {(iv.status === 'PENDING' || iv.status === 'ACCEPTED') && (
                    <button
                      className="btn btn-ghost danger"
                      onClick={() => act(() => interviewRepository.cancel(iv._id))}
                    >
                      Cancel
                    </button>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
