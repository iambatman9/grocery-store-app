import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getOrder, getProductsByIds } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { ErrorMessage, Loading } from '../components/PageState.jsx';
import StatusTracker from '../components/StatusTracker.jsx';
import TopBar from '../components/TopBar.jsx';
import useFetch from '../hooks/useFetch.js';
import { formatDateTime, formatPrice } from '../utils/format.js';

export default function OrderStatusPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const justPlaced = searchParams.get('placed') === '1';
  const { data: order, loading, error, retry } = useFetch(() => getOrder(id), [id], 5000);
  const navigate = useNavigate();
  const { addItems } = useCart();
  const [reorderError, setReorderError] = useState('');

  async function handleReorder() {
    setReorderError('');
    try {
      const products = await getProductsByIds(order.items.map((item) => item.product_id));
      const available = order.items
        .map((item) => ({
          product: products.find((product) => product.id === item.product_id),
          quantity: item.quantity,
        }))
        .filter((line) => line.product && line.product.in_stock);
      if (available.length === 0) {
        setReorderError('Sorry, these products are sold out right now.');
        return;
      }
      addItems(available);
      navigate('/cart');
    } catch (err) {
      setReorderError(err.message);
    }
  }

  return (
    <div className="page">
      <TopBar title={`Order #${id}`} backTo="/orders" />

      {loading && <Loading text="Loading your order…" />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {order && !loading && (
        <>
          {justPlaced && (
            <div className="alert alert-success">
              <strong>Thank you, {order.customer_name.split(' ')[0]}! 🎉</strong>
              <span>Your order was sent to the store.</span>
            </div>
          )}

          <section className="card">
            <StatusTracker status={order.status} orderType={order.order_type} />
            <p className="muted small refresh-note">This page updates automatically.</p>
          </section>

          <section className="card">
            <div className="summary-row">
              <span className="muted">Placed</span>
              <span>{formatDateTime(order.created_at)}</span>
            </div>
            <div className="summary-row">
              <span className="muted">Type</span>
              <span>{order.order_type === 'delivery' ? '🚚 Delivery' : '🛍️ Pickup'}</span>
            </div>
            <div className="summary-row">
              <span className="muted">Name</span>
              <span>{order.customer_name}</span>
            </div>
          </section>

          <section className="card">
            <h2>Items</h2>
            {order.items.map((item) => (
              <div key={item.id} className="summary-row small">
                <span>
                  {item.emoji} {item.quantity} × {item.product_name}
                </span>
                <span>{formatPrice(item.unit_price_cents * item.quantity)}</span>
              </div>
            ))}
            <hr />
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal_cents)}</span>
            </div>
            {order.delivery_fee_cents > 0 && (
              <div className="summary-row">
                <span>Delivery fee</span>
                <span>{formatPrice(order.delivery_fee_cents)}</span>
              </div>
            )}
            <div className="summary-row summary-total">
              <span>Total</span>
              <strong>{formatPrice(order.total_cents)}</strong>
            </div>
            {order.note && <p className="order-note">📝 {order.note}</p>}
          </section>

          {reorderError && <p className="alert alert-error">{reorderError}</p>}
          <div className="button-stack">
            <button type="button" className="button button-wide" onClick={handleReorder}>
              Order again
            </button>
            <Link to="/" className="button button-outline button-wide">
              Continue shopping
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
