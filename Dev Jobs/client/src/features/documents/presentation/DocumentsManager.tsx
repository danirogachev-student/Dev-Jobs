import { FormEvent, useEffect, useState } from 'react';
import { documentRepository } from '../data/documentRepository';
import { DocumentFile, DocumentKind } from '../domain/types';
import { getApiError } from '../../../shared/api/client';
import { Empty, ErrorMessage, Loading } from '../../../shared/ui/feedback';
import { formatDate, humanize } from '../../../shared/ui/format';

export function DocumentsManager() {
  const [docs, setDocs] = useState<DocumentFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState<DocumentKind>('CV');
  const [title, setTitle] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0); // bump to reset the file input

  const load = () => {
    setLoading(true);
    documentRepository
      .list()
      .then(setDocs)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setError('');
    try {
      await documentRepository.upload({ file, kind, title: title || undefined });
      setFile(null);
      setTitle('');
      setFileInputKey((k) => k + 1);
      load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm('Delete this document?')) return;
    try {
      await documentRepository.remove(id);
      setDocs((d) => d.filter((x) => x._id !== id));
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="card">
      <h2>My documents</h2>
      <p className="muted">Upload your CV and cover letters to use when applying.</p>
      {error && <ErrorMessage message={error} />}

      <form className="row-form" onSubmit={onUpload}>
        <select value={kind} onChange={(e) => setKind(e.target.value as DocumentKind)}>
          <option value="CV">CV</option>
          <option value="COVER_LETTER">Cover letter</option>
        </select>
        <input
          placeholder="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          key={fileInputKey}
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        <button className="btn btn-primary" type="submit" disabled={!file}>
          Upload
        </button>
      </form>

      {loading ? (
        <Loading />
      ) : docs.length === 0 ? (
        <Empty message="No documents yet." />
      ) : (
        <ul className="list">
          {docs.map((doc) => (
            <li key={doc._id} className="list-item">
              <div>
                <strong>{doc.title}</strong>
                <span className="badge">{humanize(doc.kind)}</span>
                <div className="muted small">
                  {doc.originalName} · {formatDate(doc.createdAt)}
                </div>
              </div>
              <div className="actions small-actions">
                <button
                  className="btn btn-ghost"
                  onClick={() => documentRepository.download(doc._id, doc.originalName)}
                >
                  Download
                </button>
                <button className="btn btn-ghost danger" onClick={() => onDelete(doc._id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
