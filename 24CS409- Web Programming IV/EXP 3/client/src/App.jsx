import { useEffect, useState } from 'react';
import './App.css';

const SAMPLE_EVENTS = [
  {
    id: 1,
    title: 'Music Festival',
    category: 'Music',
    location: 'Chennai',
    date: '15 January 2027',
    description: 'Live indie bands, food stalls, and acoustic nights under the stars.',
  },
  {
    id: 2,
    title: 'Technology Workshop',
    category: 'Technology',
    location: 'Coimbatore',
    date: '20 January 2027',
    description: 'Hands-on MERN stack and AI developer bootcamp for builders.',
  },
  {
    id: 3,
    title: 'Sports Meet',
    category: 'Sports',
    location: 'Madurai',
    date: '25 January 2027',
    description: 'City-wide athletics, badminton, and 5K community marathon.',
  },
];

function EventCard({ event, onSelect }) {
  return (
    <article className="event-card">
      <span className="badge">{event.category}</span>
      <h3>{event.title}</h3>
      <p className="meta">Location: {event.location}</p>
      <p className="meta">Date: {event.date}</p>
      <button type="button" onClick={() => onSelect(event)}>
        View Details
      </button>
    </article>
  );
}

function LoginForm({ onClose }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setMessage(`Form submitted for ${email}. This is a frontend-only experiment.`);
  }

  return (
    <section className="login-section" id="login">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-head">
          <div>
            <h2>EventSpot Login</h2>
            <p>React component-based frontend</p>
          </div>
          {onClose && (
            <button type="button" className="close-btn" onClick={onClose}>
              ×
            </button>
          )}
        </div>
        <label htmlFor="exp3-email">Email</label>
        <input
          id="exp3-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="Email address"
        />
        <label htmlFor="exp3-password">Password</label>
        <input
          id="exp3-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="Password"
        />
        <button type="submit">Login</button>
        {message && <div className="message">{message}</div>}
      </form>
    </section>
  );
}

export default function App() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showLogin, setShowLogin] = useState(false);

  const categories = ['All', 'Music', 'Technology', 'Sports'];

  useEffect(() => {
    document.title = 'EventSpot - Local Event Finder';
  }, []);

  const filteredEvents = SAMPLE_EVENTS.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.location.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || event.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container">
      <nav className="navbar">
        <h2>📍 EventSpot</h2>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#events">Explore Events</a>
          <a href="#categories">Categories</a>
          <a
            href="#login"
            onClick={(e) => {
              e.preventDefault();
              setShowLogin((prev) => !prev);
            }}
          >
            {showLogin ? 'Close Login' : 'Login'}
          </a>
        </div>
      </nav>

      <section className="hero" id="home">
        <h1>Discover Amazing Events Near You</h1>
        <p>Find and explore exciting events in your city.</p>

        <div className="search-row">
          <input
            type="text"
            placeholder="Search events or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('events')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Explore Events
          </button>
        </div>
      </section>

      {showLogin && <LoginForm onClose={() => setShowLogin(false)} />}

      <section className="events" id="events">
        <h2>Upcoming Events</h2>

        <div className="categories" id="categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={selectedCategory === category ? 'cat active' : 'cat'}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="event-list">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onSelect={setSelectedEvent}
            />
          ))}
        </div>

        {filteredEvents.length === 0 && <p className="empty">No events found.</p>}

        {selectedEvent && (
          <div className="detail-banner">
            <strong>{selectedEvent.title}</strong> ({selectedEvent.category}) —{' '}
            {selectedEvent.location} on {selectedEvent.date}:{' '}
            {selectedEvent.description}
          </div>
        )}
      </section>

      <footer>
        <p>© 2027 EventSpot - Local Event Finder</p>
      </footer>
    </div>
  );
}
