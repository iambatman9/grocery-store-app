import { Link } from 'react-router-dom';
import { getOrdersByIds } from '../api.js';
import { ChevronIcon } from '../components/Icons.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/PageState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import TopBar from '../components/TopBar.jsx';
import useFetch from '../hooks/useFetch.js';
import { countItems, formatDateTime, formatPrice, pluralize } from '../utils/format.js';
import { getSavedOrderIds } from '../utils/storage.js';

function loadMyOrders() {
  const ids = getSavedOrderIds();
  return ids.length > 0 ? getOrdersByIds(ids) : Promise.resolve([]);
}

export default function MyOrdersPage() {
  const { data: orders, loading, error, retry } = useFetch(loadMyOrders, [], 10000);

  return (
    <div className="page">
      <TopBar title="My orders" showBack={false} />

      {loading && <Loading text="Loading your orders…" />}
      {error && <ErrorMessage error={error} onRetry={retry} />}

      {orders && !loading && orders.length === 0 && (
        <EmptyState
          emoji="🧾"
          title="No orders yet"
          text="When you place an order, you can follow its status here."
        />
      )}

      {orders && !loading && orders.length > 0 && (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/orders/${order.id}`} className="order-list-item">
                <div className="order-list-text">
                  <div className="order-list-top">
                    <strong>Order #{order.id}</strong>
                    <StatusBadge status={order.status} />
                  </div>
                  <span className="muted small">
                    {formatDateTime(order.created_at)} · {pluralize(countItems(order.items), 'item')} ·{' '}
                    {order.order_type === 'delivery' ? 'Delivery' : 'Pickup'}
                  </span>
                  <strong className="order-list-total">{formatPrice(order.total_cents)}</strong>
                </div>
                <ChevronIcon />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
