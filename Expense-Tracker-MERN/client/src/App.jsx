import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from './context/AuthContext';
import BiometricLockGate from './components/mobile/BiometricLockGate';
import { hideNativeSplash, initMobileRuntime } from './native/mobileRuntime';
import { initMobileNotificationListeners } from './native/notifications';
import { isNativePlatform } from './native/platform';

import LandingPage from './pages/LandingPage';
import { AuthShellLayout } from './layouts/AuthLayout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Welcome from './pages/Welcome';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Expenses from './pages/Expenses';
import Transactions from './pages/Transactions';
import Income from './pages/Income';
import Categories from './pages/Categories';
import Budgets from './pages/Budgets';
import Goals from './pages/Goals';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import Billing from './pages/Billing';
import AdminBilling from './pages/AdminBilling';
import PaymentStatus from './pages/payment/PaymentStatus';
import EditExpense from './pages/EditExpense';
import PricingPage from './pages/public/PricingPage';
import FeaturesPage from './pages/public/FeaturesPage';
import FaqPage from './pages/public/FaqPage';
import ContactPage from './pages/public/ContactPage';
import AboutPage from './pages/public/AboutPage';
import HelpCenterPage from './pages/public/HelpCenterPage';
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage';
import TermsPage from './pages/public/TermsPage';
import RefundPolicyPage from './pages/public/RefundPolicyPage';
import PlaceholderPage from './pages/PlaceholderPage';

const AUTH_ROUTES = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify',
]);

function AppRoutes() {
  const location = useLocation();
  const { user } = useAuth();
  const routeKey = AUTH_ROUTES.has(location.pathname)
    ? `auth-shell:${user?._id || 'guest'}`
    : `${location.pathname}:${user?._id || 'guest'}`;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -18 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AuthShellLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify" element={<VerifyEmail />} />
          </Route>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/income" element={<Income />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/edit-expense/:id" element={<EditExpense />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/admin" element={<AdminBilling />} />
          <Route path="/payment/status" element={<PaymentStatus />} />
          <Route path="/payment/success" element={<PaymentStatus />} />
          <Route path="/payment/pending" element={<PaymentStatus />} />
          <Route path="/payment/failed" element={<PaymentStatus />} />
          <Route path="/payment/cancelled" element={<PaymentStatus />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

const ROOT_BACK_ROUTES = new Set(['/', '/login', '/dashboard']);

function MobileRuntimeBridge() {
  const navigate = useNavigate();
  const location = useLocation();
  const pathnameRef = useRef(location.pathname);
  const lastBackPressRef = useRef(0);
  const [exitToast, setExitToast] = useState(false);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    hideNativeSplash();
    initMobileNotificationListeners((target) => {
      if (target) navigate(target);
    });

    const cleanup = initMobileRuntime({
      onNavigate: (target) => {
        if (target) navigate(target);
      },
      onHardwareBack: (canGoBack, exitApp) => {
        const current = pathnameRef.current;
        if (!ROOT_BACK_ROUTES.has(current) && canGoBack) {
          navigate(-1);
          return;
        }
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          exitApp();
        } else {
          lastBackPressRef.current = now;
          setExitToast(true);
          setTimeout(() => setExitToast(false), 1800);
        }
      },
    });

    return cleanup;
  }, [navigate]);

  if (!isNativePlatform() || !exitToast) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[220] rounded-full bg-[#171326]/90 dark:bg-white/90 px-4 py-2 text-xs font-semibold text-white dark:text-[#171326] shadow-xl backdrop-blur-md">
      Press back again to exit CoinKeeper LK
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MobileRuntimeBridge />
      <BiometricLockGate>
        <AppRoutes />
      </BiometricLockGate>
    </BrowserRouter>
  );
}