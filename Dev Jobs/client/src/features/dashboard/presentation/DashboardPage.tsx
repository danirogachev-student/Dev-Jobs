import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardRepository } from '../data/dashboardRepository';
import { Dashboard } from '../domain/types';
import { Application } from '../../applications/domain/types';
import { getApiError } from '../../../shared/api/client';
import { Empty, ErrorMessage, Loading } from '../../../shared/ui/feedback';
import { formatDate, formatDateTime, humanize } from '../../../shared/ui/format';

function jobTitle(app: Application): string {
  return typeof app.job === 'object' ? app.job.title : 'Job';
}
function candidateName(app: Application): string {
  return typeof app.candidate === 'object' ? app.candidate.name : 'Candidate';
}

export function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardRepository
      .get()
      .then(setData)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  return data.role === 'EMPLOYER' ? <EmployerView data={data} /> : <CandidateView data={data} />;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function EmployerView({ data }: { data: Extract<Dashboard, { role: 'EMPLOYER' }> }) {
  return (
    <div className="stack">
      <div className="dash-head">
        <h1>Employer dashboard</h1>
        <Link to="/jobs/new" className="btn btn-primary">
          Post a job
        </Link>
      </div>

      <div className="stats">
        <Stat label="Jobs" value={data.stats.jobs} />
        <Stat label="Open" value={data.stats.openJobs} />
        <Stat label="Applications" value={data.stats.applications} />
        <Stat label="Interviews" value={data.stats.interviews} />
      </div>

      <div className="card">
        <h2>My job postings</h2>
        {data.jobs.length === 0 ? (
          <Empty message="No jobs posted yet." />
        ) : (
          <ul className="list">
            {data.jobs.map((job) => (
              <li key={job._id} className="list-item">
                <Link to={`/jobs/${job._id}`}>
                  <strong>{job.title}</strong>
                </Link>
                <span className="badge">{humanize(job.status)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2>Applications received</h2>
        {data.applications.length === 0 ? (
          <Empty message="No applications yet." />
        ) : (
          <ul className="list">
            {data.applications.map((app) => (
              <li key={app._id} className="list-item">
                <div>
                  <Link to={`/application/${app._id}`}>
                    <strong>{candidateName(app)}</strong>
                  </Link>
                  <div className="muted small">
                    {jobTitle(app)} · {formatDate(app.createdAt)}
                  </div>
                </div>
                <span className="badge">{humanize(app.status)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function CandidateView({ data }: { data: Extract<Dashboard, { role: 'CANDIDATE' }> }) {
  return (
    <div className="stack">
      <h1>My dashboard</h1>

      <div className="stats">
        <Stat label="Applications" value={data.stats.applications} />
        <Stat label="Accepted" value={data.stats.accepted} />
        <Stat label="Interviews" value={data.stats.interviews} />
      </div>

      <div className="card">
        <h2>My applications</h2>
        {data.applications.length === 0 ? (
          <Empty message="You have not applied to any jobs yet." />
        ) : (
          <ul className="list">
            {data.applications.map((app) => (
              <li key={app._id} className="list-item">
                <div>
                  <Link to={`/application/${app._id}`}>
                    <strong>{jobTitle(app)}</strong>
                  </Link>
                  <div className="muted small">Applied {formatDate(app.createdAt)}</div>
                </div>
                <span className="badge">{humanize(app.status)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2>Upcoming interviews</h2>
        {data.interviews.length === 0 ? (
          <Empty message="No interviews scheduled." />
        ) : (
          <ul className="list">
            {data.interviews.map((iv) => (
              <li key={iv._id} className="list-item">
                <div>
                  <strong>{typeof iv.job === 'object' ? iv.job.title : 'Interview'}</strong>
                  <div className="muted small">
                    {formatDateTime(iv.scheduledAt)} · {humanize(iv.mode)}
                  </div>
                </div>
                <span className="badge">{humanize(iv.status)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
