import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  sendEmailVerification,
  signInWithPhoneNumber,
} from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import sarvudayLogo from '../../assets/sarvuday_logo.webp';
import therapySpace from '../../assets/therapy-space.webp';
import { auth } from '../../config/firebase';
import axiosInstance from '../../utils/axiosInstance';

const Register = () => {
  const navigate = useNavigate();

  const [registerMethod, setRegisterMethod] = useState('email');
  const [formData, setFormData] = useState({
    user_type: 'normal_user',
    name: '',
    email: '',
    phone_number: '',
    password: '',
    gender: 'other',
    terms_accepted: false,
    privacy_policy_accepted: false,
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const recaptchaVerifierRef = useRef(null);
  const recaptchaContainerRef = useRef(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  useEffect(() => {
    return () => {
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    };
  }, []);

  const getRecaptchaVerifier = () => {
    if (!recaptchaVerifierRef.current && recaptchaContainerRef.current) {
      recaptchaContainerRef.current.innerHTML = '';
      recaptchaVerifierRef.current = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        size: 'invisible',
        'expired-callback': () => {
          if (recaptchaVerifierRef.current) {
            recaptchaVerifierRef.current.clear();
            recaptchaVerifierRef.current = null;
          }
        },
      });
    }
    return recaptchaVerifierRef.current;
  };

  const sendPhoneOtp = async () => {
    if (!formData.phone_number) {
      toast.error('Please enter your phone number with country code (e.g. +919876543210).');
      return;
    }
    let formattedPhone = formData.phone_number.trim();
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+91' + formattedPhone;
    }

    try {
      const verifier = getRecaptchaVerifier();
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      toast.success('OTP sent successfully.');
    } catch (error) {
      console.error(error);
      toast.error(`Failed to send OTP: ${error.message}`);
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
      if (recaptchaContainerRef.current) {
        recaptchaContainerRef.current.innerHTML = '';
      }
    }
  };

  const handleBackendRegister = async (idToken) => {
    try {
      const response = await axiosInstance.post(`/auth/firebase-register`, {
        user_type: formData.user_type,
        id_token: idToken,
        name: formData.name,
        gender: formData.gender,
        terms_accepted: formData.terms_accepted,
        privacy_policy_accepted: formData.privacy_policy_accepted,
      });
      if (response.status === 201 || response.status === 200) {
        toast.success('Account created. Please log in.');
        navigate('/login');
      }
    } catch (error) {
      console.error('Backend Register error:', error);
      toast.error(error?.response?.data?.detail || 'Registration failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!formData.terms_accepted || !formData.privacy_policy_accepted) {
      toast.error('Please accept the Terms of Service and Privacy Policy.');
      return;
    }

    setSubmitting(true);
    try {
      if (registerMethod === 'email') {
        if (!formData.password || formData.password.length < 8) {
          toast.error('Password must be at least 8 characters long.');
          return;
        }
        try {
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            formData.email,
            formData.password,
          );
          await sendEmailVerification(userCredential.user);
          toast.info('A verification link has been sent to your email.');
          const idToken = await userCredential.user.getIdToken();
          await handleBackendRegister(idToken);
          await auth.signOut();
        } catch (error) {
          toast.error(error.message);
        }
      } else if (registerMethod === 'phone' && otpSent) {
        try {
          const result = await confirmationResult.confirm(otpCode);
          const idToken = await result.user.getIdToken();
          await handleBackendRegister(idToken);
        } catch {
          toast.error('Invalid verification code.');
        }
      } else if (registerMethod === 'phone' && !otpSent) {
        await sendPhoneOtp();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4F6F3] min-h-[calc(100dvh-68px)] flex items-center justify-center p-4 sm:p-6 md:p-10 text-[#131B17]">
      <div className="w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-12 rounded-[26px] overflow-hidden border border-[#DCE2DA] shadow-card bg-white my-4">
        {/* Left Editorial Column */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#12271F] text-white flex-col justify-between overflow-hidden relative">
          <div className="relative h-56 overflow-hidden shrink-0">
            <img
              src={therapySpace}
              alt="Open journal and tea mug beside a sunlit window"
              width="1200"
              height="675"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#12271F] via-[#12271F]/25 to-transparent"
              aria-hidden="true"
            />
          </div>

          <div className="p-8 pt-2 flex-grow flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white p-0.5 flex items-center justify-center overflow-hidden">
                  <img
                    src={sarvudayLogo}
                    alt="SarvUday"
                    width="32"
                    height="32"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="font-semibold text-base text-white">SarvUday</span>
              </Link>

              <h2 className="text-2xl font-semibold text-white tracking-[-0.025em] leading-snug">
                Begin your path to calm and steady clarity.
              </h2>

              <ul className="space-y-3 text-sm text-[#D1DFD6]">
                <li className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-rounded text-[#BDD3C5] text-[18px]"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Licensed, vetted counsellors</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-rounded text-[#BDD3C5] text-[18px]"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>24/7 empathetic AI companion</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-rounded text-[#BDD3C5] text-[18px]"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Encrypted tele-counselling &amp; records</span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.07] border border-white/15">
              <p className="text-xs italic text-[#F3F7F4] leading-relaxed">
                &ldquo;Healing begins the moment you have a quiet space to be heard without
                judgment.&rdquo;
              </p>
              <span className="block text-[11px] text-[#BDD3C5] mt-2 font-medium">
                SarvUday Clinical Standards
              </span>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-6">
              <Link to="/" className="lg:hidden inline-flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#F4F6F3] border border-[#DCE2DA] p-0.5 flex items-center justify-center overflow-hidden">
                  <img
                    src={sarvudayLogo}
                    alt="SarvUday"
                    width="32"
                    height="32"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="font-semibold text-base text-[#131B17]">SarvUday</span>
              </Link>
              <h1 className="text-2xl sm:text-3xl font-semibold text-[#131B17] tracking-[-0.03em]">
                Create Account
              </h1>
              <p className="text-sm text-[#526058] mt-1">
                Join SarvUday to access confidential care.
              </p>
            </div>

            {/* Method Toggle */}
            <div className="flex gap-1 mb-6 bg-[#ECEFE9] p-1 rounded-full border border-[#DCE2DA]/70">
              <button
                type="button"
                onClick={() => setRegisterMethod('email')}
                className={`flex-1 py-2 text-xs font-medium rounded-full transition-colors ${
                  registerMethod === 'email'
                    ? 'bg-white text-[#131B17] shadow-subtle border border-[#DCE2DA]/60'
                    : 'text-[#526058] hover:text-[#131B17]'
                }`}
              >
                Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setRegisterMethod('phone');
                  setOtpSent(false);
                }}
                className={`flex-1 py-2 text-xs font-medium rounded-full transition-colors ${
                  registerMethod === 'phone'
                    ? 'bg-white text-[#131B17] shadow-subtle border border-[#DCE2DA]/60'
                    : 'text-[#526058] hover:text-[#131B17]'
                }`}
              >
                Phone Number
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#131B17]" htmlFor="name">
                  Full Name
                </label>
                <input
                  className="input-field h-11"
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name…"
                  type="text"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#131B17]" htmlFor="gender">
                    Gender
                  </label>
                  <select
                    className="input-field h-11"
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#131B17]" htmlFor="user_type">
                    Role
                  </label>
                  <select
                    className="input-field h-11"
                    id="user_type"
                    name="user_type"
                    value={formData.user_type}
                    onChange={handleChange}
                    required
                  >
                    <option value="normal_user">User / Patient</option>
                    <option value="counsellor">Licensed Counsellor</option>
                  </select>
                </div>
              </div>

              {registerMethod === 'email' ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#131B17]" htmlFor="email">
                      Email Address
                    </label>
                    <input
                      className="input-field h-11"
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      spellCheck={false}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@example.com…"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#131B17]" htmlFor="password">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        className="input-field h-11 pr-10"
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="At least 8 characters…"
                        required
                      />
                      <button
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#526058] hover:text-[#131B17] p-1"
                        type="button"
                      >
                        <span className="material-symbols-rounded text-[19px]" aria-hidden="true">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              ) : !otpSent ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#131B17]" htmlFor="phone_number">
                    Phone Number
                  </label>
                  <input
                    className="input-field h-11"
                    id="phone_number"
                    name="phone_number"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={formData.phone_number}
                    onChange={handleChange}
                    placeholder="+91 9876543210…"
                    required
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#131B17]" htmlFor="otpCode">
                    Verification Code
                  </label>
                  <input
                    className="input-field h-11 font-mono tracking-widest text-center tabular-nums"
                    id="otpCode"
                    name="otpCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456…"
                    required
                  />
                </div>
              )}

              <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  className="mt-0.5 rounded-[4px] border border-[#C7D0C4] text-[#153227] focus:ring-[#153227]"
                  name="terms_accepted"
                  checked={formData.terms_accepted}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    handleChange(e);
                    setFormData((p) => ({
                      ...p,
                      privacy_policy_accepted: checked,
                    }));
                  }}
                  required
                />
                <span className="text-xs text-[#526058] leading-relaxed">
                  I agree to the{' '}
                  <Link to="/terms" className="text-[#153227] underline font-medium">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="text-[#153227] underline font-medium">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              <div ref={recaptchaContainerRef} />

              <button
                className="btn-forest btn-forest-icon w-full h-11 group"
                type="submit"
                disabled={submitting}
              >
                <span>
                  {submitting
                    ? 'Creating account…'
                    : registerMethod === 'phone'
                      ? otpSent
                        ? 'Verify & Register'
                        : 'Send Verification Code'
                      : 'Create Free Account'}
                </span>
                {!submitting && (
                  <span className="btn-icon-circle bg-white/15">
                    <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </span>
                )}
              </button>
            </form>

            <p className="mt-6 pt-5 border-t border-[#E9EDE7] text-center text-xs text-[#526058]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#153227] hover:underline">
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
