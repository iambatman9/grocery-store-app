import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { PlusIcon } from './Icons.jsx';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product }) {
  const { addItem, quantityOf } = useCart();
  const inCart = quantityOf(product.id);

  return (
    <article className={product.in_stock ? 'product-card' : 'product-card sold-out'}>
      <Link to={`/products/${product.id}`} className="product-card-link">
        <ProductImage product={product} />
        {inCart > 0 && <span className="in-cart-tag">{inCart} in cart</span>}
        <h3>{product.name}</h3>
        <p className="muted small">{product.unit}</p>
      </Link>
      <div className="product-card-footer">
        <strong>{formatPrice(product.price_cents)}</strong>
        {product.in_stock ? (
          <button
            type="button"
            className="add-button"
            onClick={() => addItem(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            <PlusIcon />
          </button>
        ) : (
          <span className="sold-out-label">Sold out</span>
        )}
      </div>
    </article>
  );
}
