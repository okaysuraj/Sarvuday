import { dashboardPath, saveSession } from '../../utils/session';
import {
  RecaptchaVerifier,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
} from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import heroSanctuary from '../../assets/hero-sanctuary.webp';
import sarvudayLogo from '../../assets/sarvuday_logo.webp';
import { auth } from '../../config/firebase';
import axiosInstance from '../../utils/axiosInstance';

const Login = () => {
  const navigate = useNavigate();

  const [loginMethod, setLoginMethod] = useState('email');
  const [formData, setFormData] = useState({
    email: '',
    phone_number: '',
    password: '',
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const recaptchaVerifierRef = useRef(null);
  const recaptchaContainerRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

  const handleResetPassword = async () => {
    if (!formData.email) {
      toast.error('Please enter your email address first to reset your password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, formData.email);
      toast.success('Password reset email sent.');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleBackendLogin = async (idToken) => {
    try {
      const response = await axiosInstance.post(
        '/auth/firebase-login',
        { id_token: idToken },
        { silent: true },
      );
      if (response.status === 200) {
        toast.success('Welcome back.');
        saveSession(response.data);
        navigate(dashboardPath(response.data.user_type));
      }
    } catch (error) {
      console.error('Backend Login error:', error);
      toast.error(error.userMessage || 'Login failed. Please try again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (loginMethod === 'email') {
        if (!formData.email || !formData.password) {
          toast.error('Please enter both your email and password.');
          return;
        }
        try {
          const userCredential = await signInWithEmailAndPassword(
            auth,
            formData.email,
            formData.password,
          );
          if (!userCredential.user.emailVerified) {
            await auth.signOut();
            toast.error('Please verify your email address before logging in.');
            return;
          }
          const idToken = await userCredential.user.getIdToken();
          await handleBackendLogin(idToken);
        } catch {
          toast.error('Invalid email or password.');
        }
      } else if (loginMethod === 'phone' && otpSent) {
        try {
          const result = await confirmationResult.confirm(otpCode);
          const idToken = await result.user.getIdToken();
          await handleBackendLogin(idToken);
        } catch {
          toast.error('Invalid verification code.');
        }
      } else if (loginMethod === 'phone' && !otpSent) {
        await sendPhoneOtp();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4F6F3] min-h-[calc(100dvh-68px)] flex items-center justify-center p-4 sm:p-6 md:p-10 text-[#131B17]">
      <div className="w-full max-w-[920px] grid grid-cols-1 lg:grid-cols-12 rounded-[26px] overflow-hidden border border-[#DCE2DA] shadow-card bg-white my-4">
        {/* Editorial Left Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between bg-[#12271F] text-white overflow-hidden">
          <img
            src={heroSanctuary}
            alt="Quiet sunlit sanctuary corner"
            width="1152"
            height="864"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0F211A]/95 via-[#12271F]/55 to-[#12271F]/40"
            aria-hidden="true"
          />

          <div className="relative z-10 p-8">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-subtle overflow-hidden">
                <img
                  src={sarvudayLogo}
                  alt="SarvUday"
                  width="36"
                  height="36"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-semibold text-base tracking-[-0.02em] text-white">
                SarvUday
              </span>
            </Link>
          </div>

          <div className="relative z-10 p-8 space-y-3">
            <p className="text-xl font-semibold leading-snug text-white tracking-[-0.02em]">
              A quiet space to check in, reflect, and move forward at your own pace.
            </p>
            <p className="text-xs text-[#D1DFD6] leading-relaxed">
              Your sessions, mood records, and journal entries remain private to your account.
            </p>
          </div>
        </div>

        {/* Form Column */}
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
                Welcome back
              </h1>
              <p className="text-sm text-[#526058] mt-1">
                Sign in to access your private wellbeing workspace.
              </p>
            </div>

            {/* Method Toggle */}
            <div className="flex gap-1 mb-6 bg-[#ECEFE9] p-1 rounded-full border border-[#DCE2DA]/70">
              <button
                type="button"
                onClick={() => setLoginMethod('email')}
                className={`flex-1 py-2 text-xs font-medium rounded-full transition-colors ${
                  loginMethod === 'email'
                    ? 'bg-white text-[#131B17] shadow-subtle border border-[#DCE2DA]/60'
                    : 'text-[#526058] hover:text-[#131B17]'
                }`}
              >
                Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('phone');
                  setOtpSent(false);
                }}
                className={`flex-1 py-2 text-xs font-medium rounded-full transition-colors ${
                  loginMethod === 'phone'
                    ? 'bg-white text-[#131B17] shadow-subtle border border-[#DCE2DA]/60'
                    : 'text-[#526058] hover:text-[#131B17]'
                }`}
              >
                Phone Number
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {loginMethod === 'email' ? (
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
                      placeholder="name@example.com…"
                      required
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-medium text-[#131B17]" htmlFor="password">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handleResetPassword}
                        className="text-xs font-medium text-[#265341] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        className="input-field h-11 pr-10"
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password…"
                        required
                        value={formData.password}
                        onChange={handleChange}
                      />
                      <button
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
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
                    placeholder="+91 9876543210…"
                    required
                    value={formData.phone_number}
                    onChange={handleChange}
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
                    placeholder="123456…"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                  />
                </div>
              )}

              <div ref={recaptchaContainerRef} />

              <button
                className="btn-forest w-full h-11 mt-2"
                type="submit"
                disabled={submitting}
              >
                {submitting
                  ? 'Signing in…'
                  : loginMethod === 'phone'
                    ? otpSent
                      ? 'Verify Code'
                      : 'Send Verification SMS'
                    : 'Log In'}
              </button>
            </form>

            <p className="mt-7 pt-6 border-t border-[#E9EDE7] text-center text-xs text-[#526058]">
              New to SarvUday?{' '}
              <Link to="/register" className="font-semibold text-[#153227] hover:underline">
                Create a free account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
