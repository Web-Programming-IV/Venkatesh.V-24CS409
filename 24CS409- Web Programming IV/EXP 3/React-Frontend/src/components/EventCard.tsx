import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Users } from 'lucide-react';
import type { EventRow } from '@/lib/types';
import { formatDate, timeUntil } from '@/lib/format';

const categoryAccent: Record<string, string> = {
  'music-concerts': 'bg-pink-500/20 text-pink-300 border-pink-400/30',
  sports: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  technology: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
  education: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  'food-festivals': 'bg-orange-500/20 text-orange-300 border-orange-400/30',
  workshops: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
  'cultural-events': 'bg-rose-500/20 text-rose-300 border-rose-400/30',
};

export default function EventCard({ event }: { event: EventRow }) {
  const accent = categoryAccent[event.categories?.slug ?? ''] ?? 'bg-brand-500/20 text-brand-300 border-brand-400/30';
  const soldOut = event.seats_available <= 0;

  return (
    <Link
      to={`/events/${event.id}`}
      className="card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-400/40 hover:shadow-2xl hover:shadow-brand-600/20"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={event.image_url ?? '/placeholder.jpg'}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
        <span className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${accent}`}>
          {event.categories?.name ?? 'General'}
        </span>
        {soldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-red-500/90 px-2.5 py-1 text-[11px] font-semibold text-white">
            Sold out
          </span>
        )}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs font-medium text-slate-200">
          <CalendarDays className="h-3.5 w-3.5 text-brand-300" />
          {formatDate(event.start_at)}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-sans text-lg font-semibold leading-snug text-white transition-colors group-hover:text-brand-300">
          {event.title}
        </h3>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <MapPin className="h-4 w-4 shrink-0 text-brand-400" />
          <span className="truncate">
            {event.venue}
            {event.city ? `, ${event.city}` : ''}
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-3 text-xs">
          <span className="flex items-center gap-1.5 text-slate-400">
            <Users className="h-3.5 w-3.5 text-brand-400" />
            {soldOut ? 'No seats left' : `${event.seats_available} seats left`}
          </span>
          <span className="rounded-full bg-brand-500/15 px-2.5 py-1 font-semibold text-brand-300">
            {timeUntil(event.start_at)}
          </span>
        </div>
      </div>
    </Link>
  );
}
