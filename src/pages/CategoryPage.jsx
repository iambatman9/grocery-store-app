import { useParams } from 'react-router-dom';
import { getCategory } from '../api.js';
import { ErrorMessage, Loading } from '../components/PageState.jsx';
import ProductCard from '../components/ProductCard.jsx';
import TopBar from '../components/TopBar.jsx';
import useFetch from '../hooks/useFetch.js';
import { pluralize } from '../utils/format.js';

export default function CategoryPage() {
  const { slug } = useParams();
  const { data: category, loading, error, retry } = useFetch(() => getCategory(slug), [slug]);

  return (
    <div className="page">
      <TopBar title={category?.name || 'Category'} backTo="/categories" />

      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {category && !loading && (
        <section className="section">
          <p className="muted small page-intro">
            {category.emoji} {pluralize(category.products.length, 'product')}
          </p>
          <div className="product-grid">
            {category.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
