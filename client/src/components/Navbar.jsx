import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sparkles, LogIn, User } from 'lucide-react';
import CreditBadge from './CreditBadge';

export default function Navbar({ isAuthenticated = false, credits = 10, user = null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const publicLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ];

  const appLinks = [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Editor', to: '/editor/bg-remove' },
    { label: 'Library', to: '/library' },
    { label: 'Billing', to: '/billing' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-surface/80 backdrop-blur-xl">
      <div
        className={
          isAuthenticated
            ? 'grid h-[var(--navbar-h)] w-full grid-cols-[1fr_auto] items-center px-4 md:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-8'
            : 'mx-auto flex h-[var(--navbar-h)] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8'
        }
      >
        {/* Brand Logo (Left) */}
        <Link to="/" className="flex items-center gap-2.5 justify-self-start group">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-gradient shadow-glow transition-transform duration-200 group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-title-lg font-bold tracking-tight text-on-surface whitespace-nowrap">
            Pixel <span className="bg-brand-gradient bg-clip-text text-transparent">AI</span>
          </span>
        </Link>

        {/* Desktop Nav Links (Center) */}
        <nav className="hidden items-center justify-center gap-7 lg:flex">
          {isAuthenticated
            ? appLinks.map((item) => {
                const active = location.pathname.startsWith(item.to.split('/').slice(0, 2).join('/'));
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`whitespace-nowrap text-label-lg transition-colors ${
                      active ? 'text-white' : 'text-on-surface-variant hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })
            : publicLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap text-label-lg text-on-surface-variant transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 justify-self-end">
          {isAuthenticated ? (
            <>
              <CreditBadge credits={credits} className="whitespace-nowrap" />
              <Link
                to="/profile"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-outline bg-surface-container text-on-surface-variant transition-colors hover:border-primary/60 hover:text-white"
                aria-label="Profile"
              >
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name || 'User'} className="h-full w-full rounded-full object-cover" />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </Link>
            </>
          ) : (
            <div className="hidden items-center gap-3 lg:flex">
              <Link
                to="/login"
                className="rounded-md px-4 py-2 text-label-lg text-on-surface-variant transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/login"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md bg-brand-gradient px-4 py-2 text-label-lg font-semibold text-white shadow-glow transition-all duration-200 hover:brightness-110"
              >
                <LogIn className="h-4 w-4" />
                <span>Get Started Free</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-outline bg-surface-container text-on-surface lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-surface-container-low/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-3">
            {isAuthenticated
              ? appLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-sm px-3 py-2 text-body-md font-medium text-on-surface-variant hover:bg-surface-container-high hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))
              : publicLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-sm px-3 py-2 text-body-md font-medium text-on-surface-variant hover:bg-surface-container-high hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.08] pt-4">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <CreditBadge credits={credits} />
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="text-label-lg text-on-surface-variant hover:text-white"
                >
                  Profile
                </Link>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-gradient px-4 py-2.5 text-label-lg font-semibold text-white shadow-glow"
              >
                <LogIn className="h-4 w-4" />
                <span>Get Started Free</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
