import { Link } from 'react-router-dom';
import { DELIVERY_FEE_CENTS, STORE } from '../../shared/settings.js';
import { getCategories, getPopularProducts } from '../api.js';
import { ErrorMessage, Loading } from '../components/PageState.jsx';
import ProductCard from '../components/ProductCard.jsx';
import useFetch from '../hooks/useFetch.js';
import { formatPrice } from '../utils/format.js';
import { HeartIcon, SearchIcon } from '../components/Icons.jsx';

export default function HomePage() {
  const categories = useFetch(getCategories);
  const popular = useFetch(getPopularProducts);

  const error = categories.error || popular.error;
  const loading = categories.loading || popular.loading;

  function retry() {
    categories.retry();
    popular.retry();
  }

  return (
    <div className="page home-page">
      <header className="home-header">
        <p className="home-store-name">🛒 {STORE.name}</p>
        <h1>Hello! What do you need today?</h1>
        <p className="home-tagline">{STORE.tagline}</p>
        <div className="home-actions">
          <Link to="/search" className="home-search">
            <SearchIcon />
            <span>Search products</span>
          </Link>
          <Link to="/favourites" className="home-favourites" aria-label="My favourites">
            <HeartIcon />
          </Link>
        </div>
      </header>

      {error && <ErrorMessage error={error} onRetry={retry} />}
      {!error && loading && <Loading text="Loading the store…" />}

      {!error && !loading && (
        <>
          <section className="section">
            <div className="section-heading">
              <h2>Shop by category</h2>
              <Link to="/categories">See all</Link>
            </div>
            <div className="category-row">
              {categories.data.map((category) => (
                <Link
                  key={category.id}
                  to={`/categories/${category.slug}`}
                  className="category-chip"
                  style={{ backgroundColor: category.color }}
                >
                  <span className="category-chip-emoji" aria-hidden="true">{category.emoji}</span>
                  <span>{category.name}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="info-card">
              <div>
                <strong>🛍️ Free pickup</strong>
                <p className="muted small">Ready in about 30 minutes</p>
              </div>
              <div>
                <strong>🚚 Delivery {formatPrice(DELIVERY_FEE_CENTS)}</strong>
                <p className="muted small">In the neighbourhood</p>
              </div>
            </div>
          </section>

          <section className="section">
            <div className="section-heading">
              <h2>Popular right now</h2>
            </div>
            <div className="product-grid">
              {popular.data.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}

      <footer className="home-footer">
        <p>{STORE.hours}</p>
        <p>
          {STORE.address} · {STORE.phone}
        </p>
        <Link to="/owner" className="owner-link">
          Store owner? Manage orders
        </Link>
      </footer>
    </div>
  );
}
