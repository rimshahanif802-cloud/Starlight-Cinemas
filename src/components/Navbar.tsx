import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/chatbot', label: 'AI Assistant' },
  { to: '/services', label: 'MCP Services' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1120]/90 backdrop-blur-md border-b border-[#F8FAFC]/8">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-[#F8FAFC] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm"
        >
          <BrandMark className="w-6 h-6 shrink-0" />
          <span className="font-display text-lg font-semibold tracking-tight">Starlight Cinema</span>
        </Link>

        {/* Zone 2: Primary navigation links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm ${
                  isActive
                    ? 'text-[#D4AF37]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-[21px] h-[1.5px] bg-[#D4AF37] transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/chatbot"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#0B1120] bg-[#D4AF37] hover:bg-[#E5C76B] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120] focus-visible:ring-[#D4AF37]"
          >
            Book Tickets
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#F8FAFC] hover:text-[#D4AF37] border border-[#F8FAFC]/12 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#F8FAFC]/8 bg-[#0B1120]">
          <nav className="max-w-7xl mx-auto px-5 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-3 text-base font-medium rounded-md transition-colors ${
                    isActive
                      ? 'text-[#D4AF37] bg-[#111827]'
                      : 'text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#111827]/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/chatbot"
              className="mt-2 inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-[#0B1120] bg-[#D4AF37] hover:bg-[#E5C76B] rounded-md transition-colors"
            >
              Book Tickets
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
