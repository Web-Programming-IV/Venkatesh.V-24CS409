import { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import EventCard from './components/EventCard.jsx';
import EventForm from './components/EventForm.jsx';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import { api, ApiError, clearToken, getToken, setToken } from './services/api.js';

export default function App() {
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState('');
  const [view, setView] = useState('home');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  async function loadEvents() {
    setLoadingEvents(true);
    setEventsError('');
    try {
      const result = await api.getEvents();
      setEvents(result.events);
    } catch (error) {
      setEventsError(error instanceof Error ? error.message : 'Could not load events.');
    } finally {
      setLoadingEvents(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    let active = true;
    if (!getToken()) {
      setAuthLoading(false);
      return () => {
        active = false;
      };
    }

    api.profile()
      .then(({ user: profile }) => {
        if (active) setUser(profile);
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          clearToken();
          setUser(null);
          return;
        }
        setNotice({ kind: 'error', text: error.message || 'Could not restore your sign-in.' });
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => [...new Set(events.map((event) => event.category))].sort((a, b) => a.localeCompare(b)),
    [events],
  );
  const locations = useMemo(
    () => [...new Set(events.map((event) => event.location))].sort((a, b) => a.localeCompare(b)),
    [events],
  );
  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchesSearch = !term || `${event.title} ${event.description}`.toLowerCase().includes(term);
      return matchesSearch &&
        (!category || event.category === category) &&
        (!location || event.location === location);
    });
  }, [events, search, category, location]);

  function handleAuthenticated(result) {
    setToken(result.token);
    setUser(result.user);
    setView('home');
    setNotice({ kind: 'success', text: `Welcome, ${result.user.name}.` });
  }

  function handleLogout() {
    clearToken();
    setUser(null);
    setNotice({ kind: 'success', text: 'You have signed out.' });
  }

  async function saveEvent(values) {
    const result = editingEvent
      ? await api.updateEvent(editingEvent.id, values)
      : await api.createEvent(values);

    setEvents((current) => {
      const next = editingEvent
        ? current.map((event) => event.id === result.event.id ? result.event : event)
        : [...current, result.event];
      return next.sort((a, b) => a.date.localeCompare(b.date));
    });
    setShowForm(false);
    setEditingEvent(null);
    setNotice({
      kind: 'success',
      text: editingEvent ? 'Event updated successfully.' : 'Event published successfully.',
    });
  }

  async function deleteEvent(event) {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    try {
      await api.deleteEvent(event.id);
      setEvents((current) => current.filter((item) => item.id !== event.id));
      setSelectedEvent((current) => current?.id === event.id ? null : current);
      setNotice({ kind: 'success', text: 'Event deleted successfully.' });
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : 'Could not delete the event.' });
    }
  }

  function startEditing(event) {
    setEditingEvent(event);
    setShowForm(true);
    setSelectedEvent(null);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startCreating() {
    setEditingEvent(null);
    setShowForm(true);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app-shell" id="home">
      <Navbar user={user} view={view} onNavigate={setView} onLogout={handleLogout} />
      {view === 'login' ? (
        <main className="auth-page">
          <Login onAuthenticated={handleAuthenticated} onSwitch={() => setView('register')} />
        </main>
      ) : view === 'register' ? (
        <main className="auth-page">
          <Register onAuthenticated={handleAuthenticated} onSwitch={() => setView('login')} />
        </main>
      ) : (
        <main>
          <section className="hero">
            <div className="hero-orb hero-orb-one" aria-hidden="true" />
            <div className="hero-orb hero-orb-two" aria-hidden="true" />
            <div className="hero-content">
              <p className="eyebrow">EVENTSPOT · LOCAL EVENT FINDER</p>
              <h1>Discover Amazing Events <span>Near You</span></h1>
              <p className="hero-copy">
                Find gatherings, festivals and experiences in your city — all powered by live event listings.
              </p>
              <a className="button button-primary hero-link" href="#events">Explore events <span aria-hidden="true">↓</span></a>
            </div>
          </section>

          <section className="content-section" id="events">
            {notice && <p className={`notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.text}</p>}
            {showForm && user && (
              <EventForm
                key={editingEvent?.id || 'new-event'}
                event={editingEvent}
                onSave={saveEvent}
                onCancel={() => {
                  setShowForm(false);
                  setEditingEvent(null);
                }}
              />
            )}

            <div className="section-heading">
              <div>
                <p className="eyebrow">FIND YOUR NEXT EXPERIENCE</p>
                <h2>Upcoming events</h2>
              </div>
              {user && !showForm && (
                <button className="button button-primary" onClick={startCreating}>＋ Create event</button>
              )}
            </div>

            <div className="filters" aria-label="Filter events">
              <label className="search-field">
                <span className="sr-only">Search events</span>
                <span aria-hidden="true">⌕</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events…" />
              </label>
              <label>
                <span className="sr-only">Filter by category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  <option value="">All categories</option>
                  {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by location</span>
                <select value={location} onChange={(event) => setLocation(event.target.value)}>
                  <option value="">All locations</option>
                  {locations.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>

            {loadingEvents ? (
              <div className="loading-state" role="status"><span className="spinner" /> Loading events from MongoDB…</div>
            ) : eventsError ? (
              <div className="empty-state error-state" role="alert">
                <h3>Events are unavailable right now</h3>
                <p>{eventsError}</p>
                <button className="button button-secondary" onClick={loadEvents}>Try again</button>
              </div>
            ) : events.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">✦</span>
                <h3>No events have been added yet</h3>
                <p>Event listings are loaded from the EventSpot database. Sign in to publish the first one.</p>
                {!user && <button className="button button-secondary" onClick={() => setView('register')}>Create an account</button>}
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="empty-state">
                <h3>No matching events</h3>
                <p>Try changing the search text or filters.</p>
              </div>
            ) : (
              <div className="event-grid">
                {filteredEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    canManage={Boolean(user) && !authLoading}
                    onView={setSelectedEvent}
                    onEdit={startEditing}
                    onDelete={deleteEvent}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} EventSpot — Local Event Finder</span>
        <span>EXP 6 · React + Express + MongoDB</span>
      </footer>

      {selectedEvent && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedEvent(null);
        }}>
          <section className="details-modal" role="dialog" aria-modal="true" aria-labelledby="details-title">
            <button className="icon-button modal-close" onClick={() => setSelectedEvent(null)} aria-label="Close event details">×</button>
            <span className="category-pill">{selectedEvent.category}</span>
            <h2 id="details-title">{selectedEvent.title}</h2>
            <p className="event-location">{selectedEvent.location} · {selectedEvent.date}</p>
            <p>{selectedEvent.description}</p>
            {user && (
              <div className="form-actions">
                <button className="button button-primary" onClick={() => startEditing(selectedEvent)}>Edit event</button>
                <button className="button button-danger" onClick={() => deleteEvent(selectedEvent)}>Delete event</button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
