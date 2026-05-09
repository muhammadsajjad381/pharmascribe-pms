import React, { useEffect } from 'react';
import { X, Command } from 'lucide-react';

const SHORTCUTS = [
  {
    group: 'POS & Checkout',
    items: [
      { keys: ['F9'],          desc: 'Focus medicine search bar' },
      { keys: ['Alt', 'B'],    desc: 'Focus barcode / SKU scanner input' },
      { keys: ['F12'],         desc: 'Process sale & open receipt modal' },
      { keys: ['Esc'],         desc: 'Close modal / clear active input' },
    ],
  },
  {
    group: 'Navigation',
    items: [
      { keys: ['Ctrl', '1'],   desc: 'Go to Dashboard' },
      { keys: ['Ctrl', '2'],   desc: 'Go to POS Checkout' },
      { keys: ['Ctrl', '3'],   desc: 'Go to Inventory' },
      { keys: ['Ctrl', '4'],   desc: 'Go to Sales History' },
      { keys: ['Ctrl', '5'],   desc: 'Go to Analytics' },
      { keys: ['Ctrl', '6'],   desc: 'Go to Customers' },
    ],
  },
  {
    group: 'Global',
    items: [
      { keys: ['?'],           desc: 'Open this keyboard shortcuts panel' },
      { keys: ['Ctrl', 'K'],   desc: 'Open keyboard shortcuts panel' },
      { keys: ['Ctrl', 'D'],   desc: 'Toggle dark / light mode' },
    ],
  },
];

function KeyBadge({ k }) {
  return (
    <span className="inline-flex items-center justify-center min-w-[1.75rem] h-6 px-1.5 rounded-sm border border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-[11px] font-bold text-slate-700 dark:text-zinc-300 shadow-[0_1px_0_0_rgba(0,0,0,.12)] dark:shadow-[0_1px_0_0_rgba(0,0,0,.4)] leading-none">
      {k}
    </span>
  );
}

export default function ShortcutsModal({ onClose }) {

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[9500] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-md shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-slate-100 dark:bg-zinc-800 rounded-sm">
              <Command className="w-4 h-4 text-slate-600 dark:text-zinc-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">Keyboard Shortcuts</h2>
              <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">PharmaCare Pro Enterprise — Quick Reference</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-sm text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SHORTCUTS.map(group => (
              <div key={group.group}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-zinc-800 pb-1.5 mb-3">
                  {group.group}
                </p>
                <div className="space-y-2">
                  {group.items.map(item => (
                    <div key={item.desc} className="flex items-center justify-between gap-4">
                      <span className="text-xs text-slate-600 dark:text-zinc-400">{item.desc}</span>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {item.keys.map((k, i) => (
                          <React.Fragment key={i}>
                            <KeyBadge k={k} />
                            {i < item.keys.length - 1 && (
                              <span className="text-[10px] text-slate-400">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-800/40">
          <span className="text-[11px] text-slate-400">
            Press <KeyBadge k="?" /> or <KeyBadge k="Ctrl+K" /> to open this panel at any time.
          </span>
          <button
            onClick={onClose}
            className="px-3 h-7 rounded-sm border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:border-emerald-500 hover:text-emerald-700 bg-white dark:bg-zinc-900 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
