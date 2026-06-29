import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { jobRepository } from '../data/jobRepository';
import { Job } from '../domain/types';
import { useAuth } from '../../../core/auth/AuthContext';
import { bookmarkRepository } from '../../bookmarks/data/bookmarkRepository';
import { getApiError } from '../../../shared/api/client';
import { ErrorMessage, Loading, SuccessMessage } from '../../../shared/ui/feedback';
import { formatSalary, humanize } from '../../../shared/ui/format';

export function JobDetailsPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    jobRepository
      .get(id)
      .then(setJob)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!job) return null;

  const isOwner = user?.role === 'EMPLOYER' && user.id === job.employer;
  const company = typeof job.company === 'object' ? job.company : undefined;
  const salary = formatSalary(job.salaryMin, job.salaryMax);

  const bookmark = async () => {
    try {
      await bookmarkRepository.add(job._id);
      setNotice('Saved to your bookmarks.');
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const remove = async () => {
    if (!confirm('Delete this job posting?')) return;
    try {
      await jobRepository.remove(job._id);
      navigate('/dashboard');
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="card">
      <h1>{job.title}</h1>
      <div className="muted">
        {company?.name && <span>{company.name} · </span>}
        {job.location || 'Remote'} · {humanize(job.employmentType)} ·{' '}
        <span className={job.status === 'OPEN' ? 'status-open' : 'status-closed'}>
          {humanize(job.status)}
        </span>
      </div>
      {salary && <p className="small">{salary}</p>}

      {job.technologies.length > 0 && (
        <div className="tags">
          {job.technologies.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
      )}

      {notice && <SuccessMessage message={notice} />}
      {error && <ErrorMessage message={error} />}

      <p className="job-description">{job.description}</p>

      <div className="actions">
        {user?.role === 'CANDIDATE' && job.status === 'OPEN' && (
          <>
            <Link to={`/jobs/${job._id}/apply`} className="btn btn-primary">
              Apply
            </Link>
            <button className="btn btn-ghost" onClick={bookmark}>
              Bookmark
            </button>
          </>
        )}
        {isOwner && (
          <>
            <Link to="/dashboard" className="btn btn-ghost">
              View applications
            </Link>
            <button className="btn btn-ghost danger" onClick={remove}>
              Delete
            </button>
          </>
        )}
        {!user && (
          <Link to="/login" className="btn btn-primary">
            Login to apply
          </Link>
        )}
      </div>
    </div>
  );
}
