export default function Navbar({ user, view, onNavigate, onLogout }) {
  return (
    <header className="site-header">
      <a className="brand" href="#home" onClick={(event) => {
        event.preventDefault();
        onNavigate('home');
      }}>
        <span className="brand-pin" aria-hidden="true">●</span>
        <span>EventSpot</span>
      </a>

      <nav className="main-nav" aria-label="Main navigation">
        <button className={view === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => onNavigate('home')}>
          Discover
        </button>
        {user ? (
          <>
            <span className="welcome-user">Hi, {user.name}</span>
            <button className="nav-link" onClick={onLogout}>Sign out</button>
          </>
        ) : (
          <>
            <button className={view === 'login' ? 'nav-link active' : 'nav-link'} onClick={() => onNavigate('login')}>
              Sign in
            </button>
            <button className="nav-cta" onClick={() => onNavigate('register')}>Create account</button>
          </>
        )}
      </nav>
    </header>
  );
}
