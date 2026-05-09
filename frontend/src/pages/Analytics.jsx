import React from 'react';
import { TrendingUp, ShoppingBag, Users, ArrowUpRight, AlertTriangle } from 'lucide-react';
import { cn } from '../utils/cn';

const weeklyData = [
  { day: 'Mon', sales: 38500, profit: 12200 },
  { day: 'Tue', sales: 42000, profit: 14300 },
  { day: 'Wed', sales: 31000, profit:  9800 },
  { day: 'Thu', sales: 55000, profit: 19200 },
  { day: 'Fri', sales: 48000, profit: 16400 },
  { day: 'Sat', sales: 62000, profit: 23100 },
  { day: 'Sun', sales: 45000, profit: 15600 },
];
const maxSales = Math.max(...weeklyData.map(d => d.sales));

const topMeds = [
  { name: 'Panadol Extra',    units: 482, revenue: 21690 },
  { name: 'Brufen 400mg',     units: 310, revenue: 24800 },
  { name: 'Nexium 40mg',      units: 201, revenue: 130650 },
  { name: 'Augmentin 625mg',  units: 185, revenue: 51800 },
  { name: 'Glucophage 500mg', units: 162, revenue: 19440 },
];
const maxRevenue = Math.max(...topMeds.map(d => d.revenue));

const kpis = [
  { label: 'Monthly Revenue', value: 'Rs. 3.21M', change: '+18.4%', icon: TrendingUp,  borderCls: 'border-l-emerald-600' },
  { label: 'Monthly Profit',  value: 'Rs. 1.10M', change: '+11.2%', icon: TrendingUp,  borderCls: 'border-l-green-500'   },
  { label: 'Items Sold',      value: '4,820',      change: '+6.3%',  icon: ShoppingBag, borderCls: 'border-l-blue-500'    },
  { label: 'Active Patients', value: '842',         change: '+3.1%',  icon: Users,       borderCls: 'border-l-purple-500'  },
];

const lowStockAlerts = [
  { name: 'Glucophage 500mg', stock: 5,  reorder: 50, supplier: 'PharmaTech'    },
  { name: 'Nexium 40mg',      stock: 18, reorder: 40, supplier: 'Global Pharma' },
  { name: 'Augmentin 625mg',  stock: 30, reorder: 60, supplier: 'Mediline Dist.'},
];

export default function Analytics() {
  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Analytics & Reports</h1>
        <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">Business performance overview · May 2026</p>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <div key={k.label} className={cn('kpi-card', k.borderCls)}>
            <div className="flex items-start justify-between">
              <div className="p-2 bg-slate-100 dark:bg-zinc-800 rounded-sm">
                <k.icon className="w-4 h-4 text-slate-600 dark:text-zinc-400" strokeWidth={1.75} />
              </div>
              <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5">
                <ArrowUpRight className="w-3 h-3" />{k.change}
              </span>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white mt-3">{k.value}</p>
            <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Weekly Bar Chart */}
        <div className="lg:col-span-3 card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">Weekly Performance</h2>
              <p className="text-xs text-slate-400 mt-0.5">Revenue vs Profit · May 3 – 9</p>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-none inline-block"></span> Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-amber-400 rounded-none inline-block"></span> Profit
              </span>
            </div>
          </div>

          <div className="flex items-end gap-4 h-44">
            {weeklyData.map((d, i) => (
              <div key={i} className="flex-1 flex items-end gap-1 group">
                {/* Revenue bar */}
                <div className="flex-1 relative cursor-pointer" style={{ height: `${(d.sales / maxSales) * 100}%` }}>
                  <div className="absolute inset-0 bg-emerald-100 dark:bg-emerald-900/20 rounded-t-sm group-hover:bg-emerald-200 dark:group-hover:bg-emerald-800/30 transition-all"></div>
                  <div className="absolute bottom-0 inset-x-0 h-[35%] bg-emerald-600 rounded-t-sm"></div>
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-zinc-900 text-white text-[9px] font-bold px-1.5 py-1 rounded-sm whitespace-nowrap z-10 shadow-lg">
                    Rs.{(d.sales/1000).toFixed(0)}K
                  </div>
                </div>
                {/* Profit bar */}
                <div className="flex-1 relative cursor-pointer" style={{ height: `${(d.profit / maxSales) * 100}%` }}>
                  <div className="absolute inset-0 bg-amber-100 dark:bg-amber-900/20 rounded-t-sm group-hover:bg-amber-200 dark:group-hover:bg-amber-800/30 transition-all"></div>
                  <div className="absolute bottom-0 inset-x-0 h-[35%] bg-amber-400 rounded-t-sm"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {weeklyData.map(d => (
              <span key={d.day} className="flex-1 text-center text-[10px] font-semibold text-slate-400">{d.day}</span>
            ))}
          </div>

          {/* Summary footer */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-3 gap-3">
            {[
              { label: 'Total Revenue', value: `Rs. ${(weeklyData.reduce((a, d) => a + d.sales, 0) / 1000).toFixed(0)}K` },
              { label: 'Total Profit',  value: `Rs. ${(weeklyData.reduce((a, d) => a + d.profit, 0) / 1000).toFixed(0)}K` },
              { label: 'Profit Margin', value: `${((weeklyData.reduce((a,d)=>a+d.profit,0)/weeklyData.reduce((a,d)=>a+d.sales,0))*100).toFixed(1)}%` },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-sm font-bold text-slate-800 dark:text-white">{s.value}</p>
                <p className="text-[10px] text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Medicines */}
        <div className="lg:col-span-2 card p-5">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Top by Revenue</h2>
          <div className="space-y-4">
            {topMeds.map((med, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 w-4 text-right">#{i+1}</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">{med.name}</span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    Rs. {(med.revenue/1000).toFixed(1)}K
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-none overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all"
                    style={{ width: `${(med.revenue / maxRevenue) * 100}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">{med.units} units sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Low Stock Alerts ── */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 bg-amber-50 dark:bg-amber-900/10">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">Low Stock Reorder Alerts</h2>
          <span className="badge badge-warning ml-auto">Action Required</span>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              {['Medicine', 'Supplier', 'Current Stock', 'Suggested Reorder', 'Action'].map(h => (
                <th key={h} className="table-header-cell">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lowStockAlerts.map((item, i) => (
              <tr key={i} className="table-row">
                <td className="table-cell font-semibold text-slate-800 dark:text-white">{item.name}</td>
                <td className="table-cell text-slate-500">{item.supplier}</td>
                <td className="table-cell">
                  <span className="font-bold text-red-600">{item.stock} units</span>
                </td>
                <td className="table-cell text-slate-500">{item.reorder} units</td>
                <td className="table-cell">
                  <button className="btn-primary text-xs h-7 px-3">Place Order</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
