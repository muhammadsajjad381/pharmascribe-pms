import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, AlertTriangle, PackageX, Warehouse, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';
import { marginPct, expiryLevel, EXPIRY_BADGE, EXPIRY_ROW_BG } from '../utils/pharmacy';

// ── Add Stock Modal ───────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: '', formula: '', brand: '', category: '', batch: '',
  expiry: '', rack: '', supplier: '', costPrice: '', salePrice: '', stock: '',
};

function AddStockModal({ onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const margin = form.costPrice && form.salePrice
    ? marginPct(+form.costPrice, +form.salePrice)
    : null;

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const req = ['name', 'formula', 'brand', 'category', 'batch', 'expiry', 'supplier', 'costPrice', 'salePrice', 'stock'];
    const errs = {};
    req.forEach(k => { if (!form[k]) errs[k] = 'Required'; });
    if (form.salePrice && form.costPrice && +form.salePrice <= +form.costPrice)
      errs.salePrice = 'Sale price must be greater than cost';
    if (form.expiry && new Date(`${form.expiry}-01`) < new Date())
      errs.expiry = 'Expiry date must be in the future';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      costPrice:  +form.costPrice,
      salePrice:  +form.salePrice,
      stock:      +form.stock,
    });
    onClose();
  };

  const Field = ({ label, name, type = 'text', placeholder }) => (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{label}</label>
      <input
        type={type}
        value={form[name]}
        onChange={e => set(name, e.target.value)}
        placeholder={placeholder}
        className={cn('input-base', errors[name] && 'border-red-400 focus:ring-red-400 focus:border-red-400')}
      />
      {errors[name] && <p className="text-[10px] text-red-500 mt-0.5">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[8000] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-md shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Add New Stock / Batch</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Register a new product or incoming batch</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-sm hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-600 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Product Identity */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-zinc-800 pb-1 mb-3">Product Information</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Brand Name *"      name="name"     placeholder="e.g. Panadol Extra" />
              <Field label="Category *"        name="category" placeholder="e.g. Analgesic" />
              <div className="col-span-2">
                <Field label="Generic Formula *"  name="formula"  placeholder="e.g. Paracetamol 500mg + Caffeine" />
              </div>
              <Field label="Brand / Manufacturer *" name="brand" placeholder="e.g. GSK" />
              <Field label="Rack Location"          name="rack"  placeholder="e.g. A-12" />
            </div>
          </div>

          {/* Batch Details */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-zinc-800 pb-1 mb-3">Batch & Supplier</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Batch Number *" name="batch"   placeholder="e.g. B-2092" />
              <Field label="Expiry (YYYY-MM) *" name="expiry" type="month" />
              <div className="col-span-2">
                <Field label="Supplier *" name="supplier" placeholder="e.g. Mediline Distributors" />
              </div>
              <Field label="Quantity (packs) *" name="stock" type="number" placeholder="e.g. 50" />
            </div>
          </div>

          {/* Pricing */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-zinc-800 pb-1 mb-3">Pricing</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cost Price (Rs.) *"   name="costPrice"  type="number" placeholder="e.g. 38" />
              <Field label="Retail Price (Rs.) *" name="salePrice"  type="number" placeholder="e.g. 45" />
            </div>

            {/* Live Margin Display */}
            {margin !== null && (
              <div className={cn('mt-3 p-3 rounded-sm border flex items-center justify-between', {
                'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-800': margin >= 20,
                'bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800':   margin >= 10 && margin < 20,
                'bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-800':            margin < 10,
              })}>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Gross Margin</p>
                  <p className={cn('text-2xl font-bold mt-0.5', {
                    'text-emerald-700': margin >= 20,
                    'text-amber-700':   margin >= 10 && margin < 20,
                    'text-red-600':     margin < 10,
                  })}>
                    {margin}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400">Profit per pack</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-zinc-200">
                    Rs. {form.salePrice && form.costPrice ? (+form.salePrice - +form.costPrice).toFixed(2) : '—'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="flex gap-2 px-5 py-3.5 border-t border-slate-200 dark:border-zinc-800">
          <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button type="submit" form="" onClick={handleSubmit} className="btn-primary flex-1 justify-center">
            <Plus className="w-4 h-4" /> Add to Inventory
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Inventory Page ───────────────────────────────────────────────────────
export default function Inventory() {
  const inventory        = useStore(s => s.inventory);
  const addInventoryItem = useStore(s => s.addInventoryItem);
  const addToast         = useStore(s => s.addToast);
  const [query,     setQuery]    = useState('');
  const [filter,    setFilter]   = useState('all');
  const [showModal, setShowModal] = useState(false);

  const handleAddItem = (item) => {
    addInventoryItem(item);
    addToast({ type: 'success', message: `${item.name} (Batch ${item.batch}) added to inventory.` });
  };

  const rows = inventory.filter(m => {
    const matchQ = !query || m.name.toLowerCase().includes(query.toLowerCase()) || m.formula.toLowerCase().includes(query.toLowerCase());
    const level  = expiryLevel(m.expiry);
    const matchF = filter === 'all'
      || (filter === 'low'      && m.stock <= 30)
      || (filter === 'expiring' && level !== 'ok');
    return matchQ && matchF;
  });

  const lowCount      = inventory.filter(m => m.stock <= 10).length;
  const expiringCount = inventory.filter(m => expiryLevel(m.expiry) !== 'ok').length;

  return (
    <>
      {showModal && <AddStockModal onClose={() => setShowModal(false)} onSubmit={handleAddItem} />}

      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Inventory</h1>
            <p className="text-xs text-slate-400 mt-0.5">Batch tracking, expiry monitoring, and rack locations</p>
          </div>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4" /> Add Stock / Batch
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Warehouse,     label: 'Total SKUs',     value: inventory.length, border: 'border-l-slate-400',  ic: 'text-slate-500 bg-slate-100 dark:bg-zinc-800' },
            { icon: PackageX,      label: 'Critical Stock', value: lowCount,         border: 'border-l-red-500',    ic: 'text-red-500 bg-red-50 dark:bg-red-900/20', onClick: () => setFilter('low') },
            { icon: AlertTriangle, label: 'Expiring Soon',  value: expiringCount,    border: 'border-l-amber-500',  ic: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20', onClick: () => setFilter('expiring') },
          ].map(s => (
            <div key={s.label} onClick={s.onClick} className={cn('kpi-card flex items-center gap-4', s.border, s.onClick && 'cursor-pointer hover:shadow-sm')}>
              <div className={cn('p-2.5 rounded-sm', s.ic)}><s.icon className="w-4 h-4" /></div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
                <p className="text-[11px] text-slate-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2.5 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Name or formula…" className="input-base pl-8" />
          </div>
          <div className="flex gap-1.5">
            {[['all','All'],['low','Low Stock'],['expiring','Expiring']].map(([v,l]) => (
              <button key={v} onClick={() => setFilter(v)}
                className={cn('px-3 h-9 rounded-sm text-xs font-semibold border transition-all',
                  filter === v ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:border-emerald-500'
                )}
              >{l}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="table-scroll">
            <table className="w-full">
              <thead>
                <tr>
                  {['Medicine','Formula','Brand','Batch','Expiry','Stock','Rack','Sale Price','Margin',''].map(h => (
                    <th key={h} className="table-header-cell">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(item => {
                  const level  = expiryLevel(item.expiry);
                  const rowBg  = EXPIRY_ROW_BG[level];
                  const margin = marginPct(item.costPrice, item.salePrice);
                  return (
                    <tr key={item.id} className={cn('table-row', rowBg)}>
                      <td className="table-cell font-semibold text-slate-800 dark:text-white whitespace-nowrap">
                        {item.name}
                        {item.stock <= 10 && <span className="ml-1.5 badge badge-danger">Low</span>}
                      </td>
                      <td className="table-cell text-slate-500 max-w-[180px]">
                        <span className="block truncate" title={item.formula}>{item.formula}</span>
                      </td>
                      <td className="table-cell text-slate-500 whitespace-nowrap">{item.brand}</td>
                      <td className="table-cell font-mono text-xs text-slate-500">{item.batch}</td>
                      <td className="table-cell">
                        <span className={cn(EXPIRY_BADGE[level])}>{item.expiry}</span>
                      </td>
                      <td className="table-cell">
                        <span className={cn('font-bold', {
                          'text-red-600':     item.stock <= 10,
                          'text-amber-600':   item.stock <= 30 && item.stock > 10,
                          'text-emerald-600': item.stock > 30,
                        })}>{item.stock}</span>
                      </td>
                      <td className="table-cell font-mono text-xs text-slate-500">{item.rack}</td>
                      <td className="table-cell font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        Rs. {item.salePrice}
                      </td>
                      <td className="table-cell">
                        <span className={cn('badge', {
                          'badge-success': margin >= 20,
                          'badge-warning': margin >= 10 && margin < 20,
                          'badge-danger':  margin < 10,
                        })}>{margin}%</span>
                      </td>
                      <td className="table-cell">
                        <div className="flex gap-1">
                          <button className="p-1.5 rounded-sm hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-emerald-600 transition-all">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button className="p-1.5 rounded-sm hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition-all">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/30 flex items-center justify-between">
            <span className="text-xs text-slate-400">Showing {rows.length} of {inventory.length} items</span>
            <div className="flex gap-1">
              <button className="px-3 h-7 border border-slate-200 dark:border-zinc-700 rounded-sm text-xs font-medium text-slate-500 hover:border-emerald-500 hover:text-emerald-600 bg-white dark:bg-zinc-900 transition-all">Prev</button>
              <button className="px-3 h-7 border border-slate-200 dark:border-zinc-700 rounded-sm text-xs font-medium text-slate-500 hover:border-emerald-500 hover:text-emerald-600 bg-white dark:bg-zinc-900 transition-all">Next</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
