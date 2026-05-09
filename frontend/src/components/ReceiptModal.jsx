import React, { useEffect, useRef } from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { UNIT_LABELS, unitPrice } from '../utils/pharmacy';

/**
 * ReceiptModal — thermal 80mm receipt format.
 * Triggered after a successful sale; supports window.print().
 */
export default function ReceiptModal({ sale, onClose }) {
  const ref = useRef(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Click-outside to close
  const handleBackdropClick = (e) => {
    if (ref.current && !ref.current.contains(e.target)) onClose();
  };

  const handlePrint = () => {
    window.print();
  };

  if (!sale) return null;

  return (
    <div
      className="fixed inset-0 z-[9000] bg-black/50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      {/* ── Wrapper: screen view ── */}
      <div ref={ref} className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-md shadow-2xl w-full max-w-sm flex flex-col max-h-[90vh]">

        {/* Screen-only header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-zinc-800 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-800 dark:text-white">Sale Complete</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-sm text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable receipt area */}
        <div className="flex-1 overflow-y-auto p-1" id="receipt-content">
          {/* ─────────── THERMAL RECEIPT ─────────── */}
          <div className="font-mono text-[11px] leading-relaxed text-slate-900 p-4 max-w-[280px] mx-auto">

            {/* Header */}
            <div className="text-center border-b border-dashed border-slate-400 pb-2 mb-2">
              <p className="text-base font-bold tracking-tight">PharmaCare Pro</p>
              <p className="text-[10px]">Main Branch — Islamabad, F-7</p>
              <p className="text-[10px]">Tel: 051-1234567 | NTN: 12345-6</p>
            </div>

            {/* Invoice Meta */}
            <div className="mb-2 space-y-0.5">
              <div className="flex justify-between">
                <span>Invoice#</span>
                <span className="font-bold">{sale.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Date</span>
                <span>{sale.date} {sale.time}</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier</span>
                <span>{sale.cashier}</span>
              </div>
              <div className="flex justify-between">
                <span>Customer</span>
                <span>{sale.customer}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment</span>
                <span>{sale.payment}</span>
              </div>
            </div>

            {/* Items */}
            <div className="border-t border-b border-dashed border-slate-400 py-2 mb-2 space-y-1">
              <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase">
                <span className="flex-1">Item</span>
                <span className="w-8 text-center">Qty</span>
                <span className="w-12 text-right">Rate</span>
                <span className="w-14 text-right">Amt</span>
              </div>
              {sale.items.map((item, i) => (
                <div key={i} className="flex justify-between items-start gap-1">
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-semibold">{item.name}</p>
                    <p className="text-[9px] text-slate-500">{UNIT_LABELS[item.unit] || 'Pack'}</p>
                  </div>
                  <span className="w-8 text-center text-slate-600">{item.qty}</span>
                  <span className="w-12 text-right text-slate-600">{item.rate}</span>
                  <span className="w-14 text-right font-bold">{item.total}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-0.5 mb-2">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>Rs. {sale.subtotal}</span>
              </div>
              {sale.discountAmt > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span>-Rs. {sale.discountAmt}</span>
                </div>
              )}
              {sale.sponsorAmt > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Sponsor/Filer</span>
                  <span>-Rs. {sale.sponsorAmt}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>GST (17%)</span>
                <span>Rs. {sale.gstAmt}</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t border-dashed border-slate-400 pt-1 mt-1">
                <span>TOTAL</span>
                <span>Rs. {sale.total}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center border-t border-dashed border-slate-400 pt-2 text-[10px] text-slate-500 space-y-0.5">
              <p>Thank you for choosing PharmaCare Pro!</p>
              <p>Drugs dispensed as per prescription.</p>
              <p>Exchange within 24hrs with receipt.</p>
              <p className="text-[9px] mt-1">★ ★ ★ ★ ★</p>
            </div>
          </div>
        </div>

        {/* Actions — screen only */}
        <div className="flex gap-2 p-3 border-t border-slate-200 dark:border-zinc-800 print:hidden">
          <button
            onClick={onClose}
            className="flex-1 h-9 rounded-sm border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 h-9 rounded-sm bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5" /> Print Receipt
          </button>
        </div>
      </div>

      {/* Print-specific styles injected inline */}
      <style>{`
        @media print {
          body > * { display: none !important; }
          #receipt-content { display: block !important; }
          #receipt-content * { -webkit-print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
}
