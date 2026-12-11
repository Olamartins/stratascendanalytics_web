import { AnimatePresence } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Resources from './pages/Resources';
import ResourceDetail from './pages/ResourceDetail';
import Trainings from './pages/Trainings';
import Careers from './pages/Careers';
import TrainingDetail from './pages/TrainingDetail';
import Blog from './pages/Blog';
import PostDetail from './pages/PostDetail';
import Contact from './pages/Contact';
import CmsPage from './pages/CmsPage';
import Checkout from './pages/Checkout';
import CheckoutReturn from './pages/CheckoutReturn';
import Downloads from './pages/Downloads';
import NotFound from './pages/NotFound';
import AdminApp from './pages/admin/AdminApp';

function PublicLayout() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <RoutesLocation />
      </main>
      <Footer />
    </>
  );
}

function RoutesLocation() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/resources/:slug" element={<ResourceDetail />} />
        <Route path="/training" element={<Trainings />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/training/:slug" element={<TrainingDetail />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<PostDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/checkout/return" element={<CheckoutReturn />} />
        <Route path="/downloads" element={<Downloads />} />
        <Route
          path="/terms"
          element={<CmsPage slug="terms" fallbackTitle="Terms of Service" fallbackHtml="<p>Our Terms of Service could not be loaded right now. Please refresh the page or contact us for a copy.</p>" />}
        />
        <Route
          path="/privacy"
          element={<CmsPage slug="privacy" fallbackTitle="Privacy Policy" fallbackHtml="<p>Our Privacy Policy could not be loaded right now. Please refresh the page or contact us for a copy.</p>" />}
        />
        <Route path="/page/:slug" element={<CmsPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="focus-ring sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-contrast"
      >
        Skip to content
      </a>
      {isAdmin ? (
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      ) : (
        <PublicLayout />
      )}
    </div>
  );
}
