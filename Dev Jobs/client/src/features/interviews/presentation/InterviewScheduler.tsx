import { FormEvent, useState } from 'react';
import { interviewRepository } from '../data/interviewRepository';
import { Interview, InterviewMode } from '../domain/types';
import { getApiError } from '../../../shared/api/client';
import { ErrorMessage } from '../../../shared/ui/feedback';

interface Props {
  applicationId: string;
  onScheduled: (interview: Interview) => void;
}

/** Employer-only form to propose an interview for an application. */
export function InterviewScheduler({ applicationId, onScheduled }: Props) {
  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [mode, setMode] = useState<InterviewMode>('VIDEO');
  const [location, setLocation] = useState('');
  const [videoLink, setVideoLink] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const interview = await interviewRepository.schedule({
        applicationId,
        scheduledAt: new Date(scheduledAt).toISOString(),
        durationMinutes: Number(durationMinutes),
        mode,
        location: mode === 'ONSITE' ? location : undefined,
        videoLink: mode === 'VIDEO' ? videoLink : undefined,
      });
      onScheduled(interview);
      setScheduledAt('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card subtle">
      <h3>Schedule an interview</h3>
      {error && <ErrorMessage message={error} />}
      <form onSubmit={onSubmit}>
        <label>
          Date & time
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            required
          />
        </label>
        <div className="two-col">
          <label>
            Duration (min)
            <input
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              min={15}
            />
          </label>
          <label>
            Mode
            <select value={mode} onChange={(e) => setMode(e.target.value as InterviewMode)}>
              <option value="VIDEO">Video</option>
              <option value="ONSITE">Onsite</option>
            </select>
          </label>
        </div>
        {mode === 'VIDEO' ? (
          <label>
            Video link
            <input
              value={videoLink}
              onChange={(e) => setVideoLink(e.target.value)}
              placeholder="https://meet.example.com/abc"
            />
          </label>
        ) : (
          <label>
            Location
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Office address"
            />
          </label>
        )}
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Scheduling…' : 'Propose interview'}
        </button>
      </form>
    </div>
  );
}
