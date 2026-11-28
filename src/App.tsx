/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import ContactPage from './pages/ContactPage';
import TrackOrderPage from './pages/TrackOrderPage';
import ProjectEstimatorPage from './pages/ProjectEstimatorPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ServicesManager from './pages/admin/ServicesManager';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailsPage from './pages/ServiceDetailsPage';
import PortfolioPage from './pages/PortfolioPage';
import PortfolioManager from './pages/admin/PortfolioManager';
import BlogManager from './pages/admin/BlogManager';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import ProductsManager from './pages/admin/ProductsManager';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import SupermarketPage from './pages/SupermarketPage';
import IptvPage from './pages/IptvPage';
import IptvManager from './pages/admin/IptvManager';
import SettingsManager from './pages/admin/SettingsManager';
import BannersManager from './pages/admin/BannersManager';
import CategoriesManager from './pages/admin/CategoriesManager';
import CustomersManager from './pages/admin/CustomersManager';
import CustomOrderPage from './pages/CustomOrderPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AccountPage from './pages/AccountPage';
import OrdersManager from './pages/admin/OrdersManager';
import ContactMessagesManager from './pages/admin/ContactMessagesManager';
import ClientsManager from './pages/admin/ClientsManager';
import MonetizationManager from './pages/admin/MonetizationManager';
import CarePlansPage from './pages/CarePlansPage';
import ConsultationPage from './pages/ConsultationPage';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';
import ScrollToTop from './components/ScrollToTop';

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <ScrollToTop />
      <Routes>
      {/* Public Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="track-order" element={<TrackOrderPage />} />
        <Route path="estimator" element={<ProjectEstimatorPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:slug" element={<ServiceDetailsPage />} />
        <Route path="iptv" element={<IptvPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:slug" element={<ProductDetailsPage />} />
        <Route path="product/:slug" element={<ProductDetailsPage />} />
        <Route path="supermarket" element={<SupermarketPage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="custom-order" element={<CustomOrderPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="care-plans" element={<CarePlansPage />} />
        <Route path="book-consultation" element={<ConsultationPage />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin', 'super_admin']} />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="services" element={<ServicesManager />} />
          <Route path="portfolio" element={<PortfolioManager />} />
          <Route path="blog" element={<BlogManager />} />
          <Route path="products" element={<ProductsManager />} />
          <Route path="categories" element={<CategoriesManager />} />
          <Route path="iptv" element={<IptvManager />} />
          <Route path="orders" element={<OrdersManager />} />
          <Route path="monetization" element={<MonetizationManager />} />
          <Route path="customers" element={<CustomersManager />} />
              <Route path="messages" element={<ContactMessagesManager />} />
          <Route path="clients" element={<ClientsManager />} />
          <Route path="banners" element={<BannersManager />} />
          <Route path="settings" element={<SettingsManager />} />
        </Route>
      </Route>
    </Routes>
    </>
  );
}
