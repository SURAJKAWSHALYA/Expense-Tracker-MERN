import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  PieChart, 
  Settings, 
  LogOut,
  Target,
  ArrowDownUp,
  CreditCard,
  User
} from 'lucide-react';
import clsx from 'clsx';
import BrandLogo from './ui/BrandLogo';
import UserAvatar from './ui/UserAvatar';

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: ArrowDownUp },
    { name: 'Income', path: '/income', icon: ArrowDownUp },
    { name: 'Expenses', path: '/expenses', icon: ArrowDownUp },
    { name: 'Categories', path: '/categories', icon: PieChart },
    { name: 'Analytics', path: '/analytics', icon: PieChart },
    { name: 'Budgets', path: '/budgets', icon: CreditCard },
    { name: 'Goals', path: '/goals', icon: Target },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 h-screen flex flex-col justify-between 
      bg-indigo-900 text-indigo-100 
      dark:bg-fintech-dark dark:border-r dark:border-white/5 dark:text-fintech-muted
      transition-colors duration-300">
      
      {/* Logo */}
      <div className="px-4 pt-8 pb-4 mt-2 flex items-center justify-center shrink-0">
        <Link
          to="/dashboard"
          onClick={onClose}
          className="inline-flex items-center hover:opacity-90 transition-opacity focus:outline-none"
        >
          <BrandLogo variant="compact" size="lg" surface="dark" showTagline />
        </Link>
      </div>

      {/* Navigation */}
      <div className="px-6 mt-2 flex-1 min-h-0 overflow-y-auto custom-scrollbar">
        <nav className="space-y-1 pb-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) => clsx(
                "flex items-center gap-4 px-4 py-3.5 rounded-2xl font-medium transition-all duration-200",
                isActive 
                  ? "bg-indigo-800 text-white shadow-md dark:bg-white/5 dark:text-fintech-accent" 
                  : "hover:bg-indigo-800/50 hover:text-white dark:hover:bg-white/5 dark:hover:text-slate-200"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} className={isActive ? "text-indigo-300 dark:text-fintech-accent" : "opacity-70"} />
                  <span className={isActive ? "font-semibold" : ""}>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom User Card & Sign Out */}
      <div className="p-5 space-y-2 border-t border-indigo-800/60 dark:border-white/5 shrink-0">
        <Link
          to="/profile"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-indigo-800/40 hover:bg-indigo-800/70 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] transition-colors"
        >
          <UserAvatar user={user} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">
              {user?.fullName || user?.name || 'User'}
            </p>
            <p className="text-[11px] text-indigo-200/80 dark:text-fintech-muted truncate">
              {user?.email || 'Manage account'}
            </p>
          </div>
        </Link>

        <button 
          onClick={logout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl font-medium text-indigo-200 hover:text-white hover:bg-indigo-800 dark:text-fintech-muted dark:hover:text-white dark:hover:bg-white/10 transition-colors"
        >
          <LogOut size={20} className="opacity-70" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
