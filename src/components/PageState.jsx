import { Link } from 'react-router-dom';

export function Loading({ text = 'Loading…' }) {
  return (
    <div className="page-state">
      <div className="spinner" aria-hidden="true" />
      <p className="muted">{text}</p>
    </div>
  );
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="page-state">
      <p>{error?.message || 'Something went wrong.'}</p>
      {onRetry && (
        <button type="button" className="button button-outline" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, text, linkTo = '/', linkText = 'Start shopping' }) {
  return (
    <div className="page-state">
      <h2>{title}</h2>
      <p className="muted">{text}</p>
      <Link to={linkTo} className="button">
        {linkText}
      </Link>
    </div>
  );
}
