import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { CartIcon, GridIcon, HomeIcon, OrdersIcon } from './Icons.jsx';

const tabs = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/categories', label: 'Categories', icon: GridIcon },
  { to: '/cart', label: 'Cart', icon: CartIcon },
  { to: '/orders', label: 'Orders', icon: OrdersIcon },
];

export default function BottomNav() {
  const { itemCount } = useCart();

  return (
    <nav className="bottom-nav" aria-label="Main">
      {tabs.map(({ to, label, icon: TabIcon, end }) => (
        <NavLink key={to} to={to} end={end} className="bottom-nav-link">
          <span className="bottom-nav-icon">
            <TabIcon />
            {to === '/cart' && itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </span>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
