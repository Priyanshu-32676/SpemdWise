import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { cn } from '../../utils/cn';

export const MainLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Sidebar Navigation */}
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-200 ease-in-out',
          isCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        )}
      >
        {/* Sticky Header */}
        <Header onMobileMenuClick={() => setIsMobileOpen(true)} />

        {/* Dynamic Page Outlet */}
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

        {/* Subtle Footer */}
        <footer className="border-t border-slate-200/70 bg-white/50 py-4 px-4 sm:px-6 lg:px-8 text-center sm:text-left">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <div>
              <span className="font-semibold text-slate-700">SpendWise</span> &mdash; Smart Expense & Budget Tracker
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-emerald-700 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                PostgreSQL 18 Connected
              </span>
              <span>&bull;</span>
              <span>Java 21 &bull; Spring Boot 3.5.6</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
