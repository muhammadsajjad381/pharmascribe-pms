/**
 * pharmacy.js
 * Core business logic utilities for Pakistani pharmacy operations.
 */

// ── Unit Conversion ──────────────────────────────────────────────────────────
/** Conversion ratios relative to one PACK */
export const UNIT_RATIOS = {
  pack:   1,
  strip:  0.1,    // 1 strip = 1/10 of a pack
  tablet: 0.01,   // 1 tablet = 1/100 of a pack
};

export const UNIT_LABELS = {
  pack:   'Pack',
  strip:  'Strip',
  tablet: 'Tablet',
};

/**
 * Given a base pack price, return the unit price for the selected unit type.
 * @param {number} packPrice - Price per pack
 * @param {'pack'|'strip'|'tablet'} unit
 */
export function unitPrice(packPrice, unit = 'pack') {
  return +(packPrice * UNIT_RATIOS[unit]).toFixed(2);
}

// ── Tax & Discount ───────────────────────────────────────────────────────────
export const GST_RATE = 0.17; // Pakistan standard GST

/**
 * Compute full billing breakdown.
 * @param {Array}  cartItems    - Array of { price (pack), qty, unit, ... }
 * @param {number} discountPct  - Regular discount %
 * @param {number} sponsorPct   - Sponsor / filer discount % (applied before GST)
 */
export function computeBill(cartItems, discountPct = 0, sponsorPct = 0) {
  const subtotal   = cartItems.reduce(
    (acc, item) => acc + unitPrice(item.price, item.unit) * item.qty, 0
  );
  const discountAmt  = subtotal * (discountPct  / 100);
  const sponsorAmt   = subtotal * (sponsorPct   / 100);
  const afterDiscounts = subtotal - discountAmt - sponsorAmt;
  const gstAmt       = afterDiscounts * GST_RATE;
  const total        = afterDiscounts + gstAmt;

  return {
    subtotal:     +subtotal.toFixed(2),
    discountAmt:  +discountAmt.toFixed(2),
    sponsorAmt:   +sponsorAmt.toFixed(2),
    afterDiscounts: +afterDiscounts.toFixed(2),
    gstAmt:       +gstAmt.toFixed(2),
    total:        +total.toFixed(2),
  };
}

// ── Margin ───────────────────────────────────────────────────────────────────
/**
 * Gross margin %.
 * margin = (retail - cost) / retail * 100
 */
export function marginPct(costPrice, retailPrice) {
  if (!retailPrice || retailPrice <= 0) return 0;
  return +(((retailPrice - costPrice) / retailPrice) * 100).toFixed(1);
}

// ── Expiry Helpers ───────────────────────────────────────────────────────────
/**
 * Returns number of calendar months until the expiry string "YYYY-MM".
 */
export function monthsUntilExpiry(expiryStr) {
  const [y, m] = expiryStr.split('-').map(Number);
  const expiry = new Date(y, m - 1, 1);
  const now    = new Date();
  return (expiry.getFullYear() - now.getFullYear()) * 12
       + (expiry.getMonth()    - now.getMonth());
}

/**
 * Returns a severity level for UI colour coding.
 * @returns {'expired'|'critical'|'warning'|'ok'}
 */
export function expiryLevel(expiryStr) {
  const months = monthsUntilExpiry(expiryStr);
  if (months <= 0)  return 'expired';
  if (months <= 3)  return 'critical';
  if (months <= 6)  return 'warning';
  return 'ok';
}

export const EXPIRY_BADGE = {
  expired:  'badge bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  critical: 'badge bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  warning:  'badge badge-warning',
  ok:       'badge badge-success',
};

export const EXPIRY_ROW_BG = {
  expired:  'bg-red-50   dark:bg-red-950/20',
  critical: 'bg-red-50   dark:bg-red-950/20',
  warning:  'bg-amber-50 dark:bg-amber-950/20',
  ok:       '',
};

// ── Invoice ID Generator ─────────────────────────────────────────────────────
export function generateInvoiceId() {
  const d    = new Date();
  const date = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `INV-${date}-${rand}`;
}

// ── Receipt Formatter ────────────────────────────────────────────────────────
export function formatReceiptDate() {
  return new Date().toLocaleString('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}
