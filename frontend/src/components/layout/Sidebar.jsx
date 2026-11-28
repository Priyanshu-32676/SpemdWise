import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Wallet, 
  LayoutDashboard, 
  ArrowLeftRight, 
  Target, 
  BarChart3, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils/cn';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
  { name: 'Budgets', path: '/budgets', icon: Target },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
];

export const Sidebar = ({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 select-none">
      {/* Brand Header */}
      <div className={cn(
        'h-16 flex items-center border-b border-slate-100 px-4 transition-all duration-200',
        isCollapsed ? 'justify-center' : 'justify-between'
      )}>
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-md bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-sm">
            <Wallet className="w-5 h-5 text-white stroke-[2.25]" />
          </div>
          {!isCollapsed && (
            <div className="truncate">
              <span className="font-bold text-slate-900 tracking-tight text-base block">
                SpendWise
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-emerald-600 block -mt-0.5">
                Personal Finance
              </span>
            </div>
          )}
        </div>

        {/* Desktop Collapse Toggle */}
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            'hidden lg:flex w-7 h-7 rounded-md items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors',
            isCollapsed && 'hidden'
          )}
          title="Toggle sidebar collapse"
          aria-label="Toggle sidebar collapse"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          aria-label="Close mobile menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto">
        <div className={cn(
          'text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 mb-2',
          isCollapsed && 'hidden'
        )}>
          Menu
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => setIsMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium transition-colors duration-150 group relative',
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 shadow-subtle'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
                  isCollapsed && 'justify-center px-0'
                )
              }
              title={isCollapsed ? item.name : undefined}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'w-4 h-4 shrink-0 transition-colors',
                      isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-600'
                    )}
                  />
                  {!isCollapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                  {isActive && (
                    <span
                      className="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Collapsed Toggle Button when collapsed */}
      {isCollapsed && (
        <div className="hidden lg:flex justify-center py-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            className="w-8 h-8 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* User Footer Profile & Logout */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/60">
        <div className={cn(
          'flex items-center gap-3',
          isCollapsed ? 'justify-center' : 'justify-between'
        )}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            {/* Initials Avatar */}
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-700 font-semibold text-xs shrink-0 select-none">
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            {!isCollapsed && (
              <div className="truncate text-left">
                <div className="text-xs font-semibold text-slate-800 truncate">
                  {user?.fullName || 'SpendWise User'}
                </div>
                <div className="text-[11px] text-slate-500 truncate font-mono">
                  {user?.email || 'user@spendwise.com'}
                </div>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
              title="Sign out of SpendWise"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside
        className={cn(
          'hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 transition-all duration-200 ease-in-out',
          isCollapsed ? 'w-20' : 'w-64'
        )}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer (Slide over with backdrop) */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Content */}
          <div className="relative w-64 max-w-xs h-full bg-white z-50 shadow-elevated flex flex-col animate-in slide-in-from-left duration-200">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
