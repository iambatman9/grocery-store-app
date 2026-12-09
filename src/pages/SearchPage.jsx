import { useEffect, useState } from 'react';
import { searchProducts } from '../api.js';
import { SearchIcon } from '../components/Icons.jsx';
import { ErrorMessage, Loading } from '../components/PageState.jsx';
import ProductCard from '../components/ProductCard.jsx';
import TopBar from '../components/TopBar.jsx';
import useFetch from '../hooks/useFetch.js';
import { pluralize } from '../utils/format.js';

function Results({ query }) {
  const { data: products, loading, error, retry } = useFetch(() => searchProducts(query), [query]);

  if (loading) return <Loading text="Searching…" />;
  if (error) return <ErrorMessage error={error} onRetry={retry} />;

  if (products.length === 0) {
    return (
      <div className="page-state">
        <div className="page-state-emoji" aria-hidden="true">🔍</div>
        <p className="muted">No products match “{query}”.</p>
      </div>
    );
  }

  return (
    <>
      <p className="muted small page-intro">{pluralize(products.length, 'result')}</p>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  );
}

export default function SearchPage() {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <div className="page">
      <TopBar title="Search" />
      <label className="search-field">
        <SearchIcon />
        <input
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Search milk, apples, rice…"
          aria-label="Search products"
          autoFocus
        />
      </label>

      {query ? (
        <Results query={query} />
      ) : (
        <p className="muted small page-intro">Type a product or category name.</p>
      )}
    </div>
  );
}
