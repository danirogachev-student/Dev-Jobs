import { FormEvent, useEffect, useState } from 'react';
import { jobRepository } from '../data/jobRepository';
import { Job, JobFilter } from '../domain/types';
import { JobCard } from './JobCard';
import { getApiError } from '../../../shared/api/client';
import { Empty, ErrorMessage, Loading } from '../../../shared/ui/feedback';

export function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [technologies, setTechnologies] = useState('');

  const search = (filter: JobFilter) => {
    setLoading(true);
    jobRepository
      .list(filter)
      .then(setJobs)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => search({}), []);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    search({ keyword, location, technologies });
  };

  return (
    <div className="stack">
      <h1>Jobs</h1>
      <form className="row-form" onSubmit={onSearch}>
        <input
          placeholder="Keyword (title or description)"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <input
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <input
          placeholder="Technologies (comma separated)"
          value={technologies}
          onChange={(e) => setTechnologies(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">
          Search
        </button>
      </form>

      {error && <ErrorMessage message={error} />}
      {loading ? (
        <Loading />
      ) : jobs.length === 0 ? (
        <Empty message="No jobs match your search." />
      ) : (
        <div className="grid">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
