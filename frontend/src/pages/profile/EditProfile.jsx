import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axiosInstance from '../../utils/axiosInstance';
import { profilePath, useSession } from '../../utils/session';

const EditProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone_number: '',
    bio: '',
  });

  const userType = useSession()?.userType;
  const endpoint = profilePath(userType);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(endpoint);
      setProfileData({
        name: res.data.name || '',
        email: res.data.email || '',
        phone_number: res.data.phone_number || '',
        bio: res.data.bio || '',
      });
    } catch (err) {
      console.error('Failed to load profile', err);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    try {
      setSaving(true);
      const payload = new FormData();
      for (const key of ['name', 'phone_number', 'bio']) {
        payload.append(key, profileData[key] || '');
      }
      await axiosInstance.patch(endpoint, payload);
      toast.success('Profile updated.');
      navigate('/profile');
    } catch (err) {
      console.error('Failed to update profile', err);
    } finally {
      setSaving(false);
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

  return (
    <div className="max-w-3xl mx-auto w-full space-y-6 pb-8">
      <header className="space-y-1">
        <Link
          to="/profile"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#526058] hover:text-[#153227] mb-2"
        >
          <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
            arrow_back
          </span>
          Back to profile
        </Link>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#131B17]">Edit profile</h1>
        <p className="text-sm text-[#526058]">
          Keep your contact information accurate so appointments and updates reach you.
        </p>
      </header>

      <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-6 sm:p-10 shadow-subtle">
        <div className="flex items-center gap-4 pb-6 mb-6 border-b border-[#E9EDE7]">
          <div className="w-20 h-20 rounded-full border border-[#C6DBD0] bg-[#E4EFE9] text-[#153227] flex items-center justify-center text-2xl font-semibold shrink-0">
            {profileData.name ? profileData.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-base font-semibold text-[#131B17] truncate">
              {profileData.name || 'Your account'}
            </p>
            <p className="text-xs text-[#526058] truncate">{profileData.email}</p>
          </div>
        </div>

        <form className="space-y-5" onSubmit={handleSave}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#131B17] block" htmlFor="full-name">
                Full Name
              </label>
              <input
                id="full-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="input-field h-11"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#131B17] block" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                disabled
                className="input-field h-11 bg-[#ECEFE9] text-[#526058] cursor-not-allowed"
                value={profileData.email}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#131B17] block" htmlFor="phone">
              Phone Number
            </label>
            <input
              id="phone"
              name="phone_number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+91 9876543210…"
              className="input-field h-11 sm:max-w-sm"
              value={profileData.phone_number}
              onChange={(e) =>
                setProfileData({
                  ...profileData,
                  phone_number: e.target.value,
                })
              }
            />
          </div>

          {userType === 'counsellor' && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-[#131B17] block" htmlFor="bio">
                  Bio
                </label>
                <span className="text-xs text-[#526058] tabular-nums">
                  {profileData.bio?.length || 0} / 300
                </span>
              </div>
              <textarea
                id="bio"
                name="bio"
                rows="4"
                maxLength="300"
                className="input-field resize-none"
                value={profileData.bio}
                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                placeholder="Share a brief overview of your practice…"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E9EDE7]">
            <button type="submit" disabled={saving} className="btn-forest px-6 py-2.5">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="btn-secondary px-6 py-2.5"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
