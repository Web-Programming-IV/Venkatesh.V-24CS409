import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg animate-fade-in flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-300">
        <Compass className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-sans text-3xl font-extrabold text-white">Page not found</h1>
      <p className="mt-3 text-slate-400">
        The page you're looking for doesn't exist or may have moved. Let's get you back to the events.
      </p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4" /> Go home
        </Link>
        <Link to="/explore" className="btn-secondary">
          Explore events
        </Link>
      </div>
    </div>
  );
}
