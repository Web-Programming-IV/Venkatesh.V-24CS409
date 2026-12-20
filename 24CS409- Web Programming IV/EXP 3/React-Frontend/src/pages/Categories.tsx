import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import { fetchCategories } from '@/lib/events';
import type { Category } from '@/lib/types';

const categoryMeta: Record<string, { image: string; blurb: string }> = {
  'music-concerts': {
    image: 'https://images.pexels.com/photos/4218027/pexels-photo-4218027.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    blurb: 'Live shows, festivals and open-air concerts.',
  },
  sports: {
    image: 'https://images.pexels.com/photos/32471037/pexels-photo-32471037.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    blurb: 'Marathons, derbies and championships.',
  },
  technology: {
    image: 'https://images.pexels.com/photos/9275222/pexels-photo-9275222.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    blurb: 'Summits, hackathons and developer meetups.',
  },
  education: {
    image: 'https://images.pexels.com/photos/7942525/pexels-photo-7942525.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    blurb: 'Conferences, fairs and learning events.',
  },
  'food-festivals': {
    image: 'https://images.pexels.com/photos/10941231/pexels-photo-10941231.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    blurb: 'Street food markets, tastings and fairs.',
  },
  workshops: {
    image: 'https://images.pexels.com/photos/15141493/pexels-photo-15141493.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    blurb: 'Hands-on sessions to level up your skills.',
  },
  'cultural-events': {
    image: 'https://images.pexels.com/photos/39979066/pexels-photo-39979066.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    blurb: 'Art, film, dance and heritage celebrations.',
  },
};

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load categories'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-sans text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Event Categories</h1>
        <p className="mt-2 text-slate-400">Whatever you're into, there's an event for it. Pick a lane and explore.</p>
      </div>

      {loading ? (
        <Loading label="Loading categories…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const meta = categoryMeta[cat.slug];
            return (
              <Link
                key={cat.id}
                to={`/explore?category=${cat.slug}`}
                className="card group relative overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-400/40 hover:shadow-2xl hover:shadow-brand-600/20"
              >
                <div className="h-40 overflow-hidden">
                  <img
                    src={meta?.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <h2 className="font-sans text-lg font-semibold text-white group-hover:text-brand-300">{cat.name}</h2>
                  <p className="mt-1 text-sm text-slate-400">{meta?.blurb}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300">
                    Explore events <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
