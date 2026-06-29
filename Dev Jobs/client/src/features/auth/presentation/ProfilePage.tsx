import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../../../core/auth/AuthContext';
import { getApiError } from '../../../shared/api/client';
import { ErrorMessage, SuccessMessage } from '../../../shared/ui/feedback';
import { DocumentsManager } from '../../documents/presentation/DocumentsManager';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setHeadline(user.headline || '');
      setLocation(user.location || '');
      setBio(user.bio || '');
    }
  }, [user]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    try {
      await updateProfile({ name, headline, location, bio });
      setSaved(true);
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (!user) return null;

  return (
    <div className="stack">
      <div className="card form-card">
        <h1>My profile</h1>
        <p className="muted">Signed in as {user.email} · {user.role}</p>
        {error && <ErrorMessage message={error} />}
        {saved && <SuccessMessage message="Profile saved." />}
        <form onSubmit={onSubmit}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Headline
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Senior React Developer"
            />
          </label>
          <label>
            Location
            <input value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
          <label>
            Bio
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
          </label>
          <button className="btn btn-primary" type="submit">
            Save changes
          </button>
        </form>
      </div>

      {user.role === 'CANDIDATE' && <DocumentsManager />}
    </div>
  );
}
