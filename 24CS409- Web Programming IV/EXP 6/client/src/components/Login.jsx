import { useState } from 'react';
import { api } from '../services/api';

export default function Login({ onAuthenticated, onSwitch }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      onAuthenticated(await api.login({ email: email.trim(), password }));
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-panel">
      <p className="eyebrow">WELCOME BACK</p>
      <h1>Sign in to EventSpot</h1>
      <p className="muted">Sign in to publish and manage local events.</p>
      {error && <p className="notice error" role="alert">{error}</p>}
      <form className="auth-form" onSubmit={submit}>
        <label>
          <span>Email address</span>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button className="button button-primary button-wide" type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="auth-switch">New to EventSpot? <button onClick={onSwitch}>Create an account</button></p>
    </section>
  );
}
