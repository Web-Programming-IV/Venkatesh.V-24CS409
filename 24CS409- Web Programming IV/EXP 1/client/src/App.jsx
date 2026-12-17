import { useState } from 'react';
import './App.css';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    alert('Login page demo submitted. Authentication will be added in later experiments.');
  }

  return (
    <main className="page">
      <section className="card">
        <aside className="poster">
          <div className="brand">📍 EventSpot</div>
          <h1>
            Discover. Connect.
            <br />
            Your City.
          </h1>
          <p>
            Find local music festivals, tech workshops, sports meets, and unforgettable events happening near you.
          </p>
        </aside>

        <section className="form-area">
          <h2>Welcome Back!</h2>
          <p className="muted">Login to continue exploring local events</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <div className="password">
              <input
                id="password"
                type={show ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="show"
                onClick={() => setShow(!show)}
              >
                {show ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="options">
              <label className="remember">
                <input type="checkbox" /> Remember me
              </label>
              <a href="#forgot" onClick={(e) => e.preventDefault()}>
                Forgot password?
              </a>
            </div>

            <button className="submit" type="submit">
              LOGIN NOW →
            </button>
          </form>

          <p className="signup">
            Don&apos;t have an account?{' '}
            <a href="#signup" onClick={(e) => e.preventDefault()}>
              Sign Up
            </a>
          </p>
        </section>
      </section>
    </main>
  );
}
