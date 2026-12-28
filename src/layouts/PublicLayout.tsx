import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

interface PublicLayoutProps {
  children: ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const handleSectionJump = (id: string) => {
    setMobileOpen(false);
    if (isLanding) {
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F0] text-[#253B35]">
      <header className="sticky top-0 z-40 border-b border-[#DCE1DA]/90 bg-[#F6F6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-8 px-6 lg:px-8">
          {/* Zone 1: Brand wordmark */}
          <Link to="/" className="whitespace-nowrap shrink-0" aria-label="LaundryLoop Home">
            <BrandMark />
          </Link>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526861]"
          >
            {isLanding ? (
              <>
                <button
                  type="button"
                  onClick={() => handleSectionJump('how-it-works')}
                  className="hover:text-[#164E42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionJump('features')}
                  className="hover:text-[#164E42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Features
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionJump('benefits')}
                  className="hover:text-[#164E42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Benefits
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className="hover:text-[#164E42] transition-colors whitespace-nowrap shrink-0"
                >
                  Overview
                </Link>
                <Link
                  to="/register"
                  className="hover:text-[#164E42] transition-colors whitespace-nowrap shrink-0"
                >
                  Student Signup
                </Link>
              </>
            )}
            <Link
              to="/admin/login"
              className="hover:text-[#164E42] transition-colors whitespace-nowrap shrink-0"
            >
              Admin Portal
            </Link>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="hidden md:flex items-center shrink-0">
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl bg-[#164E42] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#103C33] whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="flex md:hidden h-10 w-10 items-center justify-center rounded-xl text-[#253B35] hover:bg-[#E8E8D8] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#DCE1DA] bg-white px-6 py-4 space-y-3">
            {isLanding && (
              <>
                <button
                  type="button"
                  onClick={() => handleSectionJump('how-it-works')}
                  className="block w-full text-left py-2 text-sm font-medium text-[#253B35] cursor-pointer"
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionJump('features')}
                  className="block w-full text-left py-2 text-sm font-medium text-[#253B35] cursor-pointer"
                >
                  Features
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionJump('benefits')}
                  className="block w-full text-left py-2 text-sm font-medium text-[#253B35] cursor-pointer"
                >
                  Benefits
                </button>
              </>
            )}
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-[#253B35]"
            >
              Create Account
            </Link>
            <Link
              to="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-[#253B35]"
            >
              Admin Portal
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-[#164E42] px-5 py-2.5 text-sm font-medium text-white"
            >
              Sign In
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#DCE1DA] bg-[#164E42] text-[#E8E8D8]">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <BrandMark inverted />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#CFE0D8]">
                Smart Laundry. Seamless Living. Built for residence halls to remove
                wait-time friction, track garment care clearly, and support water-conscious
                campus routines.
              </p>
              <p className="mt-4 text-xs text-[#9BB9AC]">
                Frontend demonstration using local sample data. Backend API endpoints are
                pre-configured via Axios for future MERN stack integration.
              </p>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-white">Student Access</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#CFE0D8]">
                <li>
                  <Link to="/register" className="hover:text-white transition-colors">
                    Register Account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Student Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/student/book" className="hover:text-white transition-colors">
                    Book a Laundry Slot
                  </Link>
                </li>
                <li>
                  <Link to="/student/eco" className="hover:text-white transition-colors">
                    Eco Impact Preview
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-white">Administration</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#CFE0D8]">
                <li>
                  <Link to="/admin/login" className="hover:text-white transition-colors">
                    Warden Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/admin/dashboard" className="hover:text-white transition-colors">
                    Operations Console
                  </Link>
                </li>
                <li>
                  <Link to="/admin/slots" className="hover:text-white transition-colors">
                    Slot Management
                  </Link>
                </li>
                <li>
                  <Link to="/admin/reports" className="hover:text-white transition-colors">
                    Usage Reports
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-[#B6CFC3] sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} LaundryLoop. Smart Hostel Laundry System.</span>
            <span>Cedar · Maple · Banyan · Teak Residence Halls</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
