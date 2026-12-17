import { Suspense, lazy, useEffect, useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import PersonalisationProvider from './personalisation/PersonalisationProvider';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import Navigation from './components/Navigation';
// import Testimonials from './components/Testimonials';
import Footer from './components/Footer';
import HomePage from './pages/Home';
import { ContentProvider } from './content/ContentProvider';
import { AnnouncementBar, PreviewBanner } from './components/SiteBars';
import Newsletter from './components/Newsletter';
import RecentlyViewed from './components/RecentlyViewed';
import ConsentNotice from './components/ConsentNotice';
import PagePreloader from './components/PagePreloader';
import PhoneVerifyBanner from './components/PhoneVerifyBanner';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Auth = lazy(() => import('./pages/Auth'));
const ProductsPage = lazy(() => import('./pages/Products'));
const CartPage = lazy(() => import('./pages/Cart'));
const CheckoutPage = lazy(() => import('./pages/Checkout'));
const CheckoutSuccess = lazy(() => import('./pages/CheckoutSuccess'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Verifyemail = lazy(() => import('./pages/Verify.email'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const VerifyPhone = lazy(() => import('./pages/VerifyPhone'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DeliveryFee = lazy(() => import('./pages/DeliveryFee'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const AboutPage = lazy(() => import('./pages/About'));
const ContactPage = lazy(() => import('./pages/Contact'));
const FaqPage = lazy(() => import('./pages/Faq'));
const ContentPageView = lazy(() => import('./pages/ContentPage'));
const PreviewPage = lazy(() => import('./pages/Preview'));

function RouteFallback() {
  return <PagePreloader label="Loading the next page" />;
}

function App() {
  const [showInitialLoader, setShowInitialLoader] = useState(true);

  useEffect(() => {
    const minDisplayTimer = window.setTimeout(() => {
      setShowInitialLoader(false);
    }, 1600);

    return () => {
      window.clearTimeout(minDisplayTimer);
    };
  }, []);

  if (showInitialLoader) {
    return <PagePreloader fullscreen label="Setting the mood for your next look" />;
  }

  return (
    <AuthProvider>
      <PersonalisationProvider>
      <WishlistProvider>
        <CartProvider>
          <Router>
            <ContentProvider>
            <div className="min-h-screen bg-white">
              <ToastContainer position="top-right" autoClose={3000} hideProgressBar theme="colored" />
              <PreviewBanner />
              <AnnouncementBar />
              <Navigation />
              <PhoneVerifyBanner />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path='/cart' element={<CartPage />} />
                  <Route path='/wishlist' element={<Wishlist />} />
                  <Route path='/checkout' element={<CheckoutPage />} />
                  <Route path='/checkout/success' element={<CheckoutSuccess />} />
                  <Route path='/verify-email' element={<Verifyemail />} />
                  <Route path='/forgot-password' element={<ForgotPassword />} />
                  <Route path='/verify-phone' element={<VerifyPhone />} />
                  <Route path='/dashboard' element={<Dashboard />} />
                  <Route path='/delivery-fee' element={<DeliveryFee />} />
                  <Route path='/product/:id' element={<ProductDetails />} />
                  <Route path='/products' element={<ProductsPage />} />
                  <Route path='/about' element={<AboutPage />} />
                  <Route path='/faq' element={<FaqPage />} />
                  <Route path='/contact' element={<ContactPage />} />
                  <Route path='/pages/:slug' element={<ContentPageView />} />
                  <Route path='/preview' element={<PreviewPage />} />
                </Routes>
              </Suspense>
              <RecentlyViewed />
              <Newsletter />
              <Footer />
              <ConsentNotice />
            </div>
            </ContentProvider>
          </Router>
        </CartProvider>
      </WishlistProvider>
      </PersonalisationProvider>
    </AuthProvider>
  );
}

export default App;
