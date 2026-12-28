import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Ticket, User, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useCinema } from '../context/CinemaContext';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, openAuthModal, signOutUser } = useCinema();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = location.pathname === '/' && !location.hash;
  const isMoviesActive =
    location.pathname.startsWith('/movies') || location.pathname.startsWith('/booking');
  const isAboutActive = location.hash === '#about';
  const isContactActive = location.hash === '#contact';

  const handleSectionLink = (hash: '#about' | '#contact' | '#now-showing') => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      navigate(`/${hash}`);
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-[13.5px] font-medium transition-colors ${
      active
        ? 'text-[#0D1F52] font-semibold after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-[3px] after:h-[2px] after:bg-[#0D1F52] after:rounded-full'
        : 'text-[#374151] hover:text-[#0D1F52]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/98 backdrop-blur-xs border-b border-[#E5E9F2] no-print">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        <Link
          to="/"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2451C6] rounded-md"
          onClick={() => setMobileMenuOpen(false)}
        >
          <BrandLogo variant="light" />
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
          <Link to="/" className={navLinkClass(isHome)}>
            Home
          </Link>
          <button
            type="button"
            onClick={() => {
              if (location.pathname === '/') {
                handleSectionLink('#now-showing');
              } else {
                navigate('/movies/the-secret-lives-of-baba-segis-wives');
              }
            }}
            className={`${navLinkClass(isMoviesActive)} cursor-pointer`}
          >
            Movies
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('#about')}
            className={`${navLinkClass(isAboutActive)} cursor-pointer`}
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('#contact')}
            className={`${navLinkClass(isContactActive)} cursor-pointer`}
          >
            Contact
          </button>
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {currentUser ? (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('bookings')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[7px] border border-[#D3DAE8] bg-white text-[#0D1F52] text-[13px] font-semibold hover:bg-[#F2F5FC] transition-colors cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" />
                My Bookings
              </button>
              <button
                type="button"
                onClick={() =>
                  currentUser.role === 'admin' ? navigate('/admin') : signOutUser()
                }
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[7px] bg-[#0D1F52] text-white text-[13px] font-semibold hover:bg-[#162D6E] transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                {currentUser.role === 'admin' ? 'Admin Panel' : currentUser.name.split(' ')[0]}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="px-4 py-2 rounded-[7px] border border-[#D3DAE8] bg-white text-[#0D1F52] text-[13px] font-semibold hover:bg-[#F2F5FC] hover:border-[#9EB0D4] transition-colors cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="px-4 py-2 rounded-[7px] bg-[#0D1F52] text-white text-[13px] font-semibold hover:bg-[#162D6E] transition-colors cursor-pointer shadow-xs"
              >
                Create Account
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg border border-[#E2E7F1] text-[#0D1F52] hover:bg-[#F2F5FC] transition-colors"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E5E9F2] px-5 pt-3 pb-5 shadow-md">
          <nav className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg text-[14px] font-medium ${
                isHome ? 'bg-[#EEF2FF] text-[#0D1F52] font-semibold' : 'text-[#374151]'
              }`}
            >
              Home
            </Link>
            <button
              type="button"
              onClick={() => handleSectionLink('#now-showing')}
              className={`text-left px-3 py-2.5 rounded-lg text-[14px] font-medium ${
                isMoviesActive ? 'bg-[#EEF2FF] text-[#0D1F52] font-semibold' : 'text-[#374151]'
              }`}
            >
              Movies
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#about')}
              className="text-left px-3 py-2.5 rounded-lg text-[14px] font-medium text-[#374151]"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#contact')}
              className="text-left px-3 py-2.5 rounded-lg text-[14px] font-medium text-[#374151]"
            >
              Contact
            </button>
          </nav>
          <div className="mt-4 pt-4 border-t border-[#E5E9F2] grid grid-cols-2 gap-2.5">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('bookings');
                  }}
                  className="py-2.5 rounded-[7px] border border-[#D3DAE8] text-[#0D1F52] text-[13px] font-semibold"
                >
                  My Bookings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOutUser();
                  }}
                  className="py-2.5 rounded-[7px] bg-[#0D1F52] text-white text-[13px] font-semibold"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signin');
                  }}
                  className="py-2.5 rounded-[7px] border border-[#D3DAE8] text-[#0D1F52] text-[13px] font-semibold"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signup');
                  }}
                  className="py-2.5 rounded-[7px] bg-[#0D1F52] text-white text-[13px] font-semibold"
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
