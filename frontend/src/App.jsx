import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SettingsProvider } from './context/SettingsContext';

// Common Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import CartDrawer from './components/cart/CartDrawer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Core Public Storefront Pages (eagerly loaded for instant shopping navigation)
import Home from './pages/public/Home';
import Shop from './pages/public/Shop';
import ProductDetail from './pages/public/ProductDetail';
import Categories from './pages/public/Categories';
import CartPage from './pages/public/CartPage';
import CheckoutPage from './pages/public/CheckoutPage';

// Secondary Public Pages (code-split)
const OrderSuccessPage = lazy(() => import('./pages/public/OrderSuccessPage'));
const OrderTrackingPage = lazy(() => import('./pages/public/OrderTrackingPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const FAQPage = lazy(() => import('./pages/public/FAQPage'));
const SizeGuidePage = lazy(() => import('./pages/public/SizeGuidePage'));
const ShippingPolicyPage = lazy(() => import('./pages/public/ShippingPolicyPage'));
const ReturnPolicyPage = lazy(() => import('./pages/public/ReturnPolicyPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/public/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/public/TermsPage'));
const LoginPage = lazy(() => import('./pages/public/LoginPage'));
const RegisterPage = lazy(() => import('./pages/public/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/public/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/public/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/public/VerifyEmailPage'));
const CustomDesignPage = lazy(() => import('./pages/public/CustomDesignPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

// User Account Pages (code-split)
const MyAccount = lazy(() => import('./pages/user/MyAccount'));
const MyOrders = lazy(() => import('./pages/user/MyOrders'));
const OrderDetail = lazy(() => import('./pages/user/OrderDetail'));
const ProfileSettings = lazy(() => import('./pages/user/ProfileSettings'));
const ChangePassword = lazy(() => import('./pages/user/ChangePassword'));

// Admin Dashboard Pages (code-split so shoppers do not download admin JS)
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ProductList = lazy(() => import('./pages/admin/ProductList'));
const ProductAdd = lazy(() => import('./pages/admin/ProductAdd'));
const ProductEdit = lazy(() => import('./pages/admin/ProductEdit'));
const OrderList = lazy(() => import('./pages/admin/OrderList'));
const PODList = lazy(() => import('./pages/admin/PODList'));
const CustomerList = lazy(() => import('./pages/admin/CustomerList'));
const CouponList = lazy(() => import('./pages/admin/CouponList'));
const CategoryList = lazy(() => import('./pages/admin/CategoryList'));
const Analytics = lazy(() => import('./pages/admin/Analytics'));
const AuditLogsPage = lazy(() => import('./pages/admin/AuditLogsPage'));
const WebsiteSettingsPage = lazy(() => import('./pages/admin/WebsiteSettingsPage'));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 bg-[#F7F5F0]">
      <div className="w-7 h-7 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      <span className="text-[11px] font-mono uppercase tracking-widest text-[#666666]">Loading...</span>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <AuthProvider>
      <SettingsProvider>
        <CartProvider>
          <div className="flex flex-col min-h-screen text-[#171717] bg-[#F7F5F0]">
            {!isAdminRoute && <Navbar />}
            <CartDrawer />

            <main className="flex-grow">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* PUBLIC ROUTES */}
                  <Route path="/" element={<Home />} />
                  <Route path="/shop" element={<Shop />} />
                  <Route path="/product/:slug" element={<ProductDetail />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/custom-design" element={<CustomDesignPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/order-success" element={<OrderSuccessPage />} />
                  <Route path="/order-tracking" element={<OrderTrackingPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faq" element={<FAQPage />} />
                  <Route path="/size-guide" element={<SizeGuidePage />} />
                  <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
                  <Route path="/return-policy" element={<ReturnPolicyPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password/:resetToken" element={<ResetPasswordPage />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />
                  <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

                  {/* USER ACCOUNT PROTECTED ROUTES */}
                  <Route path="/account" element={<ProtectedRoute><MyAccount /></ProtectedRoute>} />
                  <Route path="/account/orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
                  <Route path="/account/orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
                  <Route path="/account/profile" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
                  <Route path="/account/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />

                  {/* ADMIN PROTECTED ROUTES */}
                  <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminDashboard /></ProtectedRoute>} />
                  <Route path="/admin/products" element={<ProtectedRoute requireAdmin={true}><ProductList /></ProtectedRoute>} />
                  <Route path="/admin/products/add" element={<ProtectedRoute requireAdmin={true}><ProductAdd /></ProtectedRoute>} />
                  <Route path="/admin/products/edit/:id" element={<ProtectedRoute requireAdmin={true}><ProductEdit /></ProtectedRoute>} />
                  <Route path="/admin/orders" element={<ProtectedRoute requireAdmin={true}><OrderList /></ProtectedRoute>} />
                  <Route path="/admin/pod" element={<ProtectedRoute requireAdmin={true}><PODList /></ProtectedRoute>} />
                  <Route path="/admin/customers" element={<ProtectedRoute requireAdmin={true}><CustomerList /></ProtectedRoute>} />
                  <Route path="/admin/coupons" element={<ProtectedRoute requireAdmin={true}><CouponList /></ProtectedRoute>} />
                  <Route path="/admin/categories" element={<ProtectedRoute requireAdmin={true}><CategoryList /></ProtectedRoute>} />
                  <Route path="/admin/analytics" element={<ProtectedRoute requireAdmin={true}><Analytics /></ProtectedRoute>} />
                  <Route path="/admin/audit-logs" element={<ProtectedRoute requireAdmin={true}><AuditLogsPage /></ProtectedRoute>} />
                  <Route path="/admin/settings" element={<ProtectedRoute requireAdmin={true}><WebsiteSettingsPage /></ProtectedRoute>} />

                  {/* CATCH-ALL 404 NOT FOUND */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>

            {!isAdminRoute && <Footer />}
          </div>
        </CartProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}
