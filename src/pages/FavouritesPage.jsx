import { getProductsByIds } from '../api.js';
import { EmptyState, ErrorMessage, Loading } from '../components/PageState.jsx';
import ProductCard from '../components/ProductCard.jsx';
import TopBar from '../components/TopBar.jsx';
import useFavourites from '../hooks/useFavourites.js';
import useFetch from '../hooks/useFetch.js';

export default function FavouritesPage() {
  const { ids } = useFavourites();
  const { data: products, loading, error, retry } = useFetch(
    () => (ids.length > 0 ? getProductsByIds(ids) : Promise.resolve([])),
    []
  );

  return (
    <div className="page">
      <TopBar title="My favourites" />

      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {products && !loading && products.length === 0 && (
        <EmptyState
          emoji="🤍"
          title="No favourites yet"
          text="Tap the heart on a product to save it here for next time."
        />
      )}

      {products && !loading && products.length > 0 && (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
