import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import authService from '../services/authService';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  // Helper function to highlight the active tab
  const getTabClass = (path) => {
    return location.pathname === path 
      ? "bg-blue-600 text-white px-4 py-2 rounded-lg font-medium shadow-sm"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 px-4 py-2 rounded-lg font-medium transition-colors";
  };

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo / App Name */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">E</span>
            </div>
            <span className="font-bold text-xl text-slate-800">Tracker</span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex space-x-2">
            <Link to="/dashboard" className={getTabClass('/dashboard')}>
              Dashboard
            </Link>
            <Link to="/expenses" className={getTabClass('/expenses')}>
              Expenses
            </Link>
            <Link to="/profile" className={getTabClass('/profile')}>
              Profile
            </Link>
          </div>

          {/* Logout Button */}
          <div>
            <button 
              onClick={handleLogout}
              className="text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Logout
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
