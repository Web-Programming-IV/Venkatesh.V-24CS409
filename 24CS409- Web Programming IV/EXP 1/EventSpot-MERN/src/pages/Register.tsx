import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Mail, MapPin, User, UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/lib/api';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signUp } = useAuth();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [form, setForm] = useState({ fullName: '', email: '', city: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form | 'form', string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next: typeof errors = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address';
    if (!form.city.trim()) next.city = 'City is required';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 8) next.password = 'Use at least 8 characters';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await signUp({
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        password: form.password,
      });
      navigate(from, { replace: true });
    } catch (error) {
      setErrors({
        form: error instanceof ApiError && error.status === 409
          ? 'An account with this email already exists. Try logging in.'
          : error instanceof Error ? error.message : 'Could not create your account. Please try again shortly.',
      });
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] animate-fade-in items-center justify-center px-4 py-14">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-sans text-2xl font-bold text-white">Create your account</h1>
        <p className="mt-2 text-sm text-slate-400">Join EventSpot to register for events in seconds.</p>

        {errors.form && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {errors.form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">Full name</span>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
              <input value={form.fullName} onChange={set('fullName')} placeholder="Alex Morgan" className="input-field pl-9" />
            </div>
            {errors.fullName && <p className="mt-1.5 text-xs text-red-400">{errors.fullName}</p>}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">Email</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
              <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" className="input-field pl-9" />
            </div>
            {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">City</span>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
              <input value={form.city} onChange={set('city')} placeholder="San Francisco" className="input-field pl-9" />
            </div>
            {errors.city && <p className="mt-1.5 text-xs text-red-400">{errors.city}</p>}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">Password</span>
            <input type="password" value={form.password} onChange={set('password')} placeholder="At least 8 characters" className="input-field" />
            {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password}</p>}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">Confirm password</span>
            <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" className="input-field" />
            {errors.confirm && <p className="mt-1.5 text-xs text-red-400">{errors.confirm}</p>}
          </label>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <UserPlus className="h-4 w-4" /> {submitting ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" state={{ from }} className="font-semibold text-brand-300 hover:text-brand-200">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
