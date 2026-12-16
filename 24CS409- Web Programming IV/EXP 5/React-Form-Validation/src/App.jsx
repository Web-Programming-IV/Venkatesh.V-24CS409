import { useState } from 'react';

const initialForm = { full_name: '', email: '', city: '', password: '', confirm: '' };

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '', form: '' }));
    setSuccess('');
  };

  const validate = () => {
    const next = {};
    if (!form.full_name.trim()) next.full_name = 'Full name is required.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.city.trim()) next.city = 'City is required.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    return next;
  };

  const submit = async (event) => {
    event.preventDefault();
    setSuccess('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          city: form.city.trim(),
          password: form.password,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Registration failed. Please try again.');
      setSuccess('Account created successfully. You can now sign in to EventSpot.');
      setForm(initialForm);
      setErrors({});
    } catch (error) {
      setErrors({
        form: error instanceof Error
          ? error.message
          : 'Could not reach the API. Check that the JWT authentication server is running.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, type = 'text', autoComplete = 'off') => (
    <label className="field" htmlFor={name}>
      <span>{label}</span>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={form[name]}
        onChange={update}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {errors[name] && <small id={`${name}-error`} role="alert">{errors[name]}</small>}
    </label>
  );

  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">EVENTSPOT · EXPERIMENT 5</p>
        <h1>Create your account</h1>
        <p className="intro">Form validation and API error handling with React.</p>
        {errors.form && <p className="notice error" role="alert">{errors.form}</p>}
        {success && <p className="notice success" role="status">{success}</p>}
        <form onSubmit={submit} noValidate>
          {field('full_name', 'Full name', 'text', 'name')}
          {field('email', 'Email address', 'email', 'email')}
          {field('city', 'City', 'text', 'address-level2')}
          {field('password', 'Password', 'password', 'new-password')}
          {field('confirm', 'Confirm password', 'password', 'new-password')}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Register'}
          </button>
        </form>
      </section>
    </main>
  );
}
