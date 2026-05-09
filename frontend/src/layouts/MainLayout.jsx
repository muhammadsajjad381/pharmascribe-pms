import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';

const MainLayout = () => {
  const { sidebarCollapsed } = useStore();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors duration-200">
      <Sidebar />

      <div className={cn(
        'flex flex-col min-h-screen transition-all duration-200',
        sidebarCollapsed ? 'pl-14' : 'pl-56'
      )}>
        <Header />

        <main className="flex-1 p-6">
          <div className="max-w-screen-2xl mx-auto animate-page">
            <Outlet />
          </div>
        </main>

        <footer className="px-6 py-3 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 dark:text-zinc-600">
            &copy; {new Date().getFullYear()} PharmaCare Pro — Enterprise Edition
          </span>
          <span className="text-[11px] text-slate-400 dark:text-zinc-600">
            Islamabad, Pakistan · v1.0.0
          </span>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
