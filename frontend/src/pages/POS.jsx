import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Search, Plus, Minus, Trash2, Barcode, ShoppingCart,
  CreditCard, Banknote, Smartphone, Printer,
  X, User, Info, AlertTriangle, CheckCircle2,
  Zap, Package, ChevronDown, Tag
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';
import {
  unitPrice, computeBill, UNIT_LABELS, UNIT_RATIOS,
  generateInvoiceId, expiryLevel,
} from '../utils/pharmacy';
import { playBeep, playErrorBeep } from '../utils/beep';
import ReceiptModal from '../components/ReceiptModal';

// ── Constants ─────────────────────────────────────────────────────────────────
const PAYMENT_METHODS = [
  { id: 'cash',      label: 'Cash',      icon: Banknote   },
  { id: 'card',      label: 'Card',      icon: CreditCard  },
  { id: 'easypaisa', label: 'EasyPaisa', icon: Smartphone  },
  { id: 'jazzcash',  label: 'JazzCash',  icon: Smartphone  },
];

/**
 * Global barcode listener — accumulates typed characters into a buffer.
 * When Enter is pressed (or buffer fills to 8+ chars), fires the callback.
 * Works even when the user is focused elsewhere on the page.
 */
function useGlobalBarcodeListener(inventory, onScan) {
  const bufferRef = useRef('');
  const timerRef  = useRef(null);

  useEffect(() => {
    const flush = () => {
      const code = bufferRef.current.trim();
      bufferRef.current = '';
      if (code.length >= 2) onScan(code);
    };

    const handler = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      // Don't intercept if user is typing in an actual input (except barcode field)
      const isBarcodeField = e.target?.dataset?.barcode === 'true';
      if (['textarea', 'select'].includes(tag)) return;
      if (tag === 'input' && !isBarcodeField) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        flush();
        return;
      }
      // Only accumulate printable characters
      if (e.key.length === 1) {
        bufferRef.current += e.key;
        clearTimeout(timerRef.current);
        // Auto-flush after 300ms of inactivity (handles rapid scanner input)
        timerRef.current = setTimeout(flush, 300);
      }
    };

    window.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('keydown', handler);
      clearTimeout(timerRef.current);
    };
  }, [onScan]);
}

// ── Expiry colour ─────────────────────────────────────────────────────────────
const EXPIRY_COLOUR = {
  expired:  'text-red-600',
  critical: 'text-red-600',
  warning:  'text-amber-600',
  ok:       'text-emerald-600',
};

// ── Search mode toggle ────────────────────────────────────────────────────────
const SEARCH_MODES = [
  { id: 'all',     label: 'All'     },
  { id: 'brand',   label: 'Brand'   },
  { id: 'formula', label: 'Generic' },
];

// ─────────────────────────────────────────────────────────────────────────────
export default function POS() {
  const inventory      = useStore(s => s.inventory);
  const cart           = useStore(s => s.cart);
  const addToCart      = useStore(s => s.addToCart);
  const removeFromCart = useStore(s => s.removeFromCart);
  const updateCartItem = useStore(s => s.updateCartItem);
  const clearCart      = useStore(s => s.clearCart);
  const addSale        = useStore(s => s.addSale);
  const addToast       = useStore(s => s.addToast);

  const [query,       setQuery]       = useState('');
  const [searchMode,  setSearchMode]  = useState('all');   // 'all' | 'brand' | 'formula'
  const [discount,    setDiscount]    = useState(0);
  const [sponsorDisc, setSponsorDisc] = useState(0);
  const [payment,     setPayment]     = useState('cash');
  const [customer,    setCustomer]    = useState('Walk-in Customer');
  const [receipt,     setReceipt]     = useState(null);
  const [scanFlash,   setScanFlash]   = useState(false); // visual flash on barcode scan

  const searchRef  = useRef(null);

  // ── Barcode scan handler (called by global listener) ──────────────────────
  const handleScan = useCallback((code) => {
    // Match by barcode-style: 3-digit padded ID ("001"→id 1) or partial name
    const idMatch = inventory.find(m => String(m.id).padStart(3, '0') === code);
    const nameMatch = !idMatch && inventory.find(
      m => m.name.toLowerCase().startsWith(code.toLowerCase()) ||
           m.formula.toLowerCase().startsWith(code.toLowerCase())
    );
    const med = idMatch || nameMatch;

    if (med) {
      const ok = addToCart(med);
      if (ok) {
        playBeep();
        setScanFlash(true);
        setTimeout(() => setScanFlash(false), 400);
        addToast({ type: 'success', message: `✓ Scanned: ${med.name}`, duration: 2000 });
      } else {
        playErrorBeep();
      }
    } else {
      playErrorBeep();
      addToast({ type: 'warning', message: `Barcode "${code}" not found in inventory.` });
    }
  }, [inventory, addToCart, addToast]);

  useGlobalBarcodeListener(inventory, handleScan);

  // ── Global keyboard shortcuts ─────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      // F9 → focus search
      if (e.key === 'F9') { e.preventDefault(); searchRef.current?.focus(); }
      // F12 → checkout
      if (e.key === 'F12') { e.preventDefault(); handleCheckout(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, discount, sponsorDisc, payment, customer]);

  // ── Dual-search filter ────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return inventory;
    return inventory.filter(m => {
      if (searchMode === 'brand')   return m.name.toLowerCase().includes(q) || m.brand.toLowerCase().includes(q);
      if (searchMode === 'formula') return m.formula.toLowerCase().includes(q);
      // 'all'
      return (
        m.name.toLowerCase().includes(q)    ||
        m.formula.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q)   ||
        m.batch.toLowerCase().includes(q)
      );
    });
  }, [query, searchMode, inventory]);

  // ── Billing ───────────────────────────────────────────────────────────────
  const bill = computeBill(cart, discount, sponsorDisc);

  // ── Checkout ──────────────────────────────────────────────────────────────
  const handleCheckout = useCallback(() => {
    if (cart.length === 0) {
      addToast({ type: 'warning', message: 'Cart is empty. Add medicines first.' });
      return;
    }
    const now  = new Date();
    const sale = {
      id:          generateInvoiceId(),
      customer,
      cashier:     'Admin User',
      payment,
      date:        now.toISOString().split('T')[0],
      time:        now.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }),
      items:       cart.map(i => ({
        id:    i.id,
        name:  i.name,
        qty:   i.qty,
        unit:  i.unit,
        rate:  unitPrice(i.salePrice, i.unit),
        total: +(unitPrice(i.salePrice, i.unit) * i.qty).toFixed(2),
      })),
      ...bill,
    };
    addSale(sale);
    clearCart();
    setDiscount(0);
    setSponsorDisc(0);
    setReceipt(sale);
    playBeep({ frequency: 660, duration: 120 });
    addToast({ type: 'success', message: `Sale ${sale.id} completed. Receipt ready.`, duration: 5000 });
  }, [cart, bill, customer, payment, addSale, clearCart, addToast]);

  // ────────────────────────────── RENDER ───────────────────────────────────
  return (
    <>
      {receipt && <ReceiptModal sale={receipt} onClose={() => setReceipt(null)} />}

      {/* Scan flash overlay */}
      {scanFlash && (
        <div className="fixed inset-0 z-[8888] pointer-events-none border-4 border-emerald-500 animate-pulse rounded-none" />
      )}

      <div className="flex gap-5 h-[calc(100vh-7.5rem)]">

        {/* ═══════════ LEFT: Product catalogue ═══════════ */}
        <div className="flex-1 flex flex-col gap-3 min-w-0 overflow-hidden">

          {/* Page title + hint strip */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white leading-none">POS Checkout</h1>
              <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                <span><kbd className="kbd">F9</kbd> Search</span>
                <span><kbd className="kbd">Alt+B</kbd> Barcode</span>
                <span><kbd className="kbd">F12</kbd> Checkout</span>
                <span><kbd className="kbd">?</kbd> All shortcuts</span>
              </p>
            </div>
            {/* Barcode scan indicator */}
            <div className={cn(
              'flex items-center gap-1.5 px-3 h-7 rounded-sm border text-[11px] font-semibold transition-all',
              scanFlash
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500'
            )}>
              <Zap className="w-3 h-3" />
              {scanFlash ? 'Scanned!' : 'Scanner Ready'}
            </div>
          </div>

          {/* ── Search bar with mode toggle ── */}
          <div className="flex gap-2">
            {/* Mode toggle — Brand or Generic */}
            <div className="flex border border-slate-200 dark:border-zinc-700 rounded-sm overflow-hidden flex-shrink-0">
              {SEARCH_MODES.map(m => (
                <button
                  key={m.id}
                  onClick={() => setSearchMode(m.id)}
                  className={cn(
                    'px-3 h-9 text-xs font-bold border-r border-slate-200 dark:border-zinc-700 last:border-r-0 transition-all',
                    searchMode === m.id
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white dark:bg-zinc-900 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800'
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Search input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                ref={searchRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={
                  searchMode === 'formula'
                    ? 'Search by generic name or salt (e.g. Paracetamol, Metformin)…'
                    : searchMode === 'brand'
                    ? 'Search by brand name or manufacturer (e.g. Panadol, GSK)…'
                    : 'Name, formula, brand, or batch number…'
                }
                className="input-base pl-8"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Search mode context label */}
          {searchMode !== 'all' && (
            <div className="flex items-center gap-1.5 -mt-1">
              <Tag className="w-3 h-3 text-emerald-600" />
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                {searchMode === 'formula'
                  ? 'Generic / Salt formula search active — type WHO INN names'
                  : 'Brand name search active — type trade names or manufacturers'}
              </span>
            </div>
          )}

          {/* ── Medicine Table ── */}
          <div className="card flex-1 overflow-hidden flex flex-col">

            {/* Sticky header */}
            <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1.6fr)_80px_88px_52px] border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/60 flex-shrink-0">
              {[
                { label: 'Brand Name / Formula', icon: null },
                { label: 'Batch · Expiry',       icon: null },
                { label: 'Brand',                icon: null },
                { label: 'Pack Price',           icon: null },
                { label: 'Stock',                icon: null },
              ].map(h => (
                <div key={h.label} className="table-header-cell">{h.label}</div>
              ))}
            </div>

            {/* Scrollable rows */}
            <div className="overflow-y-auto flex-1">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 gap-2 text-slate-300 dark:text-zinc-700">
                  <Package className="w-8 h-8" />
                  <p className="text-xs font-semibold">No medicines match</p>
                  {searchMode === 'formula' && (
                    <p className="text-[10px]">Try WHO INN name: e.g. "Paracetamol", "Atorvastatin"</p>
                  )}
                </div>
              ) : filtered.map(med => {
                const exp        = expiryLevel(med.expiry);
                const outOfStock = med.stock <= 0;
                const inCart     = cart.some(i => i.id === med.id);

                return (
                  <div
                    key={med.id}
                    onClick={() => !outOfStock && addToCart(med)}
                    className={cn(
                      'grid grid-cols-[minmax(0,2fr)_minmax(0,1.6fr)_80px_88px_52px] border-b border-slate-100 dark:border-zinc-800/70 transition-colors',
                      outOfStock
                        ? 'opacity-40 cursor-not-allowed bg-slate-50 dark:bg-zinc-800/10'
                        : inCart
                        ? 'bg-emerald-50/60 dark:bg-emerald-900/10 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 cursor-pointer'
                        : 'hover:bg-slate-50 dark:hover:bg-zinc-800/40 cursor-pointer'
                    )}
                  >
                    {/* Name + Formula (dual-line) */}
                    <div className="px-4 py-2.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-sm text-slate-800 dark:text-white">
                          {med.name}
                        </span>
                        <span className="badge badge-neutral text-[9px]">{med.category}</span>
                        {inCart && <span className="badge badge-success text-[9px]">In Cart</span>}
                      </div>
                      {/* Formula — highlighted when in formula-search mode */}
                      <p className={cn(
                        'text-[11px] mt-0.5 truncate',
                        searchMode === 'formula' && query
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : 'text-slate-400 dark:text-zinc-500'
                      )}>
                        {med.formula}
                      </p>
                    </div>

                    {/* Batch + Expiry */}
                    <div className="px-4 py-2.5 flex flex-col justify-center gap-0.5">
                      <span className="text-xs font-mono text-slate-500">{med.batch}</span>
                      <span className={cn('text-[11px] font-bold', EXPIRY_COLOUR[exp])}>
                        {(exp === 'expired' || exp === 'critical') &&
                          <AlertTriangle className="w-2.5 h-2.5 inline mr-0.5" />}
                        {med.expiry}
                      </span>
                    </div>

                    {/* Brand */}
                    <div className="px-4 py-2.5 flex items-center text-xs text-slate-500">{med.brand}</div>

                    {/* Pack Price */}
                    <div className="px-4 py-2.5 flex items-center font-bold text-sm text-emerald-700 dark:text-emerald-400">
                      Rs.{med.salePrice}
                    </div>

                    {/* Stock pill */}
                    <div className="px-3 py-2.5 flex items-center">
                      <span className={cn('text-xs font-bold', {
                        'text-red-600':    med.stock === 0,
                        'text-amber-600':  med.stock > 0 && med.stock <= 10,
                        'text-emerald-600': med.stock > 10,
                      })}>
                        {med.stock === 0 ? 'OOS' : med.stock}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Table footer: result count */}
            <div className="px-4 py-2 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/30 flex items-center justify-between flex-shrink-0">
              <span className="text-[11px] text-slate-400">
                {filtered.length} of {inventory.length} items
                {searchMode !== 'all' && ` · ${SEARCH_MODES.find(m=>m.id===searchMode)?.label} search`}
              </span>
              <span className="text-[11px] text-slate-400">
                Click a row to add · Barcode scan auto-detected globally
              </span>
            </div>
          </div>
        </div>

        {/* ═══════════ RIGHT: Cart & Billing Panel ═══════════ */}
        <div
          className="flex flex-col bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-md overflow-hidden"
          style={{ width: '330px', minWidth: '310px', maxWidth: '340px' }}
        >
          {/* ── Cart header ── */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/50 flex-shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-bold text-slate-800 dark:text-white">Cart</span>
              {cart.length > 0 && (
                <span className="badge badge-success">{cart.reduce((a, i) => a + i.qty, 0)} items</span>
              )}
            </div>
            {cart.length > 0 && (
              <button onClick={clearCart} className="flex items-center gap-1 text-[11px] text-red-500 hover:text-red-700 font-bold transition-colors">
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          {/* ── Customer field ── */}
          <div className="px-4 py-2 border-b border-slate-100 dark:border-zinc-800 flex-shrink-0">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <input
                value={customer}
                onChange={e => setCustomer(e.target.value)}
                placeholder="Customer name…"
                className="flex-1 text-xs font-medium text-slate-600 dark:text-zinc-300 bg-transparent outline-none placeholder-slate-300 dark:placeholder-zinc-600"
              />
            </div>
          </div>

          {/* ── Cart items list ── */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-200 dark:text-zinc-800 py-12">
                <ShoppingCart className="w-12 h-12" />
                <p className="text-xs font-semibold">Cart is empty</p>
                <p className="text-[10px]">Click a medicine or scan a barcode</p>
              </div>
            ) : cart.map(item => {
              const linePrice = unitPrice(item.salePrice, item.unit);
              return (
                <div key={item.id} className="px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors">
                  {/* Name row */}
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">{item.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{item.formula}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 transition-colors mt-0.5 flex-shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Controls row */}
                  <div className="flex items-center gap-2">
                    {/* Unit selector */}
                    <select
                      value={item.unit}
                      onChange={e => updateCartItem(item.id, { unit: e.target.value })}
                      className="flex-1 h-7 text-[11px] border border-slate-200 dark:border-zinc-700 rounded-sm bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 px-1.5 focus:ring-1 focus:ring-emerald-600 outline-none"
                    >
                      {Object.keys(UNIT_RATIOS).map(u => (
                        <option key={u} value={u}>
                          {UNIT_LABELS[u]} — Rs.{unitPrice(item.salePrice, u)}
                        </option>
                      ))}
                    </select>

                    {/* Qty stepper */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateCartItem(item.id, { qty: item.qty - 1 })}
                        className="w-6 h-7 rounded-sm border border-slate-200 dark:border-zinc-700 flex items-center justify-center hover:bg-red-50 hover:border-red-300 hover:text-red-600 text-slate-400 transition-all"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <input
                        type="number" min={1}
                        value={item.qty}
                        onChange={e => updateCartItem(item.id, { qty: Math.max(1, +e.target.value || 1) })}
                        className="w-9 h-7 text-center text-xs font-bold border border-slate-200 dark:border-zinc-700 rounded-sm bg-white dark:bg-zinc-800 text-slate-800 dark:text-white focus:ring-1 focus:ring-emerald-600 outline-none"
                      />
                      <button
                        onClick={() => updateCartItem(item.id, { qty: item.qty + 1 })}
                        className="w-6 h-7 rounded-sm border border-slate-200 dark:border-zinc-700 flex items-center justify-center hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 text-slate-400 transition-all"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>

                  {/* Line total */}
                  <div className="flex justify-between items-center mt-1.5">
                    <span className="text-[10px] text-slate-400">
                      Rs.{linePrice} × {item.qty} {UNIT_LABELS[item.unit]}(s)
                    </span>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Rs.{(linePrice * item.qty).toFixed(0)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Billing Panel (CVS-style) ── */}
          <div className="border-t border-slate-200 dark:border-zinc-800 flex-shrink-0">

            {/* Discount inputs */}
            <div className="grid grid-cols-2 gap-2 px-4 py-2.5 border-b border-slate-100 dark:border-zinc-800">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Discount %
                </label>
                <input
                  type="number" min={0} max={100} step={0.5}
                  value={discount}
                  onChange={e => setDiscount(+e.target.value)}
                  className="input-base h-7 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <span className="flex items-center gap-0.5">
                    Filer %
                    <Info className="w-2.5 h-2.5 text-slate-300 cursor-help" title="Sponsor / Tax Filer discount — common in Pakistani pharmacy chains" />
                  </span>
                </label>
                <input
                  type="number" min={0} max={100} step={0.5}
                  value={sponsorDisc}
                  onChange={e => setSponsorDisc(+e.target.value)}
                  className="input-base h-7 text-xs"
                />
              </div>
            </div>

            {/* ── CVS-style billing breakdown ── */}
            <div className="px-4 py-3 space-y-1.5 border-b border-slate-100 dark:border-zinc-800 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-700 dark:text-zinc-200">Rs. {bill.subtotal.toFixed(0)}</span>
              </div>
              {bill.discountAmt > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Discount ({discount}%)</span>
                  <span className="font-semibold text-red-500">− Rs. {bill.discountAmt.toFixed(0)}</span>
                </div>
              )}
              {bill.sponsorAmt > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Filer ({sponsorDisc}%)</span>
                  <span className="font-semibold text-red-500">− Rs. {bill.sponsorAmt.toFixed(0)}</span>
                </div>
              )}
              {(bill.discountAmt > 0 || bill.sponsorAmt > 0) && (
                <div className="flex justify-between text-slate-500">
                  <span>After Discounts</span>
                  <span className="font-semibold text-slate-700 dark:text-zinc-200">Rs. {bill.afterDiscounts.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>GST (17% — FBR)</span>
                <span className="font-semibold text-slate-700 dark:text-zinc-200">Rs. {bill.gstAmt.toFixed(0)}</span>
              </div>

              {/* Net Payable — bold, branded */}
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-zinc-800 mt-1">
                <span className="text-sm font-bold text-slate-900 dark:text-white">Net Payable</span>
                <span className="text-xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight">
                  Rs. {bill.total.toFixed(0)}
                </span>
              </div>
            </div>

            {/* Payment methods */}
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-zinc-800">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Payment</p>
              <div className="grid grid-cols-4 gap-1">
                {PAYMENT_METHODS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setPayment(p.id)}
                    className={cn(
                      'flex flex-col items-center gap-0.5 py-2 rounded-sm border text-[9px] font-bold transition-all',
                      payment === p.id
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white dark:bg-zinc-900 text-slate-500 border-slate-200 dark:border-zinc-700 hover:border-emerald-500'
                    )}
                  >
                    <p.icon className="w-3.5 h-3.5" />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Checkout button */}
            <div className="p-3">
              <button
                onClick={handleCheckout}
                disabled={cart.length === 0}
                title="Press F12 to checkout"
                className={cn(
                  'w-full h-11 flex items-center justify-center gap-2 font-bold text-sm rounded-sm transition-all',
                  cart.length === 0
                    ? 'bg-slate-100 dark:bg-zinc-800 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white shadow-sm hover:shadow-emerald-200 dark:hover:shadow-emerald-900/30 hover:shadow-md'
                )}
              >
                <Printer className="w-4 h-4" />
                Process Sale &amp; Print
                <span className="text-[10px] opacity-60 font-normal ml-0.5">[F12]</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
