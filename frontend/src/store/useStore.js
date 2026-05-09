import { create } from 'zustand';
import { lsGet, lsSet, LS_KEYS } from '../utils/storage';
import { generateInvoiceId, formatReceiptDate } from '../utils/pharmacy';

// ── Seed Data ─────────────────────────────────────────────────────────────────
const SEED_INVENTORY = [
  { id:1,  name:'Panadol Extra',    formula:'Paracetamol 500mg + Caffeine',    brand:'GSK',         category:'Analgesic',   batch:'BT-2024-001', expiry:'2026-08', stock:120, rack:'A-12', supplier:'Mediline Dist.',  costPrice:38,  salePrice:45  },
  { id:2,  name:'Brufen 400mg',     formula:'Ibuprofen 400mg',                brand:'Abbott',       category:'NSAID',       batch:'BT-2024-022', expiry:'2025-11', stock:45,  rack:'B-04', supplier:'PharmaTech',      costPrice:65,  salePrice:80  },
  { id:3,  name:'Augmentin 625mg',  formula:'Amoxicillin + Clavulanic Acid',  brand:'GSK',         category:'Antibiotic',  batch:'BT-2024-088', expiry:'2026-03', stock:30,  rack:'C-07', supplier:'Mediline Dist.',  costPrice:220, salePrice:280 },
  { id:4,  name:'Nexium 40mg',      formula:'Esomeprazole 40mg',              brand:'AstraZeneca', category:'PPI',         batch:'BT-2024-056', expiry:'2027-01', stock:18,  rack:'D-02', supplier:'Global Pharma',   costPrice:500, salePrice:650 },
  { id:5,  name:'Glucophage 500mg', formula:'Metformin HCl 500mg',            brand:'Merck',       category:'Antidiabetic',batch:'BT-2024-071', expiry:'2025-12', stock:5,   rack:'E-09', supplier:'PharmaTech',      costPrice:95,  salePrice:120 },
  { id:6,  name:'Lipitor 20mg',     formula:'Atorvastatin 20mg',              brand:'Pfizer',      category:'Statin',      batch:'BT-2024-033', expiry:'2026-09', stock:60,  rack:'B-15', supplier:'Mediline Dist.',  costPrice:450, salePrice:580 },
  { id:7,  name:'Amoxil 250mg',     formula:'Amoxicillin 250mg',              brand:'Sami Pharma', category:'Antibiotic',  batch:'BT-2024-099', expiry:'2026-05', stock:85,  rack:'C-03', supplier:'Local Dist.',     costPrice:75,  salePrice:95  },
  { id:8,  name:'Risek 20mg',       formula:'Omeprazole 20mg',                brand:'Searle',      category:'PPI',         batch:'BT-2024-044', expiry:'2026-11', stock:40,  rack:'D-11', supplier:'Global Pharma',   costPrice:240, salePrice:310 },
];

const SEED_SALES = [
  { id:'INV-20260508-0001', customer:'Ahmad Khan',   items:[{name:'Panadol Extra',qty:2,unit:'pack',total:90}],    subtotal:90,  gstAmt:15, discountAmt:0, sponsorAmt:0, total:105, payment:'Cash',      cashier:'Admin User', date:'2026-05-08', time:'09:12' },
  { id:'INV-20260508-0002', customer:'Walk-in',      items:[{name:'Brufen 400mg', qty:1,unit:'strip',total:8}],    subtotal:8,   gstAmt:1,  discountAmt:0, sponsorAmt:0, total:9,   payment:'Card',      cashier:'Admin User', date:'2026-05-08', time:'10:30' },
];

const SEED_CUSTOMERS = [
  { id:'C-001', name:'Ahmad Khan',    phone:'0300-1234567', cnic:'35201-1234567-1', city:'Islamabad', type:'Chronic',    registered:'2024-01-15', lastVisit:'2026-05-09', totalSpend:45800,  rx:true,  rxFiles:[] },
  { id:'C-002', name:'Sara Malik',    phone:'0311-9876543', cnic:'35202-9876543-2', city:'Rawalpindi',type:'Regular',    registered:'2024-03-22', lastVisit:'2026-05-08', totalSpend:12300,  rx:false, rxFiles:[] },
  { id:'C-003', name:'Muhammad Ali', phone:'0321-5555555', cnic:'35203-5555555-3', city:'Lahore',    type:'Chronic',    registered:'2023-11-08', lastVisit:'2026-05-07', totalSpend:89200,  rx:true,  rxFiles:[] },
  { id:'C-004', name:'Fatima Zahra', phone:'0333-1111222', cnic:'35204-1111222-4', city:'Islamabad', type:'Occasional', registered:'2025-06-10', lastVisit:'2026-05-06', totalSpend:5400,   rx:false, rxFiles:[] },
  { id:'C-005', name:'Usama Tariq',   phone:'0345-9999888', cnic:'35205-9999888-5', city:'Karachi',   type:'Regular',    registered:'2024-08-01', lastVisit:'2026-05-05', totalSpend:23100,  rx:true,  rxFiles:[] },
  { id:'C-006', name:'Zara Ahmed',    phone:'0312-4444333', cnic:'35206-4444333-6', city:'Multan',    type:'Chronic',    registered:'2023-05-20', lastVisit:'2026-05-04', totalSpend:120500, rx:true,  rxFiles:[] },
];

// ─────────────────────────────────────────────────────────────────────────────

export const useStore = create((set, get) => ({
  // ── Theme ──
  darkMode: false,
  toggleDarkMode: () => set(s => {
    const next = !s.darkMode;
    document.documentElement.classList.toggle('dark', next);
    return { darkMode: next };
  }),

  // ── Sidebar ──
  sidebarCollapsed: false,
  toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  // ── User ──
  user: {
    name:   'Admin User',
    role:   'Pharmacy Manager',
    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=059669&color=fff',
  },

  // ── Toast Notifications ──
  toasts: [],
  addToast: ({ type = 'info', message, duration = 4000 }) => {
    const id = Date.now();
    set(s => ({ toasts: [...s.toasts, { id, type, message }] }));
    setTimeout(() => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })), duration);
  },
  removeToast: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),

  // ── Inventory (persisted) ──
  inventory: lsGet(LS_KEYS.INVENTORY, SEED_INVENTORY),
  setInventory: (items) => {
    lsSet(LS_KEYS.INVENTORY, items);
    set({ inventory: items });
  },
  addInventoryItem: (item) => {
    const next = [...get().inventory, { ...item, id: Date.now() }];
    lsSet(LS_KEYS.INVENTORY, next);
    set({ inventory: next });
  },
  updateInventoryItem: (id, patch) => {
    const next = get().inventory.map(i => i.id === id ? { ...i, ...patch } : i);
    lsSet(LS_KEYS.INVENTORY, next);
    set({ inventory: next });
  },
  decrementStock: (id, qty) => {
    const next = get().inventory.map(i => i.id === id ? { ...i, stock: Math.max(0, i.stock - qty) } : i);
    lsSet(LS_KEYS.INVENTORY, next);
    set({ inventory: next });
  },

  // ── POS Cart (persisted) ──
  cart: lsGet(LS_KEYS.CART, []),
  addToCart: (med) => {
    const { inventory, cart, addToast } = get();
    const inv = inventory.find(i => i.id === med.id);
    if (inv && inv.stock <= 0) {
      addToast({ type: 'error', message: `Stock Unavailable — ${med.name} is out of stock. Reorder immediately.`, duration: 5000 });
      return false;
    }
    const existing = cart.find(i => i.id === med.id);
    let next;
    if (existing) {
      if (existing.qty >= (inv?.stock ?? Infinity)) {
        addToast({ type: 'warning', message: `Only ${inv.stock} units of ${med.name} in stock.` });
        return false;
      }
      next = cart.map(i => i.id === med.id ? { ...i, qty: i.qty + 1 } : i);
    } else {
      next = [...cart, { ...med, qty: 1, unit: 'pack' }];
    }
    lsSet(LS_KEYS.CART, next);
    set({ cart: next });
    return true;
  },
  removeFromCart: (id) => {
    const next = get().cart.filter(i => i.id !== id);
    lsSet(LS_KEYS.CART, next);
    set({ cart: next });
  },
  updateCartItem: (id, patch) => {
    const next = get().cart.map(i => i.id === id ? { ...i, ...patch } : i).filter(i => i.qty > 0);
    lsSet(LS_KEYS.CART, next);
    set({ cart: next });
  },
  clearCart: () => {
    lsSet(LS_KEYS.CART, []);
    set({ cart: [] });
  },

  // ── Sales History (persisted) ──
  sales: lsGet(LS_KEYS.SALES, SEED_SALES),
  addSale: (sale) => {
    const next = [sale, ...get().sales];
    lsSet(LS_KEYS.SALES, next);
    set({ sales: next });
    // Decrement stock for each cart item
    sale.items.forEach(item => get().decrementStock(item.id, item.qty));
  },

  // ── Customers (persisted) ──
  customers: lsGet(LS_KEYS.CUSTOMERS, SEED_CUSTOMERS),
  updateCustomer: (id, patch) => {
    const next = get().customers.map(c => c.id === id ? { ...c, ...patch } : c);
    lsSet(LS_KEYS.CUSTOMERS, next);
    set({ customers: next });
  },
  addCustomer: (customer) => {
    const next = [customer, ...get().customers];
    lsSet(LS_KEYS.CUSTOMERS, next);
    set({ customers: next });
  },
}));

export default useStore;
