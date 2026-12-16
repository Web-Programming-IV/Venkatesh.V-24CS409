import { Link } from 'react-router-dom';
import { Github, Instagram, Mail, MapPin, Sparkles, Twitter, Youtube } from 'lucide-react';

const socials = [
  { icon: Twitter, label: 'Twitter' },
  { icon: Instagram, label: 'Instagram' },
  { icon: Youtube, label: 'YouTube' },
  { icon: Github, label: 'GitHub' },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-900/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <span className="font-sans text-xl font-bold text-white">
              Event<span className="text-brand-400">Spot</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Discover amazing events near you — concerts, sports, tech summits, festivals and workshops, all in one
            place.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-slate-300">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/about" className="text-slate-400 transition-colors hover:text-white">About Us</Link></li>
            <li><Link to="/about" className="text-slate-400 transition-colors hover:text-white">Contact</Link></li>
            <li><Link to="/about" className="text-slate-400 transition-colors hover:text-white">Privacy Policy</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-slate-300">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/explore" className="text-slate-400 transition-colors hover:text-white">All Events</Link></li>
            <li><Link to="/categories" className="text-slate-400 transition-colors hover:text-white">Categories</Link></li>
            <li><Link to="/login" className="text-slate-400 transition-colors hover:text-white">Login</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-slate-300">Stay in touch</h3>
          <p className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <Mail className="h-4 w-4 text-brand-400" /> hello@eventspot.app
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
            <MapPin className="h-4 w-4 text-brand-400" /> 480 Waterfront Drive, San Francisco
          </p>
          <div className="mt-5 flex gap-3">
            {socials.map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-all hover:border-brand-400/50 hover:bg-brand-600/20 hover:text-brand-300"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} EventSpot. All rights reserved.
      </div>
    </footer>
  );
}
