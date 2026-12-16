import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Filter, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import EventCard from '@/components/EventCard';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import { fetchCategories, fetchDistinctCities, fetchEvents } from '@/lib/events';
import type { Category, EventFilters, EventRow } from '@/lib/types';

export default function ExploreEvents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [city, setCity] = useState(searchParams.get('city') ?? '');
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') ?? '');
  const [fromDate, setFromDate] = useState(searchParams.get('from') ?? '');
  const [toDate, setToDate] = useState(searchParams.get('to') ?? '');
  const [sort, setSort] = useState<'upcoming' | 'newest'>('upcoming');

  const activeFilters = useMemo(
    () => ({
      query: searchParams.get('q') ?? undefined,
      city: searchParams.get('city') ?? undefined,
      categorySlug: searchParams.get('category') ?? undefined,
      fromDate: searchParams.get('from') ?? undefined,
      toDate: searchParams.get('to') ?? undefined,
      sort,
    }),
    [searchParams, sort]
  );

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => undefined);
    fetchDistinctCities().then(setCities).catch(() => undefined);
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const data = await fetchEvents(activeFilters as EventFilters);
        if (mounted) setEvents(data);
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load events');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [activeFilters]);

  const applyParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    applyParams({ q: query.trim(), city: city.trim() });
  };

  const resetFilters = () => {
    setQuery('');
    setCity('');
    setCategorySlug('');
    setFromDate('');
    setToDate('');
    setSort('upcoming');
    setSearchParams(new URLSearchParams());
  };

  const hasFilters = Boolean(query || city || categorySlug || fromDate || toDate);

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-sans text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Explore Events</h1>
        <p className="mt-2 text-slate-400">Find your next experience — search, filter and sort everything happening near you.</p>
      </div>

      {/* Search + filter bar */}
      <form onSubmit={handleSearch} className="card mb-6 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <label className="block flex-1">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Search</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events by name…"
                className="input-field pl-9"
              />
            </div>
          </label>
          <label className="block lg:w-56">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Location</span>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
              <input
                list="explore-cities"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="All cities"
                className="input-field pl-9"
              />
              <datalist id="explore-cities">
                {cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1 lg:flex-none">
              Search
            </button>
            <button
              type="button"
              className="btn-secondary flex-1 lg:flex-none"
              onClick={() => setShowFilters((v) => !v)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="lg:hidden sr-only">Filters</span>
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Filter className="h-3 w-3" /> Category
              </span>
              <select
                value={categorySlug}
                onChange={(e) => applyParams({ category: e.target.value })}
                className="input-field"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">From</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => applyParams({ from: e.target.value })}
                className="input-field [color-scheme:dark]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Calendar className="h-3 w-3" /> To
              </span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => applyParams({ to: e.target.value })}
                className="input-field [color-scheme:dark]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as 'upcoming' | 'newest')}
                className="input-field"
              >
                <option value="upcoming">Upcoming date</option>
                <option value="newest">Newest added</option>
              </select>
            </label>
          </div>
        )}
      </form>

      {/* Active filter summary */}
      {hasFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-400">Filters:</span>
          {query && <span className="rounded-full bg-white/10 px-3 py-1 text-slate-200">“{query}”</span>}
          {city && <span className="rounded-full bg-white/10 px-3 py-1 text-slate-200">{city}</span>}
          {categorySlug && (
            <span className="rounded-full bg-white/10 px-3 py-1 text-slate-200">
              {categories.find((c) => c.slug === categorySlug)?.name ?? categorySlug}
            </span>
          )}
          {fromDate && <span className="rounded-full bg-white/10 px-3 py-1 text-slate-200">from {fromDate}</span>}
          {toDate && <span className="rounded-full bg-white/10 px-3 py-1 text-slate-200">to {toDate}</span>}
          <button onClick={resetFilters} className="text-brand-300 underline-offset-2 hover:underline">
            Clear all
          </button>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <Loading label="Finding events…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : events.length === 0 ? (
        <ErrorState message="No events match your filters. Try broadening your search." />
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-400">
            {events.length} event{events.length === 1 ? '' : 's'} found
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
