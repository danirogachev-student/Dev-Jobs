import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { jobRepository } from '../data/jobRepository';
import { Job } from '../domain/types';
import { JobCard } from './JobCard';
import { useAuth } from '../../../core/auth/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    jobRepository.list({}).then((all) => setJobs(all.slice(0, 6))).catch(() => undefined);
  }, []);

  return (
    <div className="stack">
      <section className="hero">
        <h1>Find your next developer role</h1>
        <p>DevJobs connects software developers with employers in the tech industry.</p>
        <div className="hero-actions">
          <Link to="/jobs" className="btn btn-primary">
            Browse jobs
          </Link>
          {!user && (
            <Link to="/register" className="btn btn-ghost">
              Create an account
            </Link>
          )}
        </div>
      </section>

      <section>
        <h2>Latest openings</h2>
        <div className="grid">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      </section>
    </div>
  );
}
