import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WishlistProvider } from './context/WishlistContext';
import { CompareProvider } from './context/CompareContext';
import { ToastProvider } from './context/ToastContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { ThemeProvider } from './context/ThemeContext';
import { TdsDownloadProvider } from './context/TdsDownloadContext';
import LocaleGuard from './components/LocaleGuard';
import LocaleRedirect from './components/LocaleRedirect';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import CompareFloatingBar from './components/CompareFloatingBar';

import Home from './pages/Home';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import QuoteRequest from './pages/QuoteRequest';
import About from './pages/About';
import BoardOfDirectors from './pages/BoardOfDirectors';
import Locations from './pages/Locations';
import Leadership from './pages/Leadership';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Markets from './pages/Markets';
import MarketDetail from './pages/MarketDetail';
import MainTrees from './pages/MainTrees';
import MainTreeDetail from './pages/MainTreeDetail';
import CategoryDetail from './pages/CategoryDetail';
import Wishlist from './pages/Wishlist';
import CompareProducts from './pages/CompareProducts';
import Career from './pages/Career';
import CareerDetail from './pages/CareerDetail';
import NotFound from './pages/NotFound';

function App() {
  return (
    <SiteConfigProvider>
      <ThemeProvider>
        <ToastProvider>
        <WishlistProvider>
          <CompareProvider>
            <TdsDownloadProvider>
              <BrowserRouter>
                <ScrollToTop />
                <CompareFloatingBar />
                  <Routes>
                    <Route path="/" element={<LocaleRedirect />} />
                    <Route
                      path="/:lang"
                      element={
                        <LocaleGuard>
                          <Layout />
                        </LocaleGuard>
                      }
                    >
                      <Route index element={<Home />} />
                      <Route path="products" element={<ProductList />} />
                      <Route path="products/compare" element={<CompareProducts />} />
                      <Route path="products/:id" element={<ProductDetail />} />
                      <Route path="quote" element={<QuoteRequest />} />
                      <Route path="cart" element={<Navigate to="quote" replace />} />
                      <Route path="checkout" element={<Navigate to="quote" replace />} />
                      <Route path="wishlist" element={<Wishlist />} />
                      <Route path="about" element={<About />} />
                      <Route path="about/board-of-directors" element={<BoardOfDirectors />} />
                      <Route path="about/locations" element={<Locations />} />
                      <Route path="about/leadership" element={<Leadership />} />
                      <Route path="contact" element={<Navigate to="about" replace />} />
                      <Route path="news" element={<News />} />
                      <Route path="news/:slug" element={<NewsDetail />} />
                      <Route path="markets" element={<Markets />} />
                      <Route path="markets/:id" element={<MarketDetail />} />
                      <Route path="main-trees" element={<MainTrees />} />
                      <Route path="main-trees/:id" element={<MainTreeDetail />} />
                      <Route path="categories/:id" element={<CategoryDetail />} />
                      <Route path="career" element={<Career />} />
                      <Route path="career/:slug" element={<CareerDetail />} />
                      {/* Splat route bắt mọi đường dẫn chưa được đăng ký
                          (vd. /vi/khong-ton-tai, /vi/san-pham/abc/xyz) →
                          hiển thị trang 404 kèm nút quay về trang chủ. */}
                      <Route path="*" element={<NotFound />} />
                    </Route>
                    <Route path="*" element={<LocaleRedirect />} />
                  </Routes>
              </BrowserRouter>
            </TdsDownloadProvider>
            </CompareProvider>
          </WishlistProvider>
      </ToastProvider>
      </ThemeProvider>
    </SiteConfigProvider>
  );
}

export default App;
