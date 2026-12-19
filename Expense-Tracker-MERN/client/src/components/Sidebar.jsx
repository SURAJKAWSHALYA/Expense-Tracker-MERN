import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  PieChart, 
  Settings, 
  LogOut,
  Target,
  ArrowDownUp,
  CreditCard,
  User,
  Bell,
  Sparkles,
  RotateCcw,
  ArrowLeftRight,
  Receipt,
  ShieldCheck
} from 'lucide-react';
import clsx from 'clsx';
import BrandLogo from './ui/BrandLogo';
import UserAvatar from './ui/UserAvatar';

export default function Sidebar({ onClose }) {
  const navigate = useNavigate();
  const { user, isDemoSession, canReturnFromDemo, activateDemoMode, exitDemoMode, logout } = useAuth();
  const [demoBusy, setDemoBusy] = useState(false);

  const handleActivateDemo = async () => {
    if (demoBusy) return;
    setDemoBusy(true);
    try {
      await activateDemoMode();
      onClose?.();
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to activate demo mode:', err);
    } finally {
      setDemoBusy(false);
    }
  };

  const handleResetDemo = async () => {
    if (demoBusy) return;
    setDemoBusy(true);
    try {
      await activateDemoMode({ reset: true });
      onClose?.();
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to reset demo data:', err);
    } finally {
      setDemoBusy(false);
    }
  };

  const handleExitDemo = async () => {
    if (demoBusy) return;
    setDemoBusy(true);
    try {
      const res = await exitDemoMode();
      onClose?.();
      if (res?.returnedToAccount) {
        navigate('/dashboard');
      }
    } finally {
      setDemoBusy(false);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: ArrowDownUp },
    { name: 'Income', path: '/income', icon: ArrowDownUp },
    { name: 'Expenses', path: '/expenses', icon: ArrowDownUp },
    { name: 'Categories', path: '/categories', icon: PieChart },
    { name: 'Analytics', path: '/analytics', icon: PieChart },
    { name: 'Budgets', path: '/budgets', icon: CreditCard },
    { name: 'Goals', path: '/goals', icon: Target },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Billing & Plans', path: '/billing', icon: Receipt },
    ...(user?.role === 'admin' ? [{ name: 'Admin Billing', path: '/admin', icon: ShieldCheck }] : []),
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 h-screen flex flex-col justify-between 
      bg-white border-r border-[#E8E5F0] text-[#6B667A]
      dark:bg-none dark:bg-fintech-dark dark:border-white/5 dark:text-fintech-muted
      transition-colors duration-300">
      
      {/* Logo */}
      <div className="px-4 pt-8 pb-4 mt-2 flex items-center justify-center shrink-0">
        <Link
          to="/dashboard"
          onClick={onClose}
          className="inline-flex items-center hover:opacity-90 transition-opacity focus:outline-none"
        >
          <BrandLogo variant="compact" size="lg" surface="auto" showTagline />
        </Link>
      </div>

      {/* Navigation */}
      <div className="px-5 mt-2 flex-1 min-h-0 overflow-y-auto custom-scrollbar">
        <nav className="space-y-1 pb-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) => clsx(
                "group flex items-center gap-4 px-4 py-3.5 rounded-2xl font-medium transition-all duration-200",
                isActive 
                  ? "bg-[#F0EBFF] text-[#6D4AFF] font-semibold shadow-sm shadow-[#6D4AFF]/5 dark:bg-white/5 dark:text-fintech-accent dark:shadow-md" 
                  : "text-[#171326]/85 hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-fintech-muted dark:hover:bg-white/5 dark:hover:text-slate-200"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} className={isActive ? "text-[#6D4AFF] dark:text-fintech-accent" : "text-[#6B667A] group-hover:text-[#6D4AFF] dark:text-current dark:group-hover:text-current dark:opacity-70"} />
                  <span className={isActive ? "font-semibold" : ""}>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Demo Mode Controls + Bottom User Card & Sign Out */}
      <div className="p-5 space-y-2 border-t border-[#E8E5F0] dark:border-white/5 shrink-0">
        {!isDemoSession ? (
          <button
            type="button"
            onClick={handleActivateDemo}
            disabled={demoBusy}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-[#F0EBFF] text-[#6D4AFF] hover:bg-[#6D4AFF] hover:text-white border border-[#6D4AFF]/20 dark:bg-fintech-primary/20 dark:text-fintech-accent dark:border-fintech-primary/30 dark:hover:bg-fintech-accent dark:hover:text-fintech-dark transition-all disabled:opacity-60"
          >
            <Sparkles size={15} />
            {demoBusy ? 'Activating Demo...' : 'Activate Demo Data'}
          </button>
        ) : (
          <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-300/70 dark:border-amber-500/25 p-2.5 space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles size={12} /> Demo Data Active
              </span>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleResetDemo}
                disabled={demoBusy}
                title="Reset demo records to clean LKR state"
                className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold bg-white text-[#171326] border border-amber-300/70 hover:bg-amber-100/70 dark:bg-white/10 dark:text-white dark:border-white/10 dark:hover:bg-white/15 transition-colors disabled:opacity-60"
              >
                <RotateCcw size={12} />
                {demoBusy ? '...' : 'Reset'}
              </button>
              <button
                type="button"
                onClick={handleExitDemo}
                disabled={demoBusy}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold bg-amber-600 text-white hover:bg-amber-700 transition-colors disabled:opacity-60"
              >
                <ArrowLeftRight size={12} />
                {canReturnFromDemo ? 'My Account' : 'Exit'}
              </button>
            </div>
          </div>
        )}

        <Link
          to="/profile"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-[#F5F6FA] hover:bg-[#F8F7FF] border border-[#E8E5F0] shadow-sm dark:shadow-none dark:border-transparent dark:bg-white/[0.03] dark:hover:bg-white/[0.07] transition-colors"
        >
          <UserAvatar user={user} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="text-sm font-semibold text-[#171326] dark:text-white truncate">
                {user?.fullName || user?.name || 'User'}
              </p>
              {(user?.isDemo || user?.accountType === 'demo') && (
                <span className="shrink-0 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider rounded bg-amber-100 text-amber-800 border border-amber-300/70 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
                  DEMO
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted truncate">
              {user?.email || 'Manage account'}
            </p>
          </div>
        </Link>

        <button 
          onClick={logout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl font-medium text-[#6B667A] hover:text-[#DC2626] hover:bg-red-50/80 dark:text-fintech-muted dark:hover:text-white dark:hover:bg-white/10 transition-colors"
        >
          <LogOut size={20} className="opacity-75" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
