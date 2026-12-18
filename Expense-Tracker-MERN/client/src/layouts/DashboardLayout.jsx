import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import RightSidebar from '../components/RightSidebar';
import BrandLogo from '../components/ui/BrandLogo';
import UserAvatar from '../components/ui/UserAvatar';
import { Menu, Search, ChevronDown, Bell, Home, Receipt, PlusCircle, PieChart, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AddTransactionModal from '../components/AddTransactionModal';

export default function DashboardLayout({ children, rightSidebar = true, showFab = true }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { user } = useAuth();

  const mobileNav = [
    { name: 'Home', path: '/dashboard', icon: Home },
    { name: 'Activity', path: '/transactions', icon: Receipt },
    { name: 'Add', action: () => setIsAddModalOpen(true), icon: PlusCircle, isCenter: true },
    { name: 'Analytics', path: '/analytics', icon: PieChart },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-fintech-dark flex overflow-hidden">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <Sidebar onClose={() => setMobileMenuOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 lg:ml-64 ${rightSidebar ? 'xl:mr-80' : ''} h-screen transition-all duration-300 relative`}>
        
        {/* Top Header */}
        <header className="h-20 px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-fintech-muted dark:hover:bg-white/5 shrink-0"
            >
              <Menu size={24} />
            </button>

            <Link
              to="/dashboard"
              className="lg:hidden flex items-center shrink-0 hover:opacity-90 transition-opacity"
            >
              <BrandLogo size="sm" surface="auto" />
            </Link>

            {/* Search Bar */}
            <div className="relative max-w-md w-full hidden sm:block group min-w-0">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-fintech-primary dark:group-focus-within:text-fintech-accent transition-colors">
                <Search size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Search transactions, categories..." 
                className="w-full bg-white dark:bg-white/5 border-none rounded-full py-3 pl-11 pr-4 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-fintech-primary/20 dark:focus:ring-fintech-accent/20 shadow-sm transition-all placeholder:text-fintech-muted/50"
              />
            </div>
          </div>

          {/* Right Header actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button className="p-2.5 rounded-full bg-white dark:bg-white/5 text-slate-500 dark:text-fintech-muted hover:text-fintech-primary dark:hover:text-fintech-accent shadow-sm relative transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-fintech-dark"></span>
            </button>
            <Link
              to="/profile"
              title="View profile"
              className="flex items-center gap-3 bg-white dark:bg-white/5 p-1.5 sm:pl-2 sm:pr-4 rounded-full shadow-sm cursor-pointer border border-transparent hover:border-indigo-200 dark:hover:border-white/15 transition-all"
            >
              <UserAvatar user={user} size="sm" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 hidden sm:block max-w-[120px] truncate">
                {user?.fullName?.split(' ')[0] || user?.name?.split(' ')[0] || 'User'}
              </span>
              <ChevronDown size={16} className="text-slate-400 dark:text-fintech-muted hidden sm:block" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 pb-28 lg:pb-10 relative z-0">
          <div className={`${rightSidebar ? 'max-w-7xl mx-auto' : 'w-full'} h-full`}>
            {children}
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-fintech-card/80 backdrop-blur-lg border-t border-slate-200 dark:border-white/5 pb-safe z-40">
          <div className="flex justify-around items-center h-20 px-4">
            {mobileNav.map((item, idx) => {
              if (item.isCenter) {
                return (
                  <button 
                    key={idx}
                    onClick={item.action}
                    className="flex flex-col items-center justify-center w-14 h-14 bg-fintech-accent rounded-full text-fintech-dark shadow-lg shadow-fintech-accent/30 hover:scale-105 transition-transform transform -translate-y-4"
                  >
                    <item.icon size={28} />
                  </button>
                );
              }
              return (
                <NavLink
                  key={idx}
                  to={item.path}
                  className={({ isActive }) => `flex flex-col items-center gap-1 p-2 ${isActive ? 'text-fintech-primary dark:text-fintech-accent' : 'text-slate-400 dark:text-fintech-muted'} transition-colors`}
                >
                  <item.icon size={22} className={item.path === location.pathname ? 'fill-current opacity-20' : ''} />
                  <span className="text-[10px] font-medium tracking-wide">{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
        
        {/* Desktop FAB */}
        {showFab && (
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className={`hidden lg:flex fixed bottom-8 ${rightSidebar ? 'right-8 xl:right-[350px]' : 'right-8'} w-14 h-14 bg-fintech-accent rounded-full text-fintech-dark shadow-lg shadow-fintech-accent/30 items-center justify-center hover:scale-105 transition-transform z-40`}
          >
            <PlusCircle size={28} />
          </button>
        )}

      </div>

      {/* Right Sidebar */}
      {rightSidebar && (
        <div className="hidden xl:block fixed inset-y-0 right-0 z-30 w-80">
          <RightSidebar />
        </div>
      )}

      {/* Add Transaction Modal */}
      {isAddModalOpen && (
        <AddTransactionModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
      )}
    </div>
  );
}
