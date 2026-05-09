import React from 'react';
import {
  TrendingUp, Package, Users, AlertCircle,
  ArrowUpRight, ArrowDownRight, ShoppingCart,
  Clock, Activity, ChevronRight
} from 'lucide-react';
import { cn } from '../utils/cn';

const kpiData = [
  {
    label: 'Today\'s Revenue',
    value: 'Rs. 45,280',
    sub: 'vs Rs. 40,200 yesterday',
    change: '+12.5%',
    up: true,
    icon: TrendingUp,
    color: 'emerald',
  },
  {
    label: 'Active SKUs',
    value: '1,248',
    sub: '18 items low stock',
    change: '-2.4%',
    up: false,
    icon: Package,
    color: 'amber',
  },
  {
    label: 'Customers Today',
    value: '64',
    sub: '842 total registered',
    change: '+3.1%',
    up: true,
    icon: Users,
    color: 'blue',
  },
  {
    label: 'Critical Alerts',
    value: '5',
    sub: '3 expiring, 2 low-stock',
    change: 'Review Now',
    up: false,
    icon: AlertCircle,
    color: 'red',
  },
];

const colorBorder = {
  emerald: 'border-l-emerald-600',
  amber:   'border-l-amber-500',
  blue:    'border-l-blue-500',
  red:     'border-l-red-500',
};

const colorIcon = {
  emerald: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20',
  amber:   'text-amber-500 bg-amber-50 dark:bg-amber-900/20',
  blue:    'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
  red:     'text-red-500 bg-red-50 dark:bg-red-900/20',
};

const recentSales = [
  { id: 'INV-2026-041', customer: 'Ahmad Khan',       items: 4, total: 1850, method: 'Cash',      time: '09:12',  status: 'Paid' },
  { id: 'INV-2026-042', customer: 'Walk-in',           items: 2, total:  640, method: 'Card',      time: '09:45',  status: 'Paid' },
  { id: 'INV-2026-043', customer: 'Sara Malik',        items: 6, total: 2980, method: 'EasyPaisa', time: '10:20',  status: 'Paid' },
  { id: 'INV-2026-044', customer: 'Walk-in',           items: 1, total:  310, method: 'Cash',      time: '10:48',  status: 'Paid' },
  { id: 'INV-2026-045', customer: 'Muhammad Ali',      items: 3, total: 1450, method: 'JazzCash',  time: '11:05',  status: 'Paid' },
];

const weekBar = [62, 48, 71, 55, 83, 42, 77];
const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const maxBar = Math.max(...weekBar);

const methodBadge = {
  Cash:      'badge-success',
  Card:      'badge-info',
  EasyPaisa: 'badge badge-neutral bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  JazzCash:  'badge badge-neutral bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
};

const Dashboard = () => {
  return (
    <div className="space-y-5">

      {/* ── Page Title ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
            Friday, 9 May 2026 · Main Branch, Islamabad F-7
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-xs">
            <Activity className="w-3.5 h-3.5" /> Live View
          </button>
          <button className="btn-primary text-xs">
            <ShoppingCart className="w-3.5 h-3.5" /> New Sale
          </button>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi) => (
          <div key={kpi.label} className={cn('kpi-card', colorBorder[kpi.color])}>
            <div className="flex items-start justify-between gap-3">
              <div className={cn('p-2 rounded-sm', colorIcon[kpi.color])}>
                <kpi.icon className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <span className={cn(
                'inline-flex items-center gap-0.5 text-[11px] font-semibold',
                kpi.up ? 'text-emerald-600' : 'text-red-500'
              )}>
                {kpi.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {kpi.change}
              </span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">{kpi.value}</p>
              <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1.5 font-medium">{kpi.label}</p>
              <p className="text-[11px] text-slate-400 dark:text-zinc-600 mt-0.5">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main Content ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Weekly Revenue Chart */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">Weekly Revenue</h2>
              <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">May 3 – May 9, 2026</p>
            </div>
            <select className="text-xs border border-slate-200 dark:border-zinc-700 rounded-sm bg-white dark:bg-zinc-900 px-2 py-1 text-slate-600 dark:text-zinc-400 focus:outline-none">
              <option>This Week</option>
              <option>Last Week</option>
              <option>This Month</option>
            </select>
          </div>

          <div className="flex items-end gap-3 h-40">
            {weekBar.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
                <div className="relative w-full group cursor-pointer" style={{ height: `${(val / maxBar) * 100}%` }}>
                  <div className="absolute inset-0 bg-emerald-100 dark:bg-emerald-900/20 rounded-t-sm transition-all group-hover:bg-emerald-200 dark:group-hover:bg-emerald-800/30"></div>
                  <div className="absolute inset-x-0 bottom-0 h-[35%] bg-emerald-600 rounded-t-sm"></div>
                  {/* Tooltip */}
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-zinc-900 text-white text-[10px] font-semibold px-2 py-1 rounded-sm whitespace-nowrap shadow-lg z-10">
                    Rs. {val}K
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-600">{dayLabels[i]}</span>
              </div>
            ))}
          </div>

          {/* Chart Footer Summary */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-3 gap-4">
            {[
              { label: 'Total Revenue', value: 'Rs. 438K' },
              { label: 'Avg. / Day', value: 'Rs. 62.6K' },
              { label: 'Best Day', value: 'Friday — Rs. 83K' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-sm font-bold text-slate-800 dark:text-white">{s.value}</p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-600 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats Sidebar */}
        <div className="card p-5 flex flex-col gap-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">Today's Snapshot</h2>
          <div className="space-y-3">
            {[
              { label: 'Transactions',     value: '64',       bar: 64 },
              { label: 'Items Sold',       value: '312',      bar: 78 },
              { label: 'Prescriptions',    value: '18',       bar: 22 },
              { label: 'Returns/Refunds',  value: '3',        bar: 5  },
              { label: 'New Customers',    value: '7',        bar: 15 },
            ].map(s => (
              <div key={s.label}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-zinc-400">{s.label}</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-white">{s.value}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-none overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all"
                    style={{ width: `${s.bar}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-4 border-t border-slate-100 dark:border-zinc-800">
            <p className="text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-3">Cashier on Shift</p>
            <div className="flex items-center gap-3">
              <img
                src="https://ui-avatars.com/api/?name=Admin+User&background=059669&color=fff&size=32"
                className="w-8 h-8 rounded-sm ring-1 ring-slate-200 dark:ring-zinc-700"
                alt="cashier"
              />
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-white">Admin User</p>
                <p className="text-[10px] text-emerald-600">Pharmacy Manager</p>
              </div>
              <div className="ml-auto w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100 dark:ring-emerald-900/30"></div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Recent Transactions ── */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">Recent Transactions</h2>
          <button className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5">
            View All <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="table-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr>
                {['Invoice', 'Customer', 'Items', 'Amount', 'Payment', 'Time', 'Status'].map(h => (
                  <th key={h} className="table-header-cell">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentSales.map((s) => (
                <tr key={s.id} className="table-row">
                  <td className="table-cell font-mono font-semibold text-emerald-700 dark:text-emerald-400 text-xs">{s.id}</td>
                  <td className="table-cell font-medium text-slate-800 dark:text-white">{s.customer}</td>
                  <td className="table-cell text-slate-500">{s.items}</td>
                  <td className="table-cell font-bold text-slate-800 dark:text-white">Rs. {s.total.toLocaleString()}</td>
                  <td className="table-cell">
                    <span className={cn(methodBadge[s.method] || 'badge badge-neutral')}>{s.method}</span>
                  </td>
                  <td className="table-cell text-slate-500">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{s.time}</span>
                  </td>
                  <td className="table-cell">
                    <span className="badge-success">Paid</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
