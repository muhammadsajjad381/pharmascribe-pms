import React, { useState } from 'react';
import { Search, Download, Eye, Clock } from 'lucide-react';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';

const paymentCls = {
  cash:      'badge-success',
  card:      'badge-info',
  easypaisa: 'badge bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  jazzcash:  'badge bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400',
  Cash:      'badge-success',
  Card:      'badge-info',
  EasyPaisa: 'badge bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  JazzCash:  'badge bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400',
};

export default function Sales() {
  const sales    = useStore(s => s.sales);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const today     = new Date().toISOString().split('T')[0];
  const todayRows = sales.filter(s => s.date === today);
  const totalRev  = sales.reduce((a, s) => a + (s.total || 0), 0);
  const todayRev  = todayRows.reduce((a, s) => a + (s.total || 0), 0);
  const avgTxn    = sales.length ? Math.round(totalRev / sales.length) : 0;

  const rows = sales.filter(s => {
    const matchQ = !search || s.id?.toLowerCase().includes(search.toLowerCase()) || s.customer?.toLowerCase().includes(search.toLowerCase());
    const matchD = !dateFilter || s.date === dateFilter;
    return matchQ && matchD;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Sales History</h1>
        <p className="text-xs text-slate-400 mt-0.5">All transaction records — persisted across sessions</p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label:"Today's Revenue",   value:`Rs. ${todayRev.toLocaleString()}`,  sub:`${todayRows.length} transactions today`, border:'border-l-emerald-600' },
          { label:'Total Revenue',     value:`Rs. ${totalRev.toLocaleString()}`,  sub:`${sales.length} total records`,          border:'border-l-blue-500'    },
          { label:'Avg. Transaction',  value:`Rs. ${avgTxn.toLocaleString()}`,    sub:'Per invoice average',                    border:'border-l-amber-500'   },
        ].map(k => (
          <div key={k.label} className={cn('kpi-card', k.border)}>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{k.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{k.value}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex gap-2.5 flex-wrap items-center">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Invoice or customer…" className="input-base pl-8" />
        </div>
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="input-base w-auto" />
        {dateFilter && (
          <button onClick={() => setDateFilter('')} className="btn-ghost text-xs">Clear Date</button>
        )}
        <button className="btn-ghost text-xs"><Download className="w-3.5 h-3.5" /> Export</button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="table-scroll">
          <table className="w-full">
            <thead>
              <tr>
                {['Invoice #','Customer','Items','Subtotal','Discount','GST','Total','Payment','Cashier','Date & Time',''].map(h => (
                  <th key={h} className="table-header-cell">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan="11" className="table-cell text-center py-8 text-slate-400 italic">
                    No sales records found{search ? ' for your search.' : '.'}
                  </td>
                </tr>
              ) : rows.map(s => (
                <tr key={s.id} className="table-row">
                  <td className="table-cell font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">{s.id}</td>
                  <td className="table-cell font-medium text-slate-800 dark:text-white whitespace-nowrap">{s.customer}</td>
                  <td className="table-cell text-slate-500">{s.items?.length ?? '—'}</td>
                  <td className="table-cell text-slate-500">Rs. {s.subtotal ?? '—'}</td>
                  <td className="table-cell">
                    {(s.discountAmt > 0 || s.sponsorAmt > 0)
                      ? <span className="badge badge-success">-Rs.{(s.discountAmt + s.sponsorAmt).toFixed(0)}</span>
                      : <span className="text-slate-300 dark:text-zinc-700">—</span>
                    }
                  </td>
                  <td className="table-cell text-slate-500">Rs. {s.gstAmt ?? '—'}</td>
                  <td className="table-cell font-bold text-slate-900 dark:text-white whitespace-nowrap">Rs. {s.total?.toLocaleString() ?? '—'}</td>
                  <td className="table-cell">
                    <span className={cn('badge', paymentCls[s.payment] || 'badge-neutral')}>
                      {s.payment ?? '—'}
                    </span>
                  </td>
                  <td className="table-cell text-xs text-slate-500">{s.cashier}</td>
                  <td className="table-cell">
                    <span className="text-xs text-slate-500 whitespace-nowrap">{s.date}</span>
                    <br />
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400"><Clock className="w-2.5 h-2.5" />{s.time}</span>
                  </td>
                  <td className="table-cell">
                    <button className="p-1.5 rounded-sm hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-emerald-700 transition-all">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/30 flex items-center justify-between">
          <span className="text-xs text-slate-400">Showing {rows.length} of {sales.length} records</span>
          <div className="flex gap-1">
            <button className="px-3 h-7 border border-slate-200 dark:border-zinc-700 rounded-sm text-xs font-medium text-slate-500 hover:border-emerald-500 hover:text-emerald-600 bg-white dark:bg-zinc-900 transition-all">Prev</button>
            <button className="px-3 h-7 border border-slate-200 dark:border-zinc-700 rounded-sm text-xs font-medium text-slate-500 hover:border-emerald-500 hover:text-emerald-600 bg-white dark:bg-zinc-900 transition-all">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
