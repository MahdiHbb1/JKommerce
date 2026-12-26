import { Suspense, lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import './App.css';

const Home = lazy(() => import('./pages/Home/Home'));
const Shop = lazy(() => import('./pages/Shop/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart/Cart'));
const Checkout = lazy(() => import('./pages/Checkout/Checkout'));
const OrderReceived = lazy(() => import('./pages/OrderReceived/OrderReceived'));
const CheckoutFailed = lazy(() => import('./pages/CheckoutFailed/CheckoutFailed'));
const About = lazy(() => import('./pages/About/About'));
const Wishlist = lazy(() => import('./pages/Wishlist/Wishlist'));
const OrderHistory = lazy(() => import('./pages/OrderHistory/OrderHistory'));
const OrderLookup = lazy(() => import('./pages/OrderLookup/OrderLookup'));
const Account = lazy(() => import('./pages/Account/Account'));
const ResetPassword = lazy(() => import('./pages/ResetPassword/ResetPassword'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));
const Admin = lazy(() => import('./pages/Admin/Admin'));

function PublicLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <Suspense fallback={<div className="route-loading">Loading page...</div>}>
        <Routes>
          <Route path="/admin" element={<Admin />} />
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-received" element={<OrderReceived />} />
            <Route path="/checkout/failed" element={<CheckoutFailed />} />
            <Route path="/about" element={<About />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/order-lookup" element={<OrderLookup />} />
            <Route path="/account" element={<Account />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
