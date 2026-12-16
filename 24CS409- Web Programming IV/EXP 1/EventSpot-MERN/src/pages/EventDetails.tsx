import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  LogIn,
  Mail,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, ApiError } from '@/lib/api';
import { fetchEventById } from '@/lib/events';
import { formatDateRange, timeUntil } from '@/lib/format';
import type { EventRow } from '@/lib/types';

const eventIcon = L.divIcon({
  className: 'event-marker',
  html: `<span style="display:flex;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:linear-gradient(135deg,#a855f7,#7e22ce);border:2px solid rgba(255,255,255,0.7);box-shadow:0 4px 12px rgba(168,85,247,0.5);align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(45deg)"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></span>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -30],
});

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState<EventRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [registering, setRegistering] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [justRegistered, setJustRegistered] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        if (!id) throw new Error('Event not found');
        const data = await fetchEventById(id);
        if (mounted) {
          if (!data) setError('Event not found.');
          setEvent(data);
        }
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load event');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    apiRequest<{ registered: boolean }>(`/registrations/${encodeURIComponent(id)}/status`)
      .then(({ registered }) => setAlreadyRegistered(registered))
      .catch((err: unknown) => setRegisterError(err instanceof Error ? err.message : 'Could not check registration.'));
  }, [user, id]);

  const handleRegister = async () => {
    if (!id) {
      setRegisterError('Event not found.');
      return;
    }
    if (!user) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }
    setRegistering(true);
    setRegisterError(null);
    try {
      await apiRequest(`/registrations/${encodeURIComponent(id)}`, { method: 'POST' });
      setAlreadyRegistered(true);
      setJustRegistered(true);
      setEvent((prev) =>
        prev && prev.seats_available > 0 ? { ...prev, seats_available: prev.seats_available - 1 } : prev
      );
    } catch (err) {
      setRegisterError(
        err instanceof ApiError && err.status === 409 && err.message.includes('sold out')
          ? 'Sorry, this event just sold out.'
          : err instanceof Error ? err.message : 'Registration failed. Please try again.'
      );
      if (err instanceof ApiError && err.status === 409 && !err.message.includes('sold out')) {
        setAlreadyRegistered(true);
      }
    }
    setRegistering(false);
  };

  if (loading) return <Loading label="Loading event…" />;
  if (error || !event)
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <ErrorState message={error ?? 'Event not found.'} />
        <div className="text-center">
          <Link to="/explore" className="btn-secondary mt-4">
            <ArrowLeft className="h-4 w-4" /> Back to events
          </Link>
        </div>
      </div>
    );

  const soldOut = event.seats_available <= 0;
  const lat = event.latitude ? Number(event.latitude) : null;
  const lng = event.longitude ? Number(event.longitude) : null;

  return (
    <div className="animate-fade-in">
      <div className="relative h-64 overflow-hidden sm:h-80">
        <img src={event.image_url ?? ''} alt={event.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-navy-950/30" />
        <button
          onClick={() => navigate(-1)}
          className="absolute left-4 top-4 flex items-center gap-2 rounded-lg bg-navy-950/70 px-3 py-2 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-navy-950"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <span className="rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-300">
              {event.categories?.name ?? 'General'}
            </span>
            <h1 className="mt-4 font-sans text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {event.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-brand-400" />
                {formatDateRange(event.start_at, event.end_at)}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-400" />
                {timeUntil(event.start_at)}
              </span>
            </div>

            <div className="mt-8">
              <h2 className="font-sans text-xl font-semibold text-white">About this event</h2>
              <p className="mt-3 leading-relaxed text-slate-300">{event.description}</p>
            </div>

            <div className="mt-8">
              <h2 className="font-sans text-xl font-semibold text-white">Venue</h2>
              <div className="mt-3 flex items-start gap-3 text-slate-300">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                <div>
                  <p className="font-medium text-white">{event.venue}</p>
                  <p className="text-sm text-slate-400">
                    {event.address}
                    {event.address && event.city ? ', ' : ''}
                    {event.city}
                  </p>
                </div>
              </div>
              {lat !== null && lng !== null && (
                <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
                  <MapContainer
                    center={[lat, lng]}
                    zoom={14}
                    className="h-64 w-full"
                    scrollWheelZoom={false}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    />
                    <Marker position={[lat, lng]} icon={eventIcon} />
                    <Circle
                      center={[lat, lng]}
                      radius={800}
                      pathOptions={{ color: '#a855f7', fillColor: '#a855f7', fillOpacity: 0.08, weight: 1.5 }}
                    />
                    <Popup>{`${event.venue ?? ''} — ${event.title}`}</Popup>
                  </MapContainer>
                </div>
              )}
            </div>

            <div className="mt-8">
              <h2 className="font-sans text-xl font-semibold text-white">Organizer</h2>
              <div className="mt-3 flex items-start gap-3 text-slate-300">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                <div>
                  <p className="font-medium text-white">{event.organizer_name}</p>
                  {event.organizer_email && (
                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                      <Mail className="h-3.5 w-3.5" /> {event.organizer_email}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Registration sidebar */}
          <aside>
            <div className="card sticky top-24 p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-300">
                  <Users className="h-4 w-4 text-brand-400" /> Available seats
                </span>
                <span className={`font-bold ${soldOut ? 'text-red-400' : 'text-white'}`}>
                  {soldOut ? 'Sold out' : event.seats_available}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400 transition-all"
                  style={{
                    width: `${Math.min(100, Math.round(100 - (event.seats_available / Math.max(event.seats_total, 1)) * 100))}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">{event.seats_total} total seats</p>

              {justRegistered && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  You're registered! Find your ticket in My Registered Events.
                </div>
              )}
              {registerError && (
                <div className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {registerError}
                </div>
              )}

              <button
                onClick={handleRegister}
                disabled={registering || soldOut || alreadyRegistered}
                className="btn-primary mt-5 w-full"
              >
                {alreadyRegistered ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Registered
                  </>
                ) : soldOut ? (
                  'Sold out'
                ) : registering ? (
                  'Registering…'
                ) : user ? (
                  <>
                    <Ticket className="h-4 w-4" /> Register Now
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" /> Log in to register
                  </>
                )}
              </button>
              {alreadyRegistered && (
                <Link to="/profile" className="btn-secondary mt-3 w-full">
                  View my ticket
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
