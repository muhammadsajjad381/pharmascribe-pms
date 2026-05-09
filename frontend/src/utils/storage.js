/**
 * storage.js
 * Typed localStorage helpers with safe JSON parsing.
 */

export function lsGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or private-mode — fail silently
  }
}

export function lsDel(key) {
  try { localStorage.removeItem(key); } catch { /* ignored */ }
}

// ── Named Keys ───────────────────────────────────────────────────────────────
export const LS_KEYS = {
  CART:      'pms_cart',
  INVENTORY: 'pms_inventory',
  SALES:     'pms_sales',
  CUSTOMERS: 'pms_customers',
};
