import { clearSession, getSession, profilePath } from '../../utils/session';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../../config/firebase';
import axiosInstance from '../../utils/axiosInstance';

const PROFILE_LINKS = [
  {
    to: '/settings',
    icon: 'settings',
    title: 'Settings',
    description: 'Manage your account preferences, reminders, and app controls.',
    iconTone: 'bg-[#E4EFE9] text-[#1A4232] border-[#C6DBD0]',
  },
  {
    to: '/privacy',
    icon: 'security',
    title: 'Privacy & Security',
    description: 'Review how your data, visibility, and session privacy are protected.',
    iconTone: 'bg-[#E6F0F4] text-[#1F4150] border-[#CADCE4]',
  },
  {
    to: '/contact-us',
    icon: 'help_center',
    title: 'Help & Support',
    description: 'Reach our support team for booking, account, or technical questions.',
    iconTone: 'bg-[#F4EFE4] text-[#5D4A22] border-[#E5DAC2]',
  },
];

const UserProfile = () => {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const endpoint = profilePath(getSession()?.userType);
        const response = await axiosInstance.get(endpoint);
        setProfileData(response.data);
      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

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

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading profile"
        className="flex flex-col items-center justify-center min-h-[50vh] gap-3"
      >
        <div
          className="w-8 h-8 rounded-full border-2 border-[#DCE2DA] border-t-[#153227] animate-spin"
          aria-hidden="true"
        />
        <span className="text-xs font-medium text-[#526058]">Loading profile…</span>
      </div>
    );
  }

  const userName = profileData?.name || 'User';
  const email = profileData?.email;
  const userType = (getSession()?.userType || 'normal_user').replace('_', ' ');
  const location = profileData?.city
    ? [profileData.city, profileData.country].filter(Boolean).join(', ')
    : 'Not specified';

  return (
    <div className="w-full space-y-6 pb-8">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#131B17]">Your profile</h1>
        <p className="text-sm text-[#526058] mt-1">
          Manage your personal details, account settings, and support options.
        </p>
      </header>

      {/* Hero Profile Card */}
      <section className="flex flex-col sm:flex-row items-center gap-6 bg-white p-6 sm:p-8 rounded-[24px] border border-[#DCE2DA] shadow-subtle">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-[#C6DBD0] bg-[#E4EFE9] text-[#153227] overflow-hidden flex items-center justify-center text-3xl sm:text-4xl font-semibold shrink-0">
          {profileData?.profile_pic ? (
            <img
              alt={`${userName} profile`}
              width="112"
              height="112"
              className="w-full h-full object-cover"
              src={profileData.profile_pic}
            />
          ) : (
            userName.charAt(0).toUpperCase()
          )}
        </div>

        <div className="text-center sm:text-left flex-grow min-w-0 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#131B17] truncate">
            {userName}
          </h2>
          {email && <p className="text-sm text-[#526058] truncate">{email}</p>}
          <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 items-center pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E4EFE9] text-[#1A4232] border border-[#C6DBD0] text-xs font-medium rounded-full capitalize">
              <span className="w-1.5 h-1.5 rounded-full bg-[#265341]" aria-hidden="true" />
              {userType}
            </span>
            <span className="text-xs text-[#526058] inline-flex items-center gap-1">
              <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
                location_on
              </span>
              {location}
            </span>
          </div>
        </div>

        <div className="w-full sm:w-auto shrink-0">
          <Link to="/profile/edit" className="btn-forest w-full sm:w-auto px-6 py-2.5">
            <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
              edit
            </span>
            <span>Edit Profile</span>
          </Link>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Account Options */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PROFILE_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col items-start justify-between p-6 bg-white rounded-2xl border border-[#DCE2DA] shadow-subtle hover-lift text-left h-full"
            >
              <div>
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${item.iconTone}`}
                >
                  <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
                    {item.icon}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#131B17] mb-1">{item.title}</h3>
                <p className="text-sm text-[#526058] leading-relaxed">{item.description}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#153227] group-hover:underline">
                Open
                <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                  chevron_right
                </span>
              </span>
            </Link>
          ))}

          {/* Logout Card */}
          <button
            type="button"
            onClick={handleLogout}
            className="group flex flex-col items-start justify-between p-6 bg-white rounded-2xl border border-[#EFCFD1] shadow-subtle hover:bg-[#FBEBEC]/40 transition-colors active:scale-[0.98] text-left h-full w-full"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#FBEBEC] text-[#8A2424] border border-[#EFCFD1] flex items-center justify-center mb-4">
                <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
                  logout
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#131B17] mb-1">Log Out</h3>
              <p className="text-sm text-[#526058] leading-relaxed">
                Safely sign out of your current session on this device.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#8A2424]">
              Sign out
              <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                arrow_forward
              </span>
            </span>
          </button>
        </div>

        {/* Right Sidebar (role-specific — no patient-only cards for counsellors/admins) */}
        <div className="space-y-4">
          {userType === 'counsellor' ? (
            <div className="p-6 bg-[#12271F] text-white rounded-2xl border border-[#1E3B2F] shadow-card space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DCE9E1]">
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  calendar_today
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">Practice controls</h3>
              <p className="text-sm text-[#D1DFD6] leading-relaxed">
                Keep your open slots current and manage patient prescriptions from one place.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to="/schedule"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#12271F] text-xs font-semibold hover:bg-[#E4EFE9] transition-colors"
                >
                  Manage schedule
                </Link>
                <Link
                  to="/prescriptions"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 border border-white/25 text-white text-xs font-medium hover:bg-white/20 transition-colors"
                >
                  Prescriptions
                </Link>
              </div>
            </div>
          ) : userType === 'admin' ? (
            <div className="p-6 bg-[#12271F] text-white rounded-2xl border border-[#1E3B2F] shadow-card space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DCE9E1]">
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  dashboard
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">Administration</h3>
              <p className="text-sm text-[#D1DFD6] leading-relaxed">
                Review users, counsellor verification requests, and moderation items.
              </p>
              <Link
                to="/admin-dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 mt-1 rounded-full bg-white text-[#12271F] text-xs font-semibold hover:bg-[#E4EFE9] transition-colors"
              >
                Open overview
              </Link>
            </div>
          ) : (
            <>
              <div className="p-6 bg-[#12271F] text-white rounded-2xl border border-[#1E3B2F] shadow-card relative overflow-hidden">
                <div className="relative z-10 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DCE9E1]">
                    <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                      air
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">Need a quiet break?</h3>
                  <p className="text-sm text-[#D1DFD6] leading-relaxed">
                    Take two minutes to slow your pulse with a guided breathwork session.
                  </p>
                  <Link
                    to="/meditation"
                    className="inline-flex items-center gap-2 px-4 py-2.5 mt-1 rounded-full bg-white text-[#12271F] text-xs font-semibold hover:bg-[#E4EFE9] active:scale-[0.97] transition-colors"
                  >
                    <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
                      play_arrow
                    </span>
                    <span>Open Breathwork</span>
                  </Link>
                </div>
              </div>

              <div className="p-6 bg-white rounded-2xl border border-[#DCE2DA] shadow-subtle space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#526058]">
                    Plan Status
                  </h3>
                  <span className="px-2.5 py-0.5 bg-[#E4EFE9] text-[#1A4232] border border-[#C6DBD0] rounded-full text-[11px] font-semibold">
                    FREE
                  </span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-[#E9EDE7]">
                  <span className="text-sm font-medium text-[#131B17]">SarvUday Basic</span>
                  <span className="text-sm font-semibold text-[#153227] tabular-nums">₹0/mo</span>
                </div>
                <Link to="/subscriptions" className="btn-secondary w-full text-xs py-2.5">
                  View Plans
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
