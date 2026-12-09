import { Route, Routes, useLocation } from 'react-router-dom';
import BottomNav from './components/BottomNav.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Toast from './components/Toast.jsx';
import HomePage from './pages/HomePage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import OrderStatusPage from './pages/OrderStatusPage.jsx';
import MyOrdersPage from './pages/MyOrdersPage.jsx';
import OwnerPage from './pages/OwnerPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import FavouritesPage from './pages/FavouritesPage.jsx';

export default function App() {
  const { pathname } = useLocation();
  const showBottomNav = !pathname.startsWith('/owner') && pathname !== '/checkout';

  return (
    <div className={showBottomNav ? 'app has-nav' : 'app'}>
      <ScrollToTop />
      <main className="app-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/:slug" element={<CategoryPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/favourites" element={<FavouritesPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<MyOrdersPage />} />
          <Route path="/orders/:id" element={<OrderStatusPage />} />
          <Route path="/owner" element={<OwnerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Toast />
      {showBottomNav && <BottomNav />}
    </div>
  );
}
