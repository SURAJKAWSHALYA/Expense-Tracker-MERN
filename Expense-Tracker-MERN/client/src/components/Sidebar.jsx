import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  PieChart, 
  Receipt, 
  Settings, 
  LogOut,
  Wallet,
  Target,
  ArrowDownUp,
  CreditCard,
  User
} from 'lucide-react';
import clsx from 'clsx';

export default function Sidebar({ onClose }) {
  const { logout } = useAuth();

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
      
      <div>
        {/* Logo */}
        <div className="p-8 flex items-center gap-3 mt-4 justify-center">
          <div className="p-2.5 bg-gradient-to-br from-fintech-primary to-purple-500 dark:from-fintech-accent dark:to-green-400 rounded-xl text-white dark:text-fintech-dark shadow-lg shadow-fintech-primary/30">
            <Wallet size={28} />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">CoinKeeper</span>
        </div>

        {/* Navigation */}
        <div className="px-6 mt-6 overflow-y-auto custom-scrollbar h-[calc(100vh-250px)]">
          <nav className="space-y-1">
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
      </div>

      {/* Bottom Action */}
      <div className="p-6 mb-4">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-medium text-indigo-200 hover:text-white hover:bg-indigo-800 dark:text-fintech-muted dark:hover:text-white dark:hover:bg-white/10 transition-colors"
        >
          <LogOut size={20} className="opacity-70" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
