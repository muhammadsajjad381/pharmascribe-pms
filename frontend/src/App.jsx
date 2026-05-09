import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Analytics from './pages/Analytics';
import Customers from './pages/Customers';
import { ToastContainer } from './components/Toast';
import ShortcutsModal from './components/ShortcutsModal';
import { useStore } from './store/useStore';

const Placeholder = ({ title }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
    <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
    <h2 className="text-base font-bold text-slate-800 dark:text-white">{title}</h2>
    <p className="text-xs text-slate-500">Coming soon in the next phase.</p>
  </div>
);

/** Inner component so it can use useNavigate (must be inside Router) */
function AppInner() {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const toggleDarkMode = useStore(s => s.toggleDarkMode);
  const navigate = useNavigate();

  useEffect(() => {
    let buffer = '';
    let bufferTimer = null;

    const handler = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const isInput = ['input', 'textarea', 'select'].includes(tag);

      // ── Shortcuts modal: ? (outside input) or Ctrl+K ──
      if (!isInput && e.key === '?' && !e.ctrlKey) {
        e.preventDefault();
        setShowShortcuts(v => !v);
        return;
      }
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setShowShortcuts(v => !v);
        return;
      }

      // ── Dark mode: Ctrl+D ──
      if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        toggleDarkMode();
        return;
      }

      // ── Navigation: Ctrl+1..6 ──
      if (e.ctrlKey && ['1','2','3','4','5','6'].includes(e.key)) {
        e.preventDefault();
        const routes = ['/', '/pos', '/inventory', '/sales', '/analytics', '/customers'];
        navigate(routes[+e.key - 1]);
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('keydown', handler);
      clearTimeout(bufferTimer);
    };
  }, [navigate, toggleDarkMode]);

  return (
    <>
      <ToastContainer />
      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}

      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="pos"       element={<POS />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="sales"     element={<Sales />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="customers" element={<Customers />} />
          <Route path="reports"   element={<Placeholder title="Reports Module" />} />
          <Route path="settings"  element={<Placeholder title="Settings Module" />} />
        </Route>
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppInner />
    </Router>
  );
}

export default App;
