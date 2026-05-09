import React, { useState } from 'react';
import {
  Search, Plus, Phone, MapPin, Calendar, Eye, FileText,
  X, Upload, CheckCircle2, AlertTriangle, ChevronDown, Filter
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';

// ── Rx Upload Modal ───────────────────────────────────────────────────────────
function RxModal({ customer, onClose, onSave }) {
  const [file,     setFile]     = useState(null);
  const [verified, setVerified]  = useState([]);
  const [note,     setNote]     = useState('');
  const [reorder,  setReorder]  = useState('');

  const MOCK_MEDICINES = [
    'Glucophage 500mg', 'Lipitor 20mg', 'Nexium 40mg', 'Amlodipine 5mg',
  ];

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    // Simulate AI-parsed medicine list from prescription
    setVerified(MOCK_MEDICINES.slice(0, 2 + Math.floor(Math.random() * 2)));
    // Default reorder date = 30 days from now
    const d = new Date();
    d.setDate(d.getDate() + 30);
    setReorder(d.toISOString().split('T')[0]);
  };

  const handleSave = () => {
    onSave({
      fileName:   file?.name,
      medicines:  verified,
      reorderDate: reorder,
      note,
      uploadedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[8000] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-md shadow-xl w-full max-w-md flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Upload Prescription (Rx)</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Patient: <span className="font-semibold">{customer.name}</span></p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-sm hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Upload zone */}
          <label className="block">
            <div className={cn(
              'border-2 border-dashed rounded-sm p-6 text-center cursor-pointer transition-all',
              file
                ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/10'
                : 'border-slate-200 dark:border-zinc-700 hover:border-emerald-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
            )}>
              {file ? (
                <>
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{file.name}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{(file.size / 1024).toFixed(1)} KB — Click to change</p>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-slate-300 dark:text-zinc-600 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">Drag & drop or click to upload</p>
                  <p className="text-[10px] text-slate-400 mt-1">PDF, JPG, PNG up to 5MB</p>
                </>
              )}
            </div>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFileChange} />
          </label>

          {/* Parsed medicines */}
          {verified.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Auto-Parsed Medicines
                <span className="ml-1 badge badge-success">{verified.length} found</span>
              </p>
              <div className="space-y-1.5">
                {verified.map((med, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="text-xs font-medium text-slate-700 dark:text-zinc-200">{med}</span>
                    <button
                      onClick={() => setVerified(prev => prev.filter((_, idx) => idx !== i))}
                      className="ml-auto text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reorder date */}
          {file && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Auto-Reorder Reminder Date
              </label>
              <input
                type="date"
                value={reorder}
                onChange={e => setReorder(e.target.value)}
                className="input-base"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                A reorder alert will be shown 3 days before this date.
              </p>
            </div>
          )}

          {/* Note */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Notes (optional)</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              placeholder="e.g. Doctor: Dr. Ahmed, Clinic: City Hospital"
              className="input-base resize-none py-2"
            />
          </div>
        </div>

        <div className="flex gap-2 px-5 py-3.5 border-t border-slate-200 dark:border-zinc-800">
          <button onClick={onClose}    className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={!file} className={cn('btn-primary flex-1 justify-center', !file && 'opacity-50 cursor-not-allowed')}>
            <FileText className="w-3.5 h-3.5" /> Save Prescription
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Customer Detail Panel ─────────────────────────────────────────────────────
function CustomerDrawer({ customer, onClose, onRxSaved }) {
  return (
    <div className="fixed inset-0 z-[7000] bg-black/40 flex justify-end">
      <div className="w-80 h-full bg-white dark:bg-zinc-900 border-l border-slate-200 dark:border-zinc-800 flex flex-col overflow-y-auto animate-slide-from-right">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Patient Profile</h3>
          <button onClick={onClose} className="p-1.5 rounded-sm hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-all"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-sm bg-emerald-700 flex items-center justify-center text-white font-bold text-lg">
              {customer.name.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-white">{customer.name}</p>
              <p className="text-xs text-slate-400">{customer.id} · {customer.type}</p>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-2 text-xs">
            {[
              ['Phone',       customer.phone],
              ['CNIC',        customer.cnic],
              ['City',        customer.city],
              ['Registered',  customer.registered],
              ['Last Visit',  customer.lastVisit],
              ['Total Spend', `Rs. ${customer.totalSpend.toLocaleString()}`],
            ].map(([l, v]) => (
              <div key={l} className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-2">
                <span className="text-slate-400">{l}</span>
                <span className="font-semibold text-slate-700 dark:text-zinc-200">{v}</span>
              </div>
            ))}
          </div>

          {/* Rx Files */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Prescriptions on File</p>
            {(!customer.rxFiles || customer.rxFiles.length === 0) ? (
              <p className="text-xs text-slate-400 italic">No prescriptions uploaded yet.</p>
            ) : customer.rxFiles.map((rx, i) => (
              <div key={i} className="p-3 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-sm mb-2">
                <p className="text-xs font-semibold text-slate-800 dark:text-white">{rx.fileName}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Uploaded: {new Date(rx.uploadedAt).toLocaleDateString()}</p>
                {rx.reorderDate && (
                  <p className="text-[10px] text-amber-600 mt-0.5 flex items-center gap-1">
                    <AlertTriangle className="w-2.5 h-2.5" /> Reorder by: {rx.reorderDate}
                  </p>
                )}
                {rx.medicines?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {rx.medicines.map((m, mi) => <span key={mi} className="badge badge-neutral text-[9px]">{m}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>

          <button onClick={onRxSaved} className="btn-primary w-full justify-center">
            <Upload className="w-3.5 h-3.5" /> Upload New Rx
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Customers Page ───────────────────────────────────────────────────────
const typeCls = {
  Chronic:    'badge-danger',
  Regular:    'badge-success',
  Occasional: 'badge-neutral',
};

export default function Customers() {
  const customers      = useStore(s => s.customers);
  const updateCustomer = useStore(s => s.updateCustomer);
  const addToast       = useStore(s => s.addToast);

  const [search,     setSearch]     = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [view,       setView]       = useState('table');
  const [selected,   setSelected]   = useState(null);   // for drawer
  const [rxTarget,   setRxTarget]   = useState(null);   // for rx upload modal

  const rows = customers.filter(c => {
    const q = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search) || c.id.toLowerCase().includes(search.toLowerCase());
    const f = typeFilter === 'all' || c.type === typeFilter;
    return q && f;
  });

  const handleRxSave = (customerId, rxData) => {
    const c = customers.find(c => c.id === customerId);
    updateCustomer(customerId, {
      rx:      true,
      rxFiles: [...(c?.rxFiles || []), rxData],
    });
    addToast({ type: 'success', message: `Prescription saved for ${c?.name}. Reorder set for ${rxData.reorderDate}.` });
  };

  const chronic = customers.filter(c => c.type === 'Chronic').length;
  const withRx  = customers.filter(c => c.rx).length;

  return (
    <>
      {selected && (
        <CustomerDrawer
          customer={selected}
          onClose={() => setSelected(null)}
          onRxSaved={() => { setRxTarget(selected); }}
        />
      )}
      {rxTarget && (
        <RxModal
          customer={rxTarget}
          onClose={() => setRxTarget(null)}
          onSave={(data) => handleRxSave(rxTarget.id, data)}
        />
      )}

      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Customer / Patient Portal</h1>
            <p className="text-xs text-slate-400 mt-0.5">Registration, purchase history, and prescription tracking</p>
          </div>
          <button className="btn-primary"><Plus className="w-4 h-4" /> Register Patient</button>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label:'Total Patients',    value: customers.length,  border:'border-l-slate-400'   },
            { label:'Chronic Patients',  value: chronic,           border:'border-l-red-500'     },
            { label:'Rx on File',        value: withRx,            border:'border-l-emerald-600' },
          ].map(s => (
            <div key={s.label} className={cn('kpi-card', s.border)}>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-[11px] text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex gap-2.5 items-center flex-wrap">
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, phone, or ID…" className="input-base pl-8" />
          </div>

          {/* Type filter */}
          <div className="flex border border-slate-200 dark:border-zinc-700 rounded-sm overflow-hidden">
            {[['all','All'],['Chronic','Chronic'],['Regular','Regular'],['Occasional','Occasional']].map(([v,l]) => (
              <button key={v} onClick={() => setTypeFilter(v)}
                className={cn('px-3 h-9 text-xs font-semibold transition-all border-r border-slate-200 dark:border-zinc-700 last:border-r-0',
                  typeFilter === v ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-zinc-900 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800'
                )}
              >{l}</button>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex border border-slate-200 dark:border-zinc-700 rounded-sm overflow-hidden">
            {[['table','Table'],['grid','Cards']].map(([v,l]) => (
              <button key={v} onClick={() => setView(v)}
                className={cn('px-3 h-9 text-xs font-semibold transition-all',
                  view === v ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-zinc-900 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800'
                )}
              >{l}</button>
            ))}
          </div>
        </div>

        {/* Table view */}
        {view === 'table' && (
          <div className="card overflow-hidden">
            <div className="table-scroll">
              <table className="w-full">
                <thead>
                  <tr>
                    {['ID','Patient','Phone','City','Type','Registered','Last Visit','Total Spend','Rx',''].map(h => (
                      <th key={h} className="table-header-cell">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(c => (
                    <tr key={c.id} className="table-row cursor-pointer" onClick={() => setSelected(c)}>
                      <td className="table-cell font-mono text-xs text-emerald-700 dark:text-emerald-400 font-semibold">{c.id}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-sm bg-emerald-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{c.name.charAt(0)}</div>
                          <span className="font-semibold text-slate-800 dark:text-white text-xs whitespace-nowrap">{c.name}</span>
                        </div>
                      </td>
                      <td className="table-cell text-slate-500 text-xs font-mono">{c.phone}</td>
                      <td className="table-cell text-slate-500 text-xs">{c.city}</td>
                      <td className="table-cell"><span className={cn('badge', typeCls[c.type])}>{c.type}</span></td>
                      <td className="table-cell text-xs text-slate-500">{c.registered}</td>
                      <td className="table-cell text-xs text-slate-500">{c.lastVisit}</td>
                      <td className="table-cell font-bold text-slate-800 dark:text-white">Rs. {c.totalSpend.toLocaleString()}</td>
                      <td className="table-cell">
                        {c.rx
                          ? <span className="badge badge-success flex items-center gap-1 w-fit"><FileText className="w-2.5 h-2.5" /> {c.rxFiles?.length || 1} file{(c.rxFiles?.length || 1) > 1 ? 's' : ''}</span>
                          : <button
                              onClick={e => { e.stopPropagation(); setRxTarget(c); }}
                              className="badge badge-neutral hover:badge-success transition-all cursor-pointer flex items-center gap-1 w-fit"
                            ><Upload className="w-2.5 h-2.5" /> Upload Rx</button>
                        }
                      </td>
                      <td className="table-cell">
                        <button
                          onClick={e => { e.stopPropagation(); setSelected(c); }}
                          className="p-1.5 rounded-sm hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-emerald-700 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/30 flex items-center justify-between">
              <span className="text-xs text-slate-400">Showing {rows.length} of {customers.length} patients</span>
              <div className="flex gap-1">
                <button className="px-3 h-7 border border-slate-200 dark:border-zinc-700 rounded-sm text-xs font-medium text-slate-500 hover:border-emerald-500 hover:text-emerald-600 bg-white dark:bg-zinc-900 transition-all">Prev</button>
                <button className="px-3 h-7 border border-slate-200 dark:border-zinc-700 rounded-sm text-xs font-medium text-slate-500 hover:border-emerald-500 hover:text-emerald-600 bg-white dark:bg-zinc-900 transition-all">Next</button>
              </div>
            </div>
          </div>
        )}

        {/* Card grid view */}
        {view === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rows.map(c => (
              <div key={c.id} onClick={() => setSelected(c)} className="card p-4 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all cursor-pointer group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-sm bg-emerald-700 flex items-center justify-center text-white font-bold text-base flex-shrink-0">{c.name.charAt(0)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-800 dark:text-white truncate">{c.name}</span>
                      {c.rx && <FileText className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />}
                    </div>
                    <span className={cn('badge mt-0.5', typeCls[c.type])}>{c.type}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{c.id}</span>
                </div>
                <div className="space-y-1 text-xs text-slate-500">
                  <div className="flex items-center gap-2"><Phone className="w-3 h-3" />{c.phone}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-3 h-3" />{c.city}</div>
                  <div className="flex items-center gap-2"><Calendar className="w-3 h-3" />Last: {c.lastVisit}</div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Rs. {c.totalSpend.toLocaleString()}</p>
                  <button
                    onClick={e => { e.stopPropagation(); setRxTarget(c); }}
                    className="btn-ghost text-xs h-7 px-2.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Upload className="w-3 h-3" /> Rx
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
