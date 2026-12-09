import { EmptyState } from '../components/PageState.jsx';
import TopBar from '../components/TopBar.jsx';

export default function NotFoundPage() {
  return (
    <div className="page">
      <TopBar title="Not found" />
      <EmptyState
        emoji="🔍"
        title="Page not found"
        text="We could not find the page you were looking for."
        linkText="Back to home"
      />
    </div>
  );
}
