import { Link } from 'react-router-dom';
import { DELIVERY_FEE_CENTS } from '../../shared/settings.js';
import { EmptyState } from '../components/PageState.jsx';
import ProductImage from '../components/ProductImage.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import TopBar from '../components/TopBar.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, pluralize } from '../utils/format.js';

export default function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="page">
        <TopBar title="My cart" showBack={false} />
        <EmptyState
          emoji="🧺"
          title="Your cart is empty"
          text="Add some groceries and they will show up here."
        />
      </div>
    );
  }

  function handleClear() {
    if (window.confirm('Remove all items from your cart?')) {
      clearCart();
    }
  }

  const clearButton = (
    <button type="button" className="text-button" onClick={handleClear}>
      Clear
    </button>
  );

  return (
    <div className="page">
      <TopBar title="My cart" showBack={false} action={clearButton} />

      <ul className="cart-list">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="cart-item">
            <Link to={`/products/${product.id}`} className="cart-item-image">
              <ProductImage product={product} size="small" />
            </Link>
            <div className="cart-item-info">
              <Link to={`/products/${product.id}`} className="cart-item-name">
                {product.name}
              </Link>
              <span className="muted small">
                {formatPrice(product.price_cents)} · {product.unit}
              </span>
              <div className="cart-item-controls">
                <QuantityStepper
                  value={quantity}
                  onChange={(value) => updateQuantity(product.id, value)}
                  size="small"
                />
                <button type="button" className="text-button danger" onClick={() => removeItem(product.id)}>
                  Remove
                </button>
              </div>
            </div>
            <strong className="cart-item-total">{formatPrice(product.price_cents * quantity)}</strong>
          </li>
        ))}
      </ul>

      <section className="summary-card">
        <div className="summary-row">
          <span>Subtotal ({pluralize(itemCount, 'item')})</span>
          <strong>{formatPrice(subtotal)}</strong>
        </div>
        <p className="muted small">
          Pickup is free. Delivery costs {formatPrice(DELIVERY_FEE_CENTS)}. You can choose at checkout.
        </p>
        <Link to="/checkout" className="button button-wide">
          Go to checkout
        </Link>
        <Link to="/" className="button button-outline button-wide">
          Keep shopping
        </Link>
      </section>
    </div>
  );
}
