import { useState, type FormEvent } from 'react';
import { CheckCircle2, Heart, Mail, MapPin, Send, Sparkles, Users } from 'lucide-react';

export default function About() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'message', string>>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address';
    if (!form.message.trim()) next.message = 'Message is required';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSent(true);
  };

  return (
    <div className="animate-fade-in">
      <section className="bg-hero-radial">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <h1 className="font-sans text-4xl font-extrabold tracking-tight text-white sm:text-5xl">About EventSpot</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            We believe the best memories start with "want to go?" EventSpot connects people with the concerts,
            matches, expos and festivals happening right where they live.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { icon: Sparkles, title: 'Curated, not crowded', text: 'Every listing is reviewed so you only see real, upcoming events worth your time.' },
            { icon: MapPin, title: 'Truly local', text: 'Search by your city, see events on a map, and find what is happening near you.' },
            { icon: Heart, title: 'Free for event-goers', text: 'Creating an account and registering for events costs nothing. Show up and enjoy.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-7 text-center transition-colors hover:border-brand-400/40">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
                <Icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-sans text-lg font-semibold text-white">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        {/* Contact */}
        <div className="card p-8">
          <h2 className="section-title flex items-center gap-3">
            <Mail className="h-6 w-6 text-brand-400" /> Contact us
          </h2>
          {sent ? (
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              Thanks for reaching out! Our team will get back to you within two business days.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Name</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
                {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Email</span>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
                {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-300">Message</span>
                <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field" />
                {errors.message && <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>}
              </label>
              <button type="submit" className="btn-primary">
                <Send className="h-4 w-4" /> Send message
              </button>
            </form>
          )}
        </div>

        {/* Privacy */}
        <div className="card p-8">
          <h2 className="section-title flex items-center gap-3">
            <Users className="h-6 w-6 text-brand-400" /> Privacy policy
          </h2>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-400">
            <p>
              <strong className="text-slate-200">What we collect.</strong> When you create an account we store your
              name, email, city and the events you register for. Nothing else.
            </p>
            <p>
              <strong className="text-slate-200">How we use it.</strong> Your details are used only to manage your
              registrations and show nearby events. We never sell your data to third parties.
            </p>
            <p>
              <strong className="text-slate-200">Your control.</strong> You can cancel any registration at any time
              from your profile. Deleting your account removes your personal data from our systems.
            </p>
            <p>
              Questions about privacy? Use the contact form and we will answer within two business days.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
