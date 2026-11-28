import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Menu, 
  User as UserIcon, 
  LogOut, 
  ChevronDown, 
  Shield, 
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Badge } from '../ui/Badge';
import { formatMonthYear } from '../../utils/formatters';

const ROUTE_TITLES = {
  '/': 'Executive Dashboard',
  '/transactions': 'Transactions & Cash Flow',
  '/budgets': 'Monthly Budgets & Limits',
  '/analytics': 'Financial Analytics & Insights',
};

export const Header = ({ onMobileMenuClick }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentTitle = ROUTE_TITLES[location.pathname] || 'Personal Finance';
  const currentDateFormatted = formatMonthYear(new Date().getMonth() + 1, new Date().getFullYear());

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Context */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMobileMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Open mobile navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base font-semibold text-slate-900 tracking-tight leading-tight">
            {currentTitle}
          </h1>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
            <span>SpendWise</span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              {currentDateFormatted}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Environment Status & Profile Menu */}
      <div className="flex items-center gap-3">
        {/* Environment Status Badge */}
        <div className="hidden md:flex items-center">
          <Badge variant="emerald" dot>
            PostgreSQL 18 Active
          </Badge>
        </div>

        {/* User Profile Menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-btn hover:bg-slate-100/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            {/* User Initials Avatar */}
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-700 font-semibold text-xs select-none">
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
            </div>

            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-slate-800 leading-tight">
                {user?.fullName || 'SpendWise User'}
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                {user?.role || 'ROLE_USER'}
              </div>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Profile Dropdown Popup */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-card border border-slate-200 shadow-elevated py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {user?.fullName || 'User'}
                </p>
                <p className="text-xs text-slate-500 font-mono truncate">
                  {user?.email}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <Badge variant="emerald" className="text-[10px] py-0">
                    Active Session
                  </Badge>
                  <span className="text-[10px] text-slate-400">ID #{user?.id}</span>
                </div>
              </div>

              <div className="py-1">
                <div className="px-4 py-2 text-[11px] text-slate-500 flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Session Cookie Protected</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
