/** Small presentational helpers shared across pages. */

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return <p className="muted">{label}</p>;
}

export function ErrorMessage({ message }: { message: string }) {
  return <p className="alert alert-error">{message}</p>;
}

export function SuccessMessage({ message }: { message: string }) {
  return <p className="alert alert-success">{message}</p>;
}

export function Empty({ message }: { message: string }) {
  return <p className="muted">{message}</p>;
}
