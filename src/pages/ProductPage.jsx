import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProduct } from '../api.js';
import { ErrorMessage, Loading } from '../components/PageState.jsx';
import ProductImage from '../components/ProductImage.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import TopBar from '../components/TopBar.jsx';
import { useCart } from '../context/CartContext.jsx';
import useFetch from '../hooks/useFetch.js';
import useFavourites from '../hooks/useFavourites.js';
import { HeartIcon } from '../components/Icons.jsx';
import { formatPrice } from '../utils/format.js';

export default function ProductPage() {
  const { id } = useParams();
  const { data: product, loading, error, retry } = useFetch(() => getProduct(id), [id]);
  const { addItem, quantityOf } = useCart();
  const [quantity, setQuantity] = useState(1);
  const { isFavourite, toggleFavourite } = useFavourites();

  function handleAdd() {
    addItem(product, quantity);
    setQuantity(1);
  }

  return (
    <div className="page product-page">
      <TopBar
        title={product?.category_name || 'Product'}
        backTo="/categories"
        action={
          product && (
            <button
              type="button"
              className={isFavourite(product.id) ? 'icon-button favourite active' : 'icon-button favourite'}
              onClick={() => toggleFavourite(product.id)}
              aria-label={isFavourite(product.id) ? 'Remove from favourites' : 'Add to favourites'}
              aria-pressed={isFavourite(product.id)}
            >
              <HeartIcon filled={isFavourite(product.id)} />
            </button>
          )
        }
      />

      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {product && !loading && (
        <>
          <ProductImage product={product} size="large" />

          <section className="product-info">
            <h2>{product.name}</h2>
            <p className="muted">{product.unit}</p>
            <p className="product-price">{formatPrice(product.price_cents)}</p>
            <p>{product.description}</p>
            <p className={product.in_stock ? 'stock in-stock' : 'stock out-of-stock'}>
              {product.in_stock ? '● In stock' : '● Out of stock'}
            </p>
            {quantityOf(product.id) > 0 && (
              <p className="muted small">
                You already have {quantityOf(product.id)} in your <Link to="/cart">cart</Link>.
              </p>
            )}
            <Link to={`/categories/${product.category_slug}`} className="text-link">
              More from {product.category_name}
            </Link>
          </section>

          <div className="action-bar">
            {product.in_stock ? (
              <>
                <QuantityStepper value={quantity} onChange={setQuantity} />
                <button type="button" className="button button-wide" onClick={handleAdd}>
                  Add to cart · {formatPrice(product.price_cents * quantity)}
                </button>
              </>
            ) : (
              <button type="button" className="button button-wide" disabled>
                Out of stock
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
