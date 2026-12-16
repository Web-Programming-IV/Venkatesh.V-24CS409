import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import { fetchCategories, fetchEvents } from '@/lib/events';
import type { Category, EventRow, Profile } from '@/lib/types';
import { formatDate, toDateTimeInput } from '@/lib/format';

const emptyForm = {
  title: '',
  description: '',
  image_url: '',
  start_at: '',
  end_at: '',
  venue: '',
  address: '',
  city: '',
  latitude: '',
  longitude: '',
  organizer_name: '',
  organizer_email: '',
  seats_total: '100',
  is_featured: false,
  category_id: '',
};

type FormState = typeof emptyForm;

type FormErrors = Partial<Record<keyof FormState | 'form', string>>;

export default function AdminDashboard() {
  const { user, profile, isAdmin, loading: authLoading } = useAuth();

  const [events, setEvents] = useState<EventRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [attendeesOpen, setAttendeesOpen] = useState(false);
  const [attendees, setAttendees] = useState<Profile[]>([]);
  const [attendeesLoading, setAttendeesLoading] = useState(false);
  const [attendeeCounts, setAttendeeCounts] = useState<Record<string, number>>({});

  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      try {
        const [eventRows, cats] = await Promise.all([fetchEvents({ sort: 'newest' }), fetchCategories()]);
        setEvents(eventRows);
        setCategories(cats);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || events.length === 0) return;
    apiRequest<Record<string, number>>('/registrations/admin/counts')
      .then(setAttendeeCounts)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load registration counts'));
  }, [isAdmin, events]);

  const filteredEvents = useMemo(
    () =>
      events.filter((e) =>
        e.title.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [events, search]
  );

  if (authLoading) return <Loading label="Checking permissions…" />;

  if (!isAdmin)
    return (
      <div className="mx-auto flex max-w-md animate-fade-in flex-col items-center px-4 py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500/15 text-brand-300">
          <Lock className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-sans text-2xl font-bold text-white">Admin access only</h1>
        <p className="mt-2 text-sm text-slate-400">
          This dashboard is restricted to EventSpot organizers. If you believe you should have access, contact the
          team.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Back to home
        </Link>
      </div>
    );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (event: EventRow) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      description: event.description ?? '',
      image_url: event.image_url ?? '',
      start_at: toDateTimeInput(event.start_at),
      end_at: event.end_at ? toDateTimeInput(event.end_at) : '',
      venue: event.venue ?? '',
      address: event.address ?? '',
      city: event.city ?? '',
      latitude: event.latitude != null ? String(event.latitude) : '',
      longitude: event.longitude != null ? String(event.longitude) : '',
      organizer_name: event.organizer_name ?? '',
      organizer_email: event.organizer_email ?? '',
      seats_total: String(event.seats_total),
      is_featured: event.is_featured,
      category_id: event.category_id ?? '',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.description.trim()) next.description = 'Description is required';
    if (!form.start_at) next.start_at = 'Start date and time are required';
    if (!form.venue.trim()) next.venue = 'Venue is required';
    if (!form.city.trim()) next.city = 'City is required';
    if (!form.organizer_name.trim()) next.organizer_name = 'Organizer name is required';
    if (!form.seats_total || Number(form.seats_total) < 1) next.seats_total = 'Enter at least 1 seat';
    if (form.image_url && !/^https?:\/\//.test(form.image_url)) next.image_url = 'Image URL must start with http(s)://';
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const seats = Number(form.seats_total);
    const existing = editingId ? events.find((ev) => ev.id === editingId) : null;
    const registered = existing ? existing.seats_total - existing.seats_available : 0;
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim() || null,
      start_at: new Date(form.start_at).toISOString(),
      end_at: form.end_at ? new Date(form.end_at).toISOString() : null,
      venue: form.venue.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      latitude: form.latitude ? Number(form.latitude) : null,
      longitude: form.longitude ? Number(form.longitude) : null,
      organizer_name: form.organizer_name.trim(),
      organizer_email: form.organizer_email.trim() || null,
      seats_total: seats,
      seats_available: Math.max(seats - registered, 0),
      is_featured: form.is_featured,
      category_id: form.category_id || null,
    };

    try {
      const saved = editingId
        ? await apiRequest<EventRow>(`/admin/events/${encodeURIComponent(editingId)}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await apiRequest<EventRow>('/admin/events', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
      setEvents((prev) =>
        editingId ? prev.map((ev) => (ev.id === editingId ? saved : ev)) : [...prev, saved]
      );
      setModalOpen(false);
    } catch (err) {
      setFormErrors({ form: err instanceof Error ? err.message : 'Could not save the event.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this event? All registrations for it will be removed.')) return;
    setDeletingId(id);
    try {
      await apiRequest(`/admin/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the event.');
    } finally {
      setDeletingId(null);
    }
  };

  const openAttendees = async (eventId: string) => {
    setAttendeesOpen(true);
    setAttendeesLoading(true);
    try {
      setAttendees(await apiRequest<Profile[]>(`/registrations/admin/${encodeURIComponent(eventId)}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load event attendees.');
    } finally {
      setAttendeesLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-slate-400">
            Signed in as {profile?.full_name || user?.email} — manage events and attendees.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Event
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-slate-400">Total events</p>
          <p className="mt-1 font-sans text-3xl font-bold text-white">{events.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-400">Total registrations</p>
          <p className="mt-1 font-sans text-3xl font-bold text-white">
            {Object.values(attendeeCounts).reduce((a, b) => a + b, 0)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-400">Seats remaining</p>
          <p className="mt-1 font-sans text-3xl font-bold text-white">
            {events.reduce((sum, e) => sum + e.seats_available, 0)}
          </p>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="section-title">Manage events</h2>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events…"
            className="input-field pl-9"
          />
        </div>
      </div>

      {loading ? (
        <Loading label="Loading events…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filteredEvents.length === 0 ? (
        <ErrorState message="No events found. Add your first event to get started." />
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-5 py-4 font-semibold">Event</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">City</th>
                <th className="px-5 py-4 font-semibold">Seats</th>
                <th className="px-5 py-4 font-semibold">Registered</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((event) => (
                <tr key={event.id} className="border-b border-white/5 transition-colors hover:bg-white/5">
                  <td className="px-5 py-4">
                    <Link to={`/events/${event.id}`} className="font-medium text-white hover:text-brand-300">
                      {event.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">{event.categories?.name ?? 'General'}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-300">{formatDate(event.start_at)}</td>
                  <td className="px-5 py-4 text-slate-300">{event.city}</td>
                  <td className="px-5 py-4 text-slate-300">
                    {event.seats_available}/{event.seats_total}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => openAttendees(event.id)}
                      className="flex items-center gap-1.5 font-medium text-brand-300 hover:text-brand-200"
                    >
                      <Users className="h-4 w-4" /> {attendeeCounts[event.id] ?? 0}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(event)}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                        aria-label="Edit event"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        disabled={deletingId === event.id}
                        className="rounded-lg border border-red-400/30 bg-red-500/10 p-2 text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                        aria-label="Delete event"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Event form modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-navy-950/80 p-4 backdrop-blur-sm sm:p-8">
          <div className="card w-full max-w-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-xl font-bold text-white">
                {editingId ? 'Edit event' : 'Add new event'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
              {formErrors.form && (
                <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300 sm:col-span-2">
                  {formErrors.form}
                </div>
              )}
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Title *</span>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
                {formErrors.title && <p className="mt-1.5 text-xs text-red-400">{formErrors.title}</p>}
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Description *</span>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="input-field"
                />
                {formErrors.description && <p className="mt-1.5 text-xs text-red-400">{formErrors.description}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Category</span>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select a category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Image URL</span>
                <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://…" className="input-field" />
                {formErrors.image_url && <p className="mt-1.5 text-xs text-red-400">{formErrors.image_url}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300">
                  <CalendarDays className="h-3.5 w-3.5 text-brand-400" /> Starts *
                </span>
                <input
                  type="datetime-local"
                  value={form.start_at}
                  onChange={(e) => setForm({ ...form, start_at: e.target.value })}
                  className="input-field [color-scheme:dark]"
                />
                {formErrors.start_at && <p className="mt-1.5 text-xs text-red-400">{formErrors.start_at}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Ends</span>
                <input
                  type="datetime-local"
                  value={form.end_at}
                  onChange={(e) => setForm({ ...form, end_at: e.target.value })}
                  className="input-field [color-scheme:dark]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Venue *</span>
                <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="input-field" />
                {formErrors.venue && <p className="mt-1.5 text-xs text-red-400">{formErrors.venue}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Address</span>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">City *</span>
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" />
                {formErrors.city && <p className="mt-1.5 text-xs text-red-400">{formErrors.city}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Total seats *</span>
                <input
                  type="number"
                  min={1}
                  value={form.seats_total}
                  onChange={(e) => setForm({ ...form, seats_total: e.target.value })}
                  className="input-field"
                />
                {formErrors.seats_total && <p className="mt-1.5 text-xs text-red-400">{formErrors.seats_total}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Latitude</span>
                <input value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="37.7749" className="input-field" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Longitude</span>
                <input value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="-122.4194" className="input-field" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Organizer name *</span>
                <input value={form.organizer_name} onChange={(e) => setForm({ ...form, organizer_name: e.target.value })} className="input-field" />
                {formErrors.organizer_name && <p className="mt-1.5 text-xs text-red-400">{formErrors.organizer_name}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Organizer email</span>
                <input type="email" value={form.organizer_email} onChange={(e) => setForm({ ...form, organizer_email: e.target.value })} className="input-field" />
              </label>
              <label className="flex items-center gap-3 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="h-4 w-4 rounded border-white/20 bg-navy-900 accent-brand-500"
                />
                <span className="text-sm text-slate-300">Feature this event on the home page</span>
              </label>
              <div className="flex justify-end gap-3 sm:col-span-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendees modal */}
      {attendeesOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-navy-950/80 p-4 backdrop-blur-sm sm:p-8">
          <div className="card w-full max-w-lg p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-sans text-xl font-bold text-white">
                <Users className="h-5 w-5 text-brand-400" /> Registered users
              </h2>
              <button
                onClick={() => setAttendeesOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {attendeesLoading ? (
              <Loading label="Loading attendees…" />
            ) : attendees.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">No registrations for this event yet.</p>
            ) : (
              <ul className="mt-6 divide-y divide-white/5">
                {attendees.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white">
                      {(a.full_name || a.email || 'U').charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white">{a.full_name || 'Unnamed user'}</p>
                      <p className="text-xs text-slate-400">{a.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
