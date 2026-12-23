import { useState } from 'react';
import { api } from '../services/api';

export default function Register({ onAuthenticated, onSwitch }) {
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!values.name.trim()) {
      setError('Enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (values.password.length < 8 || new TextEncoder().encode(values.password).length > 72) {
      setError('Use a password of at least 8 characters and no more than 72 UTF-8 bytes.');
      return;
    }
    if (values.password !== values.confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { name, email, password } = values;
      onAuthenticated(await api.register({ name: name.trim(), email: email.trim(), password }));
    } catch (registrationError) {
      setError(registrationError instanceof Error ? registrationError.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-panel">
      <p className="eyebrow">JOIN YOUR LOCAL COMMUNITY</p>
      <h1>Create an account</h1>
      <p className="muted">An account lets you publish and manage event listings.</p>
      {error && <p className="notice error" role="alert">{error}</p>}
      <form className="auth-form" onSubmit={submit}>
        <label>
          <span>Full name</span>
          <input name="name" autoComplete="name" maxLength="80" value={values.name} onChange={update} required />
        </label>
        <label>
          <span>Email address</span>
          <input name="email" type="email" autoComplete="email" value={values.email} onChange={update} required />
        </label>
        <label>
          <span>Password</span>
          <input name="password" type="password" autoComplete="new-password" value={values.password} onChange={update} required />
        </label>
        <label>
          <span>Confirm password</span>
          <input name="confirm" type="password" autoComplete="new-password" value={values.confirm} onChange={update} required />
        </label>
        <button className="button button-primary button-wide" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="auth-switch">Already registered? <button onClick={onSwitch}>Sign in</button></p>
    </section>
  );
}
