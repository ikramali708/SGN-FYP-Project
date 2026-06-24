import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api.js';
import PlantGrid from './PlantGrid.jsx';
import PlantCatalogToolbar from '../../components/customer/PlantCatalogToolbar.jsx';
import {
  filterAndSortPlants,
  plantPrice,
  uniqueCategories,
} from '../../utils/plantCatalog.js';

export default function CustomerPlants() {
  const [searchParams] = useSearchParams();
  const searchFromUrl = searchParams.get('search') || '';

  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('default');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/api/plants');
        if (!cancelled) {
          setPlants(Array.isArray(data) ? data : []);
          setError('');
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.message || e.message || 'Failed to load plants.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => uniqueCategories(plants), [plants]);
  const filtered = useMemo(
    () =>
      filterAndSortPlants(plants, {
        category,
        search: searchFromUrl,
        sort,
      }),
    [plants, category, searchFromUrl, sort]
  );
  const filteredByPrice = useMemo(() => {
    const parsedMin = Number(minPrice);
    const parsedMax = Number(maxPrice);
    const hasMin = minPrice !== '' && Number.isFinite(parsedMin);
    const hasMax = maxPrice !== '' && Number.isFinite(parsedMax);

    return filtered.filter((plant) => {
      const price = plantPrice(plant);
      if (hasMin && price < parsedMin) return false;
      if (hasMax && price > parsedMax) return false;
      return true;
    });
  }, [filtered, minPrice, maxPrice]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 shop-slide-up">
        <h1 className="text-3xl font-bold text-brand">Plants</h1>
        <p className="mt-1 text-slate-600">
          {searchFromUrl
            ? `Results for “${searchFromUrl}” — browse and refine below.`
            : 'Browse the full catalog with filters and sorting.'}
        </p>
      </div>
      {!loading && !error && (
        <>
          <PlantCatalogToolbar
            categories={categories}
            category={category}
            onCategoryChange={setCategory}
            sort={sort}
            onSortChange={setSort}
          />
          <div className="mb-6 grid gap-3 rounded-shop border border-brand-border bg-white p-4 shadow-shop sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Min price
              <input
                type="number"
                min="0"
                step="0.01"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="mt-1.5 w-full rounded-shop border border-brand-border bg-brand-surface px-3 py-2.5 text-sm text-slate-800 outline-none transition-all duration-300 ease-out focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
                placeholder="e.g. 100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Max price
              <input
                type="number"
                min="0"
                step="0.01"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="mt-1.5 w-full rounded-shop border border-brand-border bg-brand-surface px-3 py-2.5 text-sm text-slate-800 outline-none transition-all duration-300 ease-out focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
                placeholder="e.g. 1000"
              />
            </label>
          </div>
        </>
      )}
      <PlantGrid
        plants={filteredByPrice}
        loading={loading}
        error={error}
        showAddToCart
        emptyTitle="No plants found"
        emptyDescription={
          searchFromUrl
            ? 'Try a different search term or clear filters.'
            : 'Nothing in this category right now. Check back soon.'
        }
      />
    </div>
  );
}
