import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  PieChart, 
  Receipt, 
  Settings, 
  LogOut,
  Wallet
} from 'lucide-react';
import clsx from 'clsx';

export default function Sidebar() {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Expenses', path: '/expenses', icon: Receipt },
    { name: 'Analytics', path: '/analytics', icon: PieChart },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 h-screen fixed top-0 left-0 flex flex-col justify-between 
      bg-indigo-950 text-indigo-100 
      dark:bg-[#020617] dark:border-r dark:border-white/10 dark:text-slate-300
      transition-colors duration-300 z-50">
      
      <div>
        {/* Logo */}
        <div className="p-6 flex items-center gap-3">
          <div className="p-2 bg-indigo-500 rounded-lg dark:bg-yellow-400/20 text-white dark:text-yellow-400">
            <Wallet size={24} />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">CoinKeeper</span>
        </div>

        {/* Navigation */}
        <div className="px-4 mt-4">
          <p className="text-xs uppercase tracking-wider font-semibold text-indigo-400/60 dark:text-slate-500 mb-4 px-2">Navigation</p>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200",
                  isActive 
                    ? "bg-indigo-900 text-white dark:bg-yellow-400/10 dark:text-yellow-400" 
                    : "hover:bg-indigo-900/50 hover:text-white dark:hover:bg-white/5 dark:hover:text-slate-100"
                )}
              >
                {({ isActive }) => (
                  <>
                    <item.icon size={20} className={isActive ? "text-indigo-400 dark:text-yellow-400" : "opacity-70"} />
                    {item.name}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* User Account / Bottom */}
      <div className="p-4 m-4 rounded-2xl bg-indigo-900/50 dark:bg-white/5 border border-indigo-800/50 dark:border-white/5">
        <p className="text-[10px] uppercase tracking-wider font-semibold text-indigo-400/60 dark:text-slate-500 mb-3">User Account</p>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 dark:from-yellow-400 dark:to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-inner shrink-0">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.fullName || 'User'}</p>
            <p className="text-xs text-indigo-300 dark:text-slate-400 truncate">{user?.email || 'user@example.com'}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium text-indigo-200 hover:text-white hover:bg-indigo-800 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </div>
  );
}
