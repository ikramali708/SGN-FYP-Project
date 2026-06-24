import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import api from '../services/api.js';

function checkLowStock(plants) {
  const list = Array.isArray(plants) ? plants : [];
  return list.filter((plant) => Number(plant?.stockQuantity ?? plant?.StockQuantity ?? 0) < 10);
}

export default function AdminLayout({ role = 'Admin' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLowStockPopup, setShowLowStockPopup] = useState(false);
  const [lowStockPlants, setLowStockPlants] = useState([]);
  const [nurseryDisplayName, setNurseryDisplayName] = useState('');

  useEffect(() => {
    if (role !== 'NurseryOwner') return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get('/api/nursery/profile');
        if (cancelled) return;
        const name = data?.nurseryName ?? data?.NurseryName ?? '';
        setNurseryDisplayName(typeof name === 'string' ? name : '');
      } catch {
        if (!cancelled) setNurseryDisplayName('');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [role]);

  useEffect(() => {
    if (role !== 'NurseryOwner') return undefined;
    let cancelled = false;

    async function loadAndCheckLowStock() {
      try {
        const { data } = await api.get('/api/nursery/inventory');
        if (cancelled) return;
        const plants = data?.items ?? data ?? [];
        const lowStock = checkLowStock(plants);
        setLowStockPlants(lowStock);
        setShowLowStockPopup(lowStock.length > 0);
      } catch {
        if (!cancelled) {
          setLowStockPlants([]);
          setShowLowStockPopup(false);
        }
      }
    }

    loadAndCheckLowStock();
    function onInventoryUpdated() {
      loadAndCheckLowStock();
    }
    window.addEventListener('nursery:inventory-updated', onInventoryUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener('nursery:inventory-updated', onInventoryUpdated);
    };
  }, [role]);

  return (
    <div className="min-h-screen bg-surface">
      {role === 'NurseryOwner' && showLowStockPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="relative w-full max-w-lg rounded-xl border border-amber-200 bg-white p-5 shadow-xl">
            <button
              type="button"
              onClick={() => setShowLowStockPopup(false)}
              className="absolute right-3 top-3 rounded p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close low stock alert"
            >
              ❌
            </button>
            <p className="text-base font-semibold text-red-600">⚠️ Low Stock Alert</p>
            <h2 className="mt-1 pr-8 text-2xl font-bold text-primary">Inventory Warning</h2>
            <ul className="mt-4 space-y-2 rounded-lg border border-amber-100 bg-amber-50/60 p-3">
              {lowStockPlants?.map((plant) => (
                <li
                  key={plant?.plantId ?? plant?.PlantId ?? plant?.plantName}
                  className="flex items-center justify-between gap-3 border-b border-amber-100 pb-2 text-sm last:border-b-0 last:pb-0"
                >
                  <span className="font-medium text-slate-800">
                    {plant?.plantName ?? plant?.PlantName ?? 'Unnamed Plant'}
                  </span>
                  <span className="font-semibold text-red-700">
                    Only {Number(plant?.stockQuantity ?? plant?.StockQuantity ?? 0)} left
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {menuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <Sidebar
        role={role}
        open={menuOpen}
        onNavigate={() => setMenuOpen(false)}
      />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          role={role}
          onMenu={() => setMenuOpen(true)}
          nurseryName={role === 'NurseryOwner' ? nurseryDisplayName : undefined}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
