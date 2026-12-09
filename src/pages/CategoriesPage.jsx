import { Link } from 'react-router-dom';
import { getCategories } from '../api.js';
import { ChevronIcon } from '../components/Icons.jsx';
import { ErrorMessage, Loading } from '../components/PageState.jsx';
import TopBar from '../components/TopBar.jsx';
import useFetch from '../hooks/useFetch.js';
import { pluralize } from '../utils/format.js';

export default function CategoriesPage() {
  const { data: categories, loading, error, retry } = useFetch(getCategories);

  return (
    <div className="page">
      <TopBar title="Categories" showBack={false} />

      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {categories && (
        <ul className="category-list">
          {categories.map((category) => (
            <li key={category.id}>
              <Link to={`/categories/${category.slug}`} className="category-list-item">
                <span className="category-list-emoji" style={{ backgroundColor: category.color }} aria-hidden="true">
                  {category.emoji}
                </span>
                <span className="category-list-text">
                  <strong>{category.name}</strong>
                  <span className="muted small">{pluralize(category.product_count, 'product')}</span>
                </span>
                <ChevronIcon />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
