import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, LogIn, MapPin, Ticket, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import EventCard from '@/components/EventCard';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import type { EventRegistration } from '@/lib/types';
import { formatDate } from '@/lib/format';

export default function Profile() {
  const { user, profile, isAdmin, loading: authLoading } = useAuth();
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    let mounted = true;
    apiRequest<EventRegistration[]>('/registrations/mine')
      .then((data) => {
        if (mounted) setRegistrations(data);
      })
      .catch(() => {
        if (mounted) setError('Could not load your registrations.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [user, authLoading]);

  const handleCancel = async (registrationId: string, eventId: string) => {
    setCancellingId(registrationId);
    try {
      await apiRequest(`/registrations/${encodeURIComponent(eventId)}`, { method: 'DELETE' });
      setRegistrations((prev) => prev.filter((r) => r.id !== registrationId));
    } catch {
      setError('Could not cancel the registration. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  if (authLoading) return <Loading label="Loading your account…" />;

  if (!user)
    return (
      <div className="mx-auto flex max-w-md animate-fade-in flex-col items-center px-4 py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500/15 text-brand-300">
          <LogIn className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-sans text-2xl font-bold text-white">Log in to view your profile</h1>
        <p className="mt-2 text-sm text-slate-400">Your registered events and tickets live here.</p>
        <Link to="/login" className="btn-primary mt-6">
          <LogIn className="h-4 w-4" /> Log in
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-10 sm:px-6 lg:px-8">
      <div className="card flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-5">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 font-sans text-2xl font-bold text-white">
            {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="font-sans text-2xl font-bold text-white">{profile?.full_name || 'EventSpot member'}</h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
              <User className="h-3.5 w-3.5" /> {user.email}
            </p>
            {profile?.city && (
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                <MapPin className="h-3.5 w-3.5" /> {profile.city}
              </p>
            )}
          </div>
        </div>
        {isAdmin && (
          <Link to="/admin" className="btn-secondary self-start sm:self-center">
            <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
          </Link>
        )}
      </div>

      <h2 className="section-title mt-12 flex items-center gap-3">
        <Ticket className="h-6 w-6 text-brand-400" /> My Registered Events
      </h2>

      {loading ? (
        <Loading label="Loading your events…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : registrations.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center p-12 text-center">
          <CalendarDays className="h-10 w-10 text-slate-500" />
          <p className="mt-4 text-slate-300">You haven't registered for any events yet.</p>
          <Link to="/explore" className="btn-primary mt-6">
            Explore events
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {registrations.map((reg) => {
            const event = reg.events;
            if (!event || typeof event === 'string') return null;
            return (
              <div key={reg.id} className="flex flex-col gap-3">
                <EventCard event={event} />
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>Registered {formatDate(reg.created_at)}</span>
                  <button
                    onClick={() => handleCancel(reg.id, event.id)}
                    disabled={cancellingId === reg.id}
                    className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-1.5 font-semibold text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                  >
                    {cancellingId === reg.id ? 'Cancelling…' : 'Cancel'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
