import React, { useRef, useEffect, useState } from 'react';
import {
  Search, Bell, Moon, Sun, ChevronDown,
  AlertTriangle, Package, LogOut, Settings, User,
  Activity
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';

const notifications = [
  { icon: AlertTriangle, color: 'text-amber-500', text: 'Glucophage 500mg — stock critically low (5 units)', time: '2 min ago' },
  { icon: Package,       color: 'text-red-500',   text: 'Brufen 400mg batch BT-2024-022 expiring in 6 months', time: '14 min ago' },
  { icon: Activity,      color: 'text-emerald-500',text: 'Daily sales target 85% reached', time: '1 hr ago' },
];

const Header = () => {
  const { darkMode, toggleDarkMode, user } = useStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-14 flex items-center justify-between px-5 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800">

      {/* ── Search ── */}
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
          <input
            type="text"
            className="input-base pl-8 text-[13px]"
            placeholder="Search medicine, formula, customer… (Alt+S)"
          />
        </div>
      </div>

      {/* ── Right Controls ── */}
      <div className="flex items-center gap-1 ml-4">

        {/* Branch Tag */}
        <div className="hidden lg:flex flex-col items-end leading-none mr-3 pr-3 border-r border-slate-200 dark:border-zinc-800">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-600">Branch</span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Islamabad — F-7</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-sm text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-emerald-600 transition-all"
          title="Toggle theme"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setNotifOpen(v => !v); setProfileOpen(false); }}
            className="relative p-2 rounded-sm text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full ring-1 ring-white dark:ring-zinc-900"></span>
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-1 w-80 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-md shadow-lg z-50">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-zinc-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</span>
                <span className="badge badge-danger">{notifications.length} new</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {notifications.map((n, i) => (
                  <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                    <n.icon className={cn('w-4 h-4 mt-0.5 flex-shrink-0', n.color)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-700 dark:text-zinc-300 leading-snug">{n.text}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-slate-100 dark:border-zinc-800">
                <button className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">View all alerts →</button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative ml-1" ref={profileRef}>
          <button
            onClick={() => { setProfileOpen(v => !v); setNotifOpen(false); }}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-sm hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all border border-transparent hover:border-slate-200 dark:hover:border-zinc-700"
          >
            <img
              src={user.avatar}
              alt="avatar"
              className="w-7 h-7 rounded-sm object-cover ring-1 ring-slate-200 dark:ring-zinc-700"
            />
            <div className="hidden md:flex flex-col items-start leading-none">
              <span className="text-xs font-semibold text-slate-800 dark:text-white">{user.name}</span>
              <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-tight">{user.role}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-md shadow-lg z-50">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-zinc-800">
                <p className="text-xs font-bold text-slate-800 dark:text-white">{user.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{user.role}</p>
              </div>
              <div className="p-1">
                {[
                  { icon: User,     label: 'My Profile' },
                  { icon: Settings, label: 'Settings' },
                ].map(({ icon: Icon, label }) => (
                  <button key={label} className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white rounded-sm transition-all">
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
                <hr className="my-1 border-slate-100 dark:border-zinc-800" />
                <button className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-sm transition-all">
                  <LogOut className="w-3.5 h-3.5" />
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
