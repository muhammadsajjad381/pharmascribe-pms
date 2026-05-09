import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  BarChart3,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  PlusSquare,
  History,
  FileText,
  Activity
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';

const menuGroups = [
  {
    label: 'Operations',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
      { icon: ShoppingCart,    label: 'POS Checkout', path: '/pos' },
    ],
  },
  {
    label: 'Inventory',
    items: [
      { icon: Package,         label: 'Inventory', path: '/inventory' },
      { icon: History,         label: 'Sales History', path: '/sales' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { icon: BarChart3,       label: 'Analytics', path: '/analytics' },
      { icon: FileText,        label: 'Reports', path: '/reports' },
    ],
  },
  {
    label: 'CRM',
    items: [
      { icon: Users,           label: 'Customers', path: '/customers' },
      { icon: Settings,        label: 'Settings', path: '/settings' },
    ],
  },
];

const Sidebar = () => {
  const { sidebarCollapsed, toggleSidebar } = useStore();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen z-50 flex flex-col bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 transition-all duration-200',
        sidebarCollapsed ? 'w-14' : 'w-56'
      )}
    >
      {/* ── Logo ── */}
      <div className={cn(
        'flex items-center gap-2.5 h-14 border-b border-slate-200 dark:border-zinc-800 flex-shrink-0',
        sidebarCollapsed ? 'px-3 justify-center' : 'px-4'
      )}>
        <div className="w-7 h-7 rounded-sm bg-emerald-700 flex items-center justify-center flex-shrink-0">
          <PlusSquare className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        {!sidebarCollapsed && (
          <div className="leading-none">
            <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Pharma<span className="text-emerald-600">Care</span>
            </span>
            <span className="block text-[9px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">
              Pro Enterprise
            </span>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {menuGroups.map((group) => (
          <div key={group.label}>
            {!sidebarCollapsed && (
              <p className="px-2 mb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-zinc-600">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    cn(
                      'nav-item group relative',
                      sidebarCollapsed && 'justify-center px-0',
                      isActive && 'active'
                    )
                  }
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
                  {!sidebarCollapsed && <span>{item.label}</span>}

                  {/* Tooltip for collapsed mode */}
                  {sidebarCollapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-zinc-900 dark:bg-zinc-700 text-white text-xs rounded-sm font-medium opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-[100] shadow-lg border border-zinc-700">
                      {item.label}
                    </div>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div className="flex-shrink-0 border-t border-slate-200 dark:border-zinc-800 p-2 space-y-0.5">
        <button
          onClick={toggleSidebar}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-sm text-xs font-semibold text-slate-500 dark:text-zinc-500 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-700 dark:hover:text-white transition-all',
            sidebarCollapsed && 'justify-center'
          )}
        >
          {sidebarCollapsed
            ? <ChevronRight className="w-4 h-4" />
            : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>
          }
        </button>
        <button className={cn(
          'w-full flex items-center gap-2 px-3 py-2 rounded-sm text-xs font-semibold text-slate-400 dark:text-zinc-500 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 dark:hover:text-red-400 transition-all',
          sidebarCollapsed && 'justify-center'
        )}>
          <LogOut className="w-4 h-4" />
          {!sidebarCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
