import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Search, Sparkles, Ticket } from 'lucide-react';
import EventCard from '@/components/EventCard';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import { fetchCategories, fetchDistinctCities, fetchFeaturedEvents } from '@/lib/events';
import type { Category, EventRow } from '@/lib/types';

export default function Home() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [locationQuery, setLocationQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [featured, cats, cityList] = await Promise.all([
          fetchFeaturedEvents(6),
          fetchCategories(),
          fetchDistinctCities(),
        ]);
        if (!mounted) return;
        setEvents(featured);
        setCategories(cats);
        setCities(cityList);
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load events');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (locationQuery.trim()) params.set('city', locationQuery.trim());
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="bg-hero-radial relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-300">
            <Sparkles className="h-3.5 w-3.5" /> Your city is buzzing — be part of it
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl font-sans text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Discover Amazing <span className="bg-gradient-to-r from-brand-300 to-brand-500 bg-clip-text text-transparent">Events</span> Near You
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Concerts, sports, tech summits, food festivals and workshops — find what's happening around the corner and
            grab your spot.
          </p>

          <form onSubmit={handleSearch} className="mx-auto mt-10 max-w-4xl">
            <div className="card grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <label className="block text-left">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Location
                </span>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
                  <input
                    list="home-cities"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Enter your city"
                    className="input-field pl-9"
                  />
                  <datalist id="home-cities">
                    {cities.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </label>
              <label className="block text-left">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Search events
                </span>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Concert, marathon, tech…"
                    className="input-field pl-9"
                  />
                </div>
              </label>
              <button type="submit" className="btn-primary h-[42px]">
                <Search className="h-4 w-4" /> Find Events
              </button>
            </div>
          </form>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/explore" className="btn-primary">
              Explore Events <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/categories" className="btn-secondary">
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Categories strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Browse by category</h2>
          <Link to="/categories" className="text-sm font-semibold text-brand-300 transition-colors hover:text-brand-200">
            View all →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/explore?category=${cat.slug}`}
              className="card flex flex-col items-center gap-2 px-3 py-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-brand-400/40"
            >
              <img
                src={categoryImage(cat.slug)}
                alt=""
                className="h-10 w-10 rounded-lg object-cover"
                loading="lazy"
              />
              <span className="text-xs font-semibold text-slate-200">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured events */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="section-title">Featured upcoming events</h2>
            <p className="mt-1 text-sm text-slate-400">Hand-picked highlights you won't want to miss.</p>
          </div>
          <Link to="/explore" className="btn-secondary">
            <CalendarDays className="h-4 w-4" /> See all events
          </Link>
        </div>

        {loading ? (
          <Loading label="Loading featured events…" />
        ) : error ? (
          <ErrorState message={error} />
        ) : events.length === 0 ? (
          <ErrorState message="No upcoming events yet. Check back soon!" />
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-brand-400/20 bg-gradient-to-r from-navy-900 via-navy-900 to-brand-900/40 p-10 text-center sm:p-14">
          <div className="bg-hero-radial absolute inset-0 opacity-60" />
          <div className="relative">
            <h2 className="font-sans text-2xl font-bold text-white sm:text-3xl">Never miss a moment</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-slate-300 sm:text-base">
              Create a free account to register for events, keep tickets in one place and get personalized picks.
            </p>
            <Link to="/register" className="btn-primary mt-7">
              <Ticket className="h-4 w-4" /> Create free account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function categoryImage(slug: string): string {
  switch (slug) {
    case 'music-concerts':
      return 'https://images.pexels.com/photos/20993079/pexels-photo-20993079.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
    case 'sports':
      return 'https://images.pexels.com/photos/30726640/pexels-photo-30726640.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
    case 'technology':
      return 'https://images.pexels.com/photos/33411205/pexels-photo-33411205.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
    case 'education':
      return 'https://images.pexels.com/photos/7942470/pexels-photo-7942470.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
    case 'food-festivals':
      return 'https://images.pexels.com/photos/25388872/pexels-photo-25388872.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
    case 'workshops':
      return 'https://images.pexels.com/photos/15141493/pexels-photo-15141493.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
    case 'cultural-events':
      return 'https://images.pexels.com/photos/38400060/pexels-photo-38400060.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
    default:
      return 'https://images.pexels.com/photos/13230484/pexels-photo-13230484.jpeg?auto=compress&cs=tinysrgb&w=120&h=120&fit=crop';
  }
}
