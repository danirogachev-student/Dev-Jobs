import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applicationRepository } from '../data/applicationRepository';
import { interviewRepository } from '../../interviews/data/interviewRepository';
import { Application, ApplicationStatus } from '../domain/types';
import { Interview } from '../../interviews/domain/types';
import { useAuth } from '../../../core/auth/AuthContext';
import { getApiError } from '../../../shared/api/client';
import { ErrorMessage, Loading } from '../../../shared/ui/feedback';
import { formatDate, humanize } from '../../../shared/ui/format';
import { InterviewScheduler } from '../../interviews/presentation/InterviewScheduler';
import { InterviewList } from '../../interviews/presentation/InterviewList';

const STATUSES: ApplicationStatus[] = ['SUBMITTED', 'REVIEWING', 'ACCEPTED', 'REJECTED'];

export function ApplicationDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [application, setApplication] = useState<Application | null>(null);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([applicationRepository.get(id), interviewRepository.listForApplication(id)])
      .then(([app, ivs]) => {
        setApplication(app);
        setInterviews(ivs);
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (!application) return <ErrorMessage message={error || 'Application not found'} />;

  const isEmployer = user?.role === 'EMPLOYER';
  const job = typeof application.job === 'object' ? application.job : undefined;
  const candidate = typeof application.candidate === 'object' ? application.candidate : undefined;

  const changeStatus = async (status: ApplicationStatus) => {
    // Rejection is destructive: confirm, then leave the page since the
    // application drops off the employer's dashboard.
    if (status === 'REJECTED' && !window.confirm('Do you really want to reject the candidate?')) {
      return;
    }
    try {
      const updated = await applicationRepository.updateStatus(application._id, status);
      if (status === 'REJECTED') {
        navigate('/dashboard');
        return;
      }
      setApplication({ ...application, status: updated.status });
    } catch (err) {
      setError(getApiError(err));
    }
  };

  // Replace an existing interview (after action) or prepend a newly scheduled one.
  const upsertInterview = (iv: Interview) => {
    setInterviews((list) => {
      const exists = list.some((x) => x._id === iv._id);
      return exists ? list.map((x) => (x._id === iv._id ? iv : x)) : [...list, iv];
    });
  };

  return (
    <div className="stack">
      <div className="card">
        <h1>{job?.title || 'Application'}</h1>
        <div className="muted">
          Applied {formatDate(application.createdAt)} ·{' '}
          <span className="badge">{humanize(application.status)}</span>
        </div>

        {error && <ErrorMessage message={error} />}

        {isEmployer && candidate && (
          <div className="section">
            <h2>Candidate</h2>
            <p>
              <strong>{candidate.name}</strong> — {candidate.email}
            </p>
            {candidate.headline && <p className="muted">{candidate.headline}</p>}
            {candidate.location && <p className="muted small">{candidate.location}</p>}
            {candidate.bio && <p>{candidate.bio}</p>}
          </div>
        )}

        <div className="section">
          <h2>Documents</h2>
          <ul className="list compact">
            <li className="list-item">
              <span>CV: {application.cv ? application.cv.title : 'Not attached'}</span>
              {application.cv && (
                <button
                  className="btn btn-ghost"
                  onClick={() =>
                    applicationRepository.downloadDocument(
                      application._id,
                      'cv',
                      application.cv?.originalName
                    )
                  }
                >
                  Download
                </button>
              )}
            </li>
            <li className="list-item">
              <span>
                Cover letter:{' '}
                {application.coverLetter ? application.coverLetter.title : 'Not attached'}
              </span>
              {application.coverLetter && (
                <button
                  className="btn btn-ghost"
                  onClick={() =>
                    applicationRepository.downloadDocument(
                      application._id,
                      'coverLetter',
                      application.coverLetter?.originalName
                    )
                  }
                >
                  Download
                </button>
              )}
            </li>
          </ul>
        </div>

        {application.message && (
          <div className="section">
            <h2>Message</h2>
            <p>{application.message}</p>
          </div>
        )}

        {isEmployer && (
          <div className="section">
            <h2>Update status</h2>
            <div className="actions">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  className={`btn ${application.status === s ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => changeStatus(s)}
                >
                  {humanize(s)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Interviews</h2>
        <InterviewList
          interviews={interviews}
          role={user!.role}
          onChange={upsertInterview}
        />
      </div>

      {isEmployer && (
        <InterviewScheduler applicationId={application._id} onScheduled={upsertInterview} />
      )}
    </div>
  );
}
