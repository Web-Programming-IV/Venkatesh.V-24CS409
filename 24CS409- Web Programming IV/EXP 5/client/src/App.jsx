import { useState } from 'react';
import './App.css';

const FIELDS = [
  { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Enter full name' },
  { name: 'email', label: 'Email Address', type: 'email', placeholder: 'Enter email address' },
  { name: 'password', label: 'Password', type: 'password', placeholder: 'Enter password' },
  { name: 'confirm', label: 'Confirm Password', type: 'password', placeholder: 'Re-enter password' },
];

export default function App() {
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  function validate() {
    const next = {};
    if (!values.name.trim()) next.name = 'Name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      next.email = 'Enter a valid email address';
    }
    if (values.password.length < 8) {
      next.password = 'Password must contain at least 8 characters';
    } else if (!/[A-Z]/.test(values.password)) {
      next.password = 'Password must include one uppercase letter';
    }
    if (values.password !== values.confirm) {
      next.confirm = 'Passwords do not match';
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    try {
      const next = validate();
      setErrors(next);
      if (Object.keys(next).length) {
        setMessage('Please correct the errors below.');
        return;
      }
      setMessage('Form validated successfully! (Demo; not connected to a server.)');
      setValues({ name: '', email: '', password: '', confirm: '' });
    } catch {
      setMessage('Something went wrong. Please try again.');
    }
  }

  return (
    <main className="page">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h1>📍 EventSpot</h1>
        <h2>Create Account</h2>
        <p>Form Validation &amp; Error Handling</p>

        {FIELDS.map((field) => (
          <div className="field" key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              placeholder={field.placeholder}
              value={values[field.name]}
              onChange={handleChange}
              aria-invalid={!!errors[field.name]}
            />
            {errors[field.name] && <small>{errors[field.name]}</small>}
          </div>
        ))}

        <button type="submit">VALIDATE &amp; CONTINUE</button>

        {message && (
          <div className={Object.keys(errors).length ? 'error' : 'success'}>
            {message}
          </div>
        )}
      </form>
    </main>
  );
}
