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
      <div className="page-state-emoji" aria-hidden="true">😕</div>
      <p>{error?.message || 'Something went wrong.'}</p>
      {onRetry && (
        <button type="button" className="button button-outline" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ emoji, title, text, linkTo = '/', linkText = 'Start shopping' }) {
  return (
    <div className="page-state">
      <div className="page-state-emoji" aria-hidden="true">{emoji}</div>
      <h2>{title}</h2>
      <p className="muted">{text}</p>
      <Link to={linkTo} className="button">
        {linkText}
      </Link>
    </div>
  );
}
