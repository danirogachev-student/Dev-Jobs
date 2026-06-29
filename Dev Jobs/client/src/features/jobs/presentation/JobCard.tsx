import { Link } from 'react-router-dom';
import { Job } from '../domain/types';
import { formatSalary, humanize } from '../../../shared/ui/format';

function companyName(job: Job): string | undefined {
  return typeof job.company === 'object' ? job.company?.name : undefined;
}

export function JobCard({ job }: { job: Job }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  return (
    <Link to={`/jobs/${job._id}`} className="card job-card">
      <div className="job-card-head">
        <h3>{job.title}</h3>
        {job.status === 'CLOSED' && <span className="badge muted-badge">Closed</span>}
      </div>
      <div className="muted small">
        {companyName(job) && <span>{companyName(job)} · </span>}
        {job.location || 'Remote'} · {humanize(job.employmentType)}
      </div>
      {job.technologies.length > 0 && (
        <div className="tags">
          {job.technologies.slice(0, 6).map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
      )}
      {salary && <div className="small">{salary}</div>}
    </Link>
  );
}
