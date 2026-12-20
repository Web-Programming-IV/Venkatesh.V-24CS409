import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { CalendarDays, LayoutDashboard, LogOut, Menu, Sparkles, Ticket, User, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore Events' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
    navigate('/');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/85 backdrop-blur-lg">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-600/40">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <span className="font-sans text-xl font-bold tracking-tight text-white">
            Event<span className="text-brand-400">Spot</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-brand-300 transition-colors hover:bg-white/5 hover:text-brand-200"
                >
                  <LayoutDashboard className="h-4 w-4" /> Admin
                </Link>
              )}
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white">
                  {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                </span>
                My Account
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary">
              <User className="h-4 w-4" /> Login
            </Link>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-navy-950/95 px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <>
                {isAdmin && (
                  <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                    </span>
                  </NavLink>
                )}
                <NavLink to="/profile" className={linkClass} onClick={() => setOpen(false)}>
                  <span className="flex items-center gap-2">
                    <Ticket className="h-4 w-4" /> My Registered Events
                  </span>
                </NavLink>
                <button
                  onClick={handleSignOut}
                  className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary mt-2" onClick={() => setOpen(false)}>
                <CalendarDays className="h-4 w-4" /> Login / Sign up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
