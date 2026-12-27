import { clearSession, useSession } from '../utils/session';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import sarvudayLogo from '../assets/sarvuday_logo.webp';
import { auth } from '../config/firebase';

const DashboardLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const userType = useSession()?.userType || 'normal_user';

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      console.error('Logout error', error);
    } finally {
      clearSession();
      navigate('/login');
    }
  };

  const patientNav = [
    { label: 'Dashboard', path: '/normal-user-dashboard', icon: 'dashboard' },
    { label: 'AI Companion', path: '/ai-chat', icon: 'smart_toy' },
    { label: 'Therapists', path: '/therapists', icon: 'calendar_month' },
    { label: 'Mood Tracker', path: '/mood-tracker', icon: 'mood' },
    { label: 'Daily Journal', path: '/journal', icon: 'edit_note' },
    { label: 'Exercises', path: '/exercises', icon: 'self_improvement' },
    { label: 'My Records', path: '/my-records', icon: 'assignment' },
    { label: 'Prescriptions', path: '/prescriptions', icon: 'medication' },
    { label: 'Insights', path: '/insights', icon: 'insights' },
    { label: 'Community', path: '/community', icon: 'forum' },
  ];

  const therapistNav = [
    { label: 'Patients', path: '/counsellor-dashboard', icon: 'group' },
    { label: 'Schedule', path: '/schedule', icon: 'calendar_today' },
    { label: 'Session Notes', path: '/therapist-notes', icon: 'edit_note' },
    { label: 'Prescriptions', path: '/prescriptions', icon: 'medication' },
    { label: 'Earnings', path: '/earnings', icon: 'payments' },
  ];

  const adminNav = [
    { label: 'Overview', path: '/admin-dashboard', icon: 'dashboard' },
    { label: 'Users', path: '/admin/users', icon: 'group' },
    { label: 'Verification', path: '/admin/therapist-verification', icon: 'verified_user' },
    { label: 'Moderation', path: '/admin/moderation', icon: 'gavel' },
    { label: 'Requests', path: '/admin/requests', icon: 'assignment' },
    { label: 'Guides CMS', path: '/admin/disorders', icon: 'auto_stories' },
    { label: 'Crisis logs', path: '/admin/crisis-logs', icon: 'warning' },
    { label: 'Analytics', path: '/admin/analytics', icon: 'analytics' },
    { label: 'Team', path: '/admin/team', icon: 'security' },
  ];

  let navItems = patientNav;
  if (userType === 'counsellor') navItems = therapistNav;
  if (userType === 'admin') navItems = adminNav;

  return (
    <div className="bg-[#F4F6F3] text-[#131B17] min-h-[100dvh] flex flex-col md:flex-row antialiased selection:bg-[#153227] selection:text-white">
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#153227] focus:text-white"
      >
        Skip to content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-[260px] h-screen flex-col p-5 border-r border-[#DCE2DA] bg-white sticky top-0 shrink-0 z-40">
        <div className="flex items-center pb-5 mb-5 border-b border-[#E9EDE7]">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F4F6F3] border border-[#DCE2DA] p-0.5 flex items-center justify-center overflow-hidden">
              <img
                src={sarvudayLogo}
                alt="SarvUday"
                width="32"
                height="32"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-[15px] tracking-[-0.02em] text-[#131B17] leading-tight">
                SarvUday
              </span>
              <span className="text-[11px] text-[#526058] capitalize leading-none mt-0.5">
                {userType.replace('_', ' ')}
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Workspace" className="flex flex-col gap-1 flex-grow overflow-y-auto pr-1">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/normal-user-dashboard' &&
                item.path !== '/counsellor-dashboard' &&
                item.path !== '/admin-dashboard' &&
                location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#153227] text-white shadow-subtle'
                    : 'text-[#526058] hover:text-[#131B17] hover:bg-[#ECEFE9]'
                }`}
              >
                <span
                  className="material-symbols-rounded text-[19px]"
                  aria-hidden="true"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-[#E9EDE7] space-y-1.5">
          <Link
            to="/emergency"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-[#FBEBEC] text-[#8A2424] border border-[#EFCFD1] hover:bg-[#F7DCDE] transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#9B2C2C]" aria-hidden="true" />
            <span>Urgent support</span>
          </Link>

          <Link
            to="/settings"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-[#526058] hover:text-[#131B17] hover:bg-[#ECEFE9] transition-colors"
          >
            <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
              settings
            </span>
            <span>Settings</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-[#526058] hover:text-[#8A2424] hover:bg-[#FBEBEC]/60 transition-colors text-left"
          >
            <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
              logout
            </span>
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main id="dashboard-content" className="flex-grow flex flex-col w-full min-h-[100dvh] min-w-0">
        <header className="sticky top-0 z-30 h-16 chrome-glass border-b border-[#DCE2DA] flex items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="md:hidden w-9 h-9 rounded-full border border-[#DCE2DA] bg-white text-[#131B17] flex items-center justify-center hover:bg-[#ECEFE9]"
              aria-label="Open navigation menu"
            >
              <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
            <span className="text-sm font-medium text-[#526058] hidden sm:inline-block">
              SarvUday Care Workspace
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/emergency"
              className="sm:hidden px-3 py-1 rounded-full text-xs font-medium bg-[#FBEBEC] text-[#8A2424] border border-[#EFCFD1]"
            >
              SOS
            </Link>

            <Link
              to="/notifications"
              className="w-9 h-9 rounded-full border border-[#DCE2DA] bg-white text-[#526058] hover:text-[#131B17] hover:bg-[#ECEFE9] flex items-center justify-center transition-colors"
              aria-label="Notifications"
            >
              <span className="material-symbols-rounded text-[19px]" aria-hidden="true">
                notifications
              </span>
            </Link>

            <Link
              to="/profile"
              aria-label="Open profile"
              className="w-9 h-9 rounded-full bg-[#153227] border border-[#153227] flex items-center justify-center text-xs font-semibold text-white hover:bg-[#1E4637] transition-colors"
            >
              {userType.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 z-50 bg-[#12271F]/35 backdrop-blur-sm overscroll-contain"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              className="w-[280px] h-full bg-white p-5 flex flex-col justify-between shadow-elevated border-r border-[#DCE2DA]"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E9EDE7]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#F4F6F3] border border-[#DCE2DA] p-0.5 flex items-center justify-center overflow-hidden">
                      <img
                        src={sarvudayLogo}
                        alt="SarvUday"
                        width="28"
                        height="28"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="font-semibold text-base text-[#131B17]">SarvUday</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1.5 rounded-full text-[#526058] hover:bg-[#ECEFE9]"
                  >
                    <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>

                <nav className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#131B17] hover:bg-[#ECEFE9]"
                    >
                      <span
                        className="material-symbols-rounded text-[19px] text-[#526058]"
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#E9EDE7] space-y-1.5">
                <Link
                  to="/settings"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#526058] hover:bg-[#ECEFE9]"
                >
                  <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
                    settings
                  </span>
                  <span>Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#8A2424] hover:bg-[#FBEBEC]"
                >
                  <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
                    logout
                  </span>
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex-grow p-4 sm:p-6 md:p-8 overflow-y-auto mb-16 md:mb-0">
          <div className="max-w-6xl mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Quick navigation"
        className="md:hidden fixed bottom-0 w-full z-40 chrome-glass border-t border-[#DCE2DA] flex justify-around items-center h-16 px-2"
      >
        {navItems.slice(0, 4).map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1 text-xs transition-colors ${
                isActive ? 'text-[#153227] font-semibold' : 'text-[#526058] hover:text-[#131B17]'
              }`}
            >
              <span
                className="material-symbols-rounded text-[20px]"
                aria-hidden="true"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {item.icon}
              </span>
              <span className="text-[11px] mt-0.5 truncate max-w-[74px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default DashboardLayout;
