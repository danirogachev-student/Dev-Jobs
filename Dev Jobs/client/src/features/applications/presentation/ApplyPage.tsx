import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applicationRepository } from '../data/applicationRepository';
import { jobRepository } from '../../jobs/data/jobRepository';
import { documentRepository } from '../../documents/data/documentRepository';
import { Job } from '../../jobs/domain/types';
import { DocumentFile } from '../../documents/domain/types';
import { getApiError } from '../../../shared/api/client';
import { ErrorMessage, Loading } from '../../../shared/ui/feedback';

export function ApplyPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [docs, setDocs] = useState<DocumentFile[]>([]);
  const [loading, setLoading] = useState(true);

  const [cv, setCv] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([jobRepository.get(id), documentRepository.list()])
      .then(([j, d]) => {
        setJob(j);
        setDocs(d);
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await applicationRepository.apply(id, {
        cv: cv || undefined,
        coverLetter: coverLetter || undefined,
        message: message || undefined,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(getApiError(err));
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;
  if (!job) return <ErrorMessage message={error || 'Job not found'} />;

  const cvs = docs.filter((d) => d.kind === 'CV');
  const letters = docs.filter((d) => d.kind === 'COVER_LETTER');

  return (
    <div className="card form-card">
      <h1>Apply: {job.title}</h1>
      {error && <ErrorMessage message={error} />}
      <form onSubmit={onSubmit}>
        <label>
          CV
          <select value={cv} onChange={(e) => setCv(e.target.value)}>
            <option value="">— Select a CV —</option>
            {cvs.map((d) => (
              <option key={d._id} value={d._id}>
                {d.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Cover letter (optional)
          <select value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)}>
            <option value="">— None —</option>
            {letters.map((d) => (
              <option key={d._id} value={d._id}>
                {d.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Message to the employer (optional)
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} />
        </label>
        {docs.length === 0 && (
          <p className="muted small">
            Tip: upload a CV from your profile first so you can attach it.
          </p>
        )}
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit application'}
        </button>
      </form>
    </div>
  );
}
