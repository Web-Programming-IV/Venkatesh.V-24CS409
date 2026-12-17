import { useState } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('login');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [profile, setProfile] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('Please wait...');
    setIsError(false);

    const payload =
      mode === 'register' ? { name, email, password } : { email, password };

    try {
      const response = await fetch(`${API_BASE}/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Request failed');

      if (mode === 'login' && data.token) {
        localStorage.setItem('eventspot_token', data.token);
      }
      setMessage(data.message);
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
    }
  }

  async function handleFetchProfile() {
    const token = localStorage.getItem('eventspot_token');
    if (!token) {
      setIsError(true);
      setMessage('Please login first to obtain a JWT token.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unauthorized');
      setProfile(data.user);
      setIsError(false);
      setMessage(data.message);
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
    }
  }

  return (
    <main className="page">
      <form className="box" onSubmit={handleSubmit}>
        <h1>📍 EventSpot</h1>
        <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        <p>JWT Authentication</p>

        {mode === 'register' && (
          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (minimum 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        <button type="submit">{mode === 'login' ? 'LOGIN' : 'REGISTER'}</button>

        <button
          type="button"
          className="switch"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setMessage('');
            setIsError(false);
            setProfile(null);
          }}
        >
          {mode === 'login'
            ? 'Need an account? Register'
            : 'Already registered? Login'}
        </button>

        <button
          type="button"
          className="switch"
          onClick={handleFetchProfile}
        >
          Verify Protected Profile
        </button>

        {message && (
          <div className={isError ? 'message error' : 'message'}>{message}</div>
        )}

        {profile && (
          <div className="profile-box">
            <strong>{profile.name}</strong> ({profile.email})
          </div>
        )}
      </form>
    </main>
  );
}
