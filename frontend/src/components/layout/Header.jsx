import { dashboardPath, useSession } from '../../utils/session';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import sarvudayLogo from '../../assets/sarvuday_logo.webp';

const navLinks = [
  { label: 'Therapists', path: '/therapists' },
  { label: 'AI Companion', path: '/ai-chat' },
  { label: 'Track Mood', path: '/mood-tracker' },
  { label: 'Assessments', path: '/assessments' },
  { label: 'Community', path: '/community' },
];

const Header = () => {
  const session = useSession();
  const location = useLocation();
  const isLoggedIn = !!session;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full chrome-glass border-b border-[#DCE2DA]/90">
      <div className="max-w-[1240px] mx-auto h-[68px] px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-white border border-[#DCE2DA] p-1 flex items-center justify-center shadow-subtle overflow-hidden transition-transform duration-200 ease-out group-hover:scale-[1.04]">
            <img
              src={sarvudayLogo}
              alt="SarvUday"
              width="36"
              height="36"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-semibold text-[17px] tracking-[-0.025em] text-[#131B17] leading-none">
            SarvUday
          </span>
        </Link>

        {/* Desktop Pill Nav */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-0.5 bg-white/75 border border-[#DCE2DA]/90 rounded-full p-1 shadow-subtle"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `px-3.5 py-1.5 text-[13.5px] rounded-full font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#153227] text-white'
                    : 'text-[#526058] hover:text-[#131B17] hover:bg-[#ECEFE9]/80'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <Link
            to="/emergency"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap bg-[#FBEBEC] text-[#8A2424] border border-[#EFCFD1] hover:bg-[#F7DCDE] transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#9B2C2C]" aria-hidden="true" />
            24/7 Crisis Help
          </Link>

          {isLoggedIn ? (
            <Link
              to={dashboardPath(session?.userType)}
              className="btn-forest btn-forest-icon text-[13px] group"
            >
              <span>Dashboard</span>
              <span className="btn-icon-circle bg-white/15">
                <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                  arrow_forward
                </span>
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/login"
                className="px-3 py-2 text-[13.5px] font-medium whitespace-nowrap text-[#526058] hover:text-[#131B17] transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="btn-forest px-4 py-2.5 text-[13px] sm:text-[13.5px]"
              >
                Get Started
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-9 h-9 rounded-full border border-[#DCE2DA] bg-white text-[#131B17] flex items-center justify-center hover:bg-[#ECEFE9] active:scale-[0.96] transition-colors"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden border-t border-[#DCE2DA] bg-[#F4F6F3] px-4 pt-3 pb-5 space-y-3 shadow-elevated drawer-reveal overscroll-contain"
          role="dialog"
          aria-label="Navigation menu"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 text-[15px] rounded-xl font-medium flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-[#153227] text-white'
                      : 'text-[#131B17] hover:bg-[#E4E9E1]/80'
                  }`
                }
              >
                <span>{link.label}</span>
                <span
                  className="material-symbols-rounded text-[18px] opacity-60"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#DCE2DA] flex flex-col gap-2.5">
            <Link
              to="/emergency"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-sm font-medium bg-[#FBEBEC] text-[#8A2424] border border-[#EFCFD1]"
            >
              <span className="w-2 h-2 rounded-full bg-[#9B2C2C]" aria-hidden="true" />
              24/7 Crisis Support Lifeline
            </Link>

            {!isLoggedIn && (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-medium rounded-full border border-[#DCE2DA] bg-white text-[#131B17]"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-medium rounded-full bg-[#153227] text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
