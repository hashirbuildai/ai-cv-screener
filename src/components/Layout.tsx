import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useRouter } from '../utils/router';

interface PublicLayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
  stickyCta?: React.ReactNode;
}

export function PublicLayout({ children, hideFooter = false, stickyCta }: PublicLayoutProps) {
  const { pathname, navigate } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleHowItWorks = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    if (pathname === '/') {
      const el = document.getElementById('how-it-works');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/#how-it-works');
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#060B16] text-slate-100 overflow-x-clip">
      {/* Strict 3-zone top bar — zero admin links anywhere */}
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-[#060B16]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-6xl h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single text wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
          >
            HireFlow AI
          </Link>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <Link
              to="/"
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                pathname === '/'
                  ? 'text-white border-emerald-400'
                  : 'border-transparent hover:text-white hover:border-slate-600'
              }`}
            >
              Home
            </Link>
            <Link
              to="/jobs"
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                pathname.startsWith('/jobs')
                  ? 'text-white border-emerald-400'
                  : 'border-transparent hover:text-white hover:border-slate-600'
              }`}
            >
              Open Roles
            </Link>
            <a
              href="/#how-it-works"
              onClick={handleHowItWorks}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-white hover:border-slate-600 transition-colors"
            >
              How It Works
            </a>
          </nav>

          {/* Zone 3: 1 primary action (plus mobile menu toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/apply"
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Screen My CV
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-slate-200 hover:bg-slate-800/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {menuOpen && (
          <div className="md:hidden bg-[#0A1120] border-b border-slate-800 px-4 py-4 shadow-2xl">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <Link
                to="/"
                className="min-h-[44px] px-3 flex items-center rounded-lg text-base font-medium text-slate-100 hover:bg-slate-800/70"
              >
                Home
              </Link>
              <Link
                to="/jobs"
                className="min-h-[44px] px-3 flex items-center rounded-lg text-base font-medium text-slate-100 hover:bg-slate-800/70"
              >
                Open Roles
              </Link>
              <a
                href="/#how-it-works"
                onClick={handleHowItWorks}
                className="min-h-[44px] px-3 flex items-center rounded-lg text-base font-medium text-slate-100 hover:bg-slate-800/70"
              >
                How It Works
              </a>
              <Link
                to="/apply"
                className="mt-2 min-h-[48px] px-4 flex items-center justify-center rounded-xl bg-emerald-500 text-slate-950 font-semibold text-base"
              >
                Screen My CV
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className={`flex-1 ${stickyCta ? 'pb-20 md:pb-0' : ''}`}>{children}</main>

      {!hideFooter && (
        <footer className="border-t border-slate-800/80 bg-[#050912]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <Link to="/" className="font-display text-base font-bold text-white tracking-tight">
                  HireFlow AI
                </Link>
                <p className="mt-1.5 text-sm text-slate-400">
                  AI CV screening and automated interview scheduling for hiring teams in Pakistan.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-400">
                <Link to="/" className="hover:text-white transition-colors min-h-[44px] inline-flex items-center">
                  Home
                </Link>
                <Link to="/jobs" className="hover:text-white transition-colors min-h-[44px] inline-flex items-center">
                  Open Roles
                </Link>
                <Link to="/apply" className="hover:text-white transition-colors min-h-[44px] inline-flex items-center">
                  Screen My CV
                </Link>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
              <span>© {new Date().getFullYear()} HireFlow AI. Lahore · Karachi · Islamabad · Faisalabad.</span>
              <span>localStorage demo</span>
            </div>
          </div>
        </footer>
      )}

      {stickyCta}
    </div>
  );
}
