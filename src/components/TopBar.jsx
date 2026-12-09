import { useNavigate } from 'react-router-dom';
import { BackIcon } from './Icons.jsx';

export default function TopBar({ title, showBack = true, backTo = '/', action }) {
  const navigate = useNavigate();

  function goBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate(backTo);
    }
  }

  return (
    <header className="top-bar">
      <div className="top-bar-side">
        {showBack && (
          <button type="button" className="icon-button" onClick={goBack} aria-label="Go back">
            <BackIcon />
          </button>
        )}
      </div>
      <h1>{title}</h1>
      <div className="top-bar-side top-bar-action">{action}</div>
    </header>
  );
}
