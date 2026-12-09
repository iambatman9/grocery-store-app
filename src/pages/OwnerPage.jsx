import { useEffect, useState } from 'react';
import { ORDER_STATUSES } from '../../shared/settings.js';
import { getOwnerOrders, getOwnerProducts, updateOrderStatus, updateProductStock } from '../api.js';
import ProductImage from '../components/ProductImage.jsx';
import { ErrorMessage, Loading } from '../components/PageState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import TopBar from '../components/TopBar.jsx';
import useFetch from '../hooks/useFetch.js';
import { formatDateTime, formatPrice } from '../utils/format.js';
import { clearOwnerPin, loadOwnerPin, saveOwnerPin } from '../utils/storage.js';

const filters = ['Active', ...ORDER_STATUSES, 'All'];

function OwnerLogin({ onLogin }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setChecking(true);
    setError('');
    try {
      await getOwnerOrders(pin);
      onLogin(pin);
    } catch (err) {
      setError(err.message);
      setChecking(false);
    }
  }

  return (
    <form className="card owner-login" onSubmit={handleSubmit}>
      <div className="page-state-emoji" aria-hidden="true">🔒</div>
      <h2>Store owner login</h2>
      <p className="muted small">Enter the store PIN to see and manage orders.</p>
      <label className="field">
        <span>PIN</span>
        <input
          type="password"
          inputMode="numeric"
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          autoFocus
        />
      </label>
      {error && <p className="field-error">{error}</p>}
      <button type="submit" className="button button-wide" disabled={checking || pin.length === 0}>
        {checking ? 'Checking…' : 'Log in'}
      </button>
    </form>
  );
}

function OwnerOrderCard({ order, onStatusChange, saving }) {
  return (
    <article className="card owner-order">
      <div className="order-list-top">
        <strong>Order #{order.id}</strong>
        <StatusBadge status={order.status} />
      </div>
      <p className="muted small">
        {formatDateTime(order.created_at)} · {order.order_type === 'delivery' ? '🚚 Delivery' : '🛍️ Pickup'}
      </p>

      <div className="owner-customer">
        <strong>{order.customer_name}</strong>
        <a href={`tel:${order.phone}`}>{order.phone}</a>
        {order.address && <span>{order.address}</span>}
      </div>

      <ul className="owner-items">
        {order.items.map((item) => (
          <li key={item.id}>
            <span>
              {item.quantity} × {item.product_name} <span className="muted">({item.unit})</span>
            </span>
            <span>{formatPrice(item.unit_price_cents * item.quantity)}</span>
          </li>
        ))}
      </ul>
      {order.note && <p className="order-note">📝 {order.note}</p>}

      <div className="summary-row summary-total">
        <span>Total</span>
        <strong>{formatPrice(order.total_cents)}</strong>
      </div>

      <div className="status-buttons" role="group" aria-label={`Status for order ${order.id}`}>
        {ORDER_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            className={order.status === status ? 'status-button active' : 'status-button'}
            onClick={() => onStatusChange(order.id, status)}
            disabled={saving || order.status === status}
          >
            {status}
          </button>
        ))}
      </div>
    </article>
  );
}

function OwnerOrders({ pin, onLogout }) {
  const { data: orders, setData, loading, error, retry } = useFetch(() => getOwnerOrders(pin), [pin], 5000);
  const [filter, setFilter] = useState('Active');
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (error?.status === 401) {
      onLogout();
    }
  }, [error]);

  async function handleStatusChange(orderId, status) {
    setSavingId(orderId);
    setSaveError('');
    try {
      const updated = await updateOrderStatus(pin, orderId, status);
      setData((current) => current.map((order) => (order.id === updated.id ? updated : order)));
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  const visibleOrders = (orders || []).filter((order) => {
    if (filter === 'All') return true;
    if (filter === 'Active') return order.status !== 'Ready';
    return order.status === filter;
  });

  function countFor(name) {
    if (!orders) return 0;
    if (name === 'All') return orders.length;
    if (name === 'Active') return orders.filter((order) => order.status !== 'Ready').length;
    return orders.filter((order) => order.status === name).length;
  }

  return (
    <>
      <div className="filter-tabs">
        {filters.map((name) => (
          <button
            key={name}
            type="button"
            className={filter === name ? 'filter-tab active' : 'filter-tab'}
            onClick={() => setFilter(name)}
          >
            {name} <span className="filter-count">{countFor(name)}</span>
          </button>
        ))}
      </div>

      {saveError && <p className="alert alert-error">{saveError}</p>}
      {loading && <Loading text="Loading orders…" />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {orders && !loading && visibleOrders.length === 0 && (
        <div className="page-state">
          <div className="page-state-emoji" aria-hidden="true">📭</div>
          <p className="muted">No orders here right now.</p>
        </div>
      )}

      {orders &&
        !loading &&
        visibleOrders.map((order) => (
          <OwnerOrderCard
            key={order.id}
            order={order}
            onStatusChange={handleStatusChange}
            saving={savingId === order.id}
          />
        ))}

      <button type="button" className="button button-outline button-wide" onClick={onLogout}>
        Log out
      </button>
    </>
  );
}

function OwnerProducts({ pin, onLogout }) {
  const { data: products, setData, loading, error, retry } = useFetch(() => getOwnerProducts(pin), [pin]);
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (error?.status === 401) {
      onLogout();
    }
  }, [error]);

  async function handleToggle(product) {
    setSavingId(product.id);
    setSaveError('');
    try {
      const updated = await updateProductStock(pin, product.id, !product.in_stock);
      setData((current) =>
        current.map((item) => (item.id === updated.id ? { ...item, in_stock: updated.in_stock } : item))
      );
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  const soldOut = (products || []).filter((product) => !product.in_stock).length;

  return (
    <>
      {saveError && <p className="alert alert-error">{saveError}</p>}
      {loading && <Loading text="Loading products…" />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {products && !loading && (
        <>
          <p className="muted small page-intro">
            {products.length} products · {soldOut} sold out. Tap a switch to change it.
          </p>
          <ul className="stock-list">
            {products.map((product) => (
              <li key={product.id} className="stock-item">
                <ProductImage product={product} size="small" />
                <div className="stock-item-text">
                  <strong>{product.name}</strong>
                  <span className="muted small">
                    {product.category_name} · {formatPrice(product.price_cents)}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(product.in_stock)}
                  aria-label={`${product.name} in stock`}
                  className={product.in_stock ? 'stock-switch on' : 'stock-switch'}
                  onClick={() => handleToggle(product)}
                  disabled={savingId === product.id}
                >
                  <span className="stock-switch-label">{product.in_stock ? 'In stock' : 'Sold out'}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <button type="button" className="button button-outline button-wide" onClick={onLogout}>
        Log out
      </button>
    </>
  );
}

export default function OwnerPage() {
  const [pin, setPin] = useState(loadOwnerPin);
  const [view, setView] = useState('orders');

  function handleLogin(newPin) {
    saveOwnerPin(newPin);
    setPin(newPin);
  }

  function handleLogout() {
    clearOwnerPin();
    setPin('');
  }

  return (
    <div className="page owner-page">
      <TopBar title="Store owner" backTo="/" />
      {!pin && <OwnerLogin onLogin={handleLogin} />}
      {pin && (
        <>
          <div className="segmented" role="tablist" aria-label="Owner sections">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'orders'}
              className={view === 'orders' ? 'segment active' : 'segment'}
              onClick={() => setView('orders')}
            >
              Orders
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'products'}
              className={view === 'products' ? 'segment active' : 'segment'}
              onClick={() => setView('products')}
            >
              Products
            </button>
          </div>
          {view === 'orders' ? (
            <OwnerOrders pin={pin} onLogout={handleLogout} />
          ) : (
            <OwnerProducts pin={pin} onLogout={handleLogout} />
          )}
        </>
      )}
    </div>
  );
}
