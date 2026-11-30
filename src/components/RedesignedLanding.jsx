<<<<<<< HEAD
import React, { useState } from 'react';
import { Loader, Sparkles, MapPin, Heart, Share2, ArrowUpRight, Plus, MailCheck, RotateCcw } from 'lucide-react';
=======
import React, { useState, useEffect } from 'react';
import {
  Loader,
  X,
  Camera,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Flame,
  Users,
} from 'lucide-react';
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import { transformItem } from '../utils/transformItem';
import FeedPostCard from './FeedPostCard';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function RedesignedLanding() {
<<<<<<< HEAD
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'verify'
  const [accountRole, setAccountRole] = useState('student'); // 'student' | 'staff'
=======
  const { login, register } = useAuth();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
<<<<<<< HEAD
  const [showModal, setShowModal] = useState(false);
  const { login } = useAuth();

  const handleRegister = async () => {
    const payload = {
      email: email.trim(),
      password,
      full_name: fullName.trim(),
      role: accountRole,
      student_id: accountRole === 'student' ? studentId.trim() : null,
      employee_number: accountRole === 'staff' ? employeeNumber.trim() : null,
    };

    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || 'Registration failed');
    }

    setDevCodeHint(data.dev_verification_code || '');
    setInfoMessage(data.message || 'Enter the 6-digit verification code sent to your email.');
    setAuthMode('verify');
  };

  const handleLogin = async () => {
    if (accountRole === 'staff') {
      const formBody = new URLSearchParams();
      formBody.append('username', email.trim());
      formBody.append('password', password);

      const res = await fetch(`${API_BASE}/api/auth/login/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (typeof data.detail === 'object' && data.detail?.code === 'EMAIL_NOT_VERIFIED') {
          setDevCodeHint(data.detail.dev_verification_code || '');
          setInfoMessage(data.detail.message || 'Please verify your email to continue.');
          setAuthMode('verify');
          return;
        }
        throw new Error(typeof data.detail === 'string' ? data.detail : 'Staff sign-in failed');
      }
      if (data.access_token) {
        localStorage.setItem('authToken', data.access_token);
        window.location.hash = '#/admin';
        window.location.reload();
      }
      return;
    }

    const result = await login(email.trim(), password);
    if (result?.success) {
      window.location.reload();
      return;
    }

    const rawErr = result?.error;
    if (typeof rawErr === 'object' && rawErr?.code === 'EMAIL_NOT_VERIFIED') {
      setDevCodeHint(rawErr.dev_verification_code || '');
      setInfoMessage(rawErr.message || 'Please verify your email to continue.');
      setAuthMode('verify');
      return;
    }

    throw new Error(typeof rawErr === 'string' ? rawErr : 'Authentication failed');
  };

  const handleVerifyCode = async () => {
    const res = await fetch(`${API_BASE}/api/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim(),
        code: verificationCode.trim(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || 'Invalid verification code');
    }

    if (data.access_token) {
      localStorage.setItem('authToken', data.access_token);
      if (accountRole === 'staff') {
        window.location.hash = '#/admin';
      }
      window.location.reload();
    }
  };

  const handleResendCode = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/auth/resend-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Could not resend verification code');
      }
      setDevCodeHint(data.dev_verification_code || '');
      setInfoMessage(data.message || 'A fresh 6-digit code has been sent.');
    } catch (err) {
      setError(err.message || 'Failed to resend code');
    } finally {
      setLoading(false);
    }
  };
=======
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c

  const [liveItems, setLiveItems] = useState([]);
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => {
    let cancelled = false;
    api.items
      .list({ size: 6 })
      .then((res) => {
        if (!cancelled && Array.isArray(res) && res.length > 0) {
          setLiveItems(res.map(transformItem));
        }
      })
      .catch(() => {
        // No fallback items; show empty state when the backend is offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setAuthModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen]);

  const openAuthModal = (signUpMode = false) => {
    setIsSignUp(signUpMode);
    setError('');
    setAuthModalOpen(true);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
<<<<<<< HEAD
      if (authMode === 'register') {
        await handleRegister();
      } else if (authMode === 'verify') {
        await handleVerifyCode();
      } else {
        await handleLogin();
=======
      let result;
      if (isSignUp) {
        if (!fullName.trim()) {
          setError('Please enter your full name.');
          setLoading(false);
          return;
        }
        result = await register(email, password, fullName);
      } else {
        result = await login(email, password);
      }

      if (result && result.success === false) {
        setError(result.error || 'Authentication failed. Please check your credentials.');
        setLoading(false);
        return;
      }

      setAuthModalOpen(false);
      setEmail('');
      setPassword('');
      setFullName('');

      // Auto-route staff/admin to their dashboard
      const role = result?.user?.role;
      if (role === 'admin' || role === 'staff') {
        window.location.hash = '/admin';
      } else {
        window.location.hash = '/';
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  const sampleItems = [
    {
      id: 1,
      initials: 'JD',
      author: 'Johnny Deep',
      handle: '@student_1',
      time: '14m ago',
      type: 'LOST',
      title: 'Nautica Bag',
      location: 'CS Building',
      tag: '#Bags',
      description: 'Blue bag, with a notebook inside kinda looks like this.',
      matchScore: '74% AI Match',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 2,
      initials: 'AU',
      author: 'Admin User',
      handle: '@student_2',
      time: '32m ago',
      type: 'LOST',
      title: 'Huawei Smart watch',
      location: 'Main Library, 2nd Floor',
      tag: '#Electronics',
      description: 'Red strap, and minor scratches near the crown.',
      matchScore: '88% AI Match',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'
    }
  ];

  const openModal = (mode = 'login', role = 'student') => {
    setShowModal(true);
    setAuthMode(mode);
    setAccountRole(role);
    setError('');
    setInfoMessage('');
  };

  return (
    <div className="min-h-screen bg-[#faf8f6] text-zinc-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#ece7e2]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#e85a3c] text-white font-extrabold flex items-center justify-center shadow-sm">
              G
            </div>
            <div>
              <div className="font-bold text-sm leading-tight">Gamit</div>
              <div className="text-[11px] text-zinc-500">campus feed</div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <a href="#preview-feed" className="text-zinc-900 font-semibold">Live Feed</a>
            <a href="#how-it-works" className="hover:text-zinc-900 transition">How It Works</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openModal('login', 'student')}
              className="text-sm font-semibold text-zinc-700 hover:text-zinc-900 px-3 py-2"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openModal('login', 'staff')}
              className="hidden sm:inline-block text-sm font-medium text-zinc-500 hover:text-zinc-900 px-2.5 py-2"
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => openModal('register', 'student')}
              className="bg-[#e85a3c] hover:bg-[#d64c2f] text-white text-sm font-semibold px-4 py-2 rounded-xl transition shadow-sm"
            >
              Join Feed
            </button>
          </div>
        </div>
      </header>

      {/* Split Hero + Live Feed Preview */}
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff0ec] text-[#d9482b] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Ay, Gamit Ko &apos;To! · Live Campus Feed
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 leading-[1.08]">
            Your campus lost &amp; found, as a live social feed.
          </h1>

          <p className="text-base text-zinc-600 leading-relaxed">
            Post a photo in seconds, boost urgent sightings to your campus feed, and let AI visual matching connect lost items back to their owners.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => openModal('register', 'student')}
              className="bg-[#e85a3c] hover:bg-[#d64c2f] text-white text-sm font-semibold px-5 py-3 rounded-xl transition flex items-center gap-1.5 shadow-sm"
            >
              Post to the Feed <Plus className="w-4 h-4" />
            </button>
            <a
              href="#preview-feed"
              className="bg-white hover:bg-zinc-50 text-zinc-800 border border-[#e4e4e7] text-sm font-semibold px-5 py-3 rounded-xl transition"
            >
              Scroll Live Feed
            </a>
          </div>

          <div id="how-it-works" className="pt-3 flex flex-wrap gap-5 text-xs text-zinc-500 border-t border-[#ece7e2]">
            <span>✓ Campus-verified accounts</span>
            <span>✦ AI photo matching</span>
          </div>
        </aside>

        <section id="preview-feed" className="lg:col-span-7 space-y-5">
          {sampleItems.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#ece7e2] rounded-2xl p-5 shadow-sm space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center">
                    {item.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-sm">{item.author}</span>
                      <span className="text-xs text-zinc-400">{item.handle}</span>
                      <span className="text-xs text-zinc-400">· {item.time}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-500 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#e85a3c]" /> {item.location}
                      </span>
                      <span className="text-zinc-400">{item.tag}</span>
                    </div>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200">
                  {item.type}
                </span>
              </div>

              <div>
                <h2 className="text-lg font-bold text-zinc-900">{item.title}</h2>
                <p className="text-sm text-zinc-600 mt-1">{item.description}</p>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-[#ece7e2]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full max-h-[360px] object-cover"
                />
                <span className="absolute top-3 right-3 bg-zinc-900/85 text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#ff8a70]" /> {item.matchScore}
                </span>
              </div>

              <div className="pt-2.5 border-t border-[#f3efeb] flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openModal('login', 'student')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#faf8f6] border border-[#ece7e2] text-zinc-700 flex items-center gap-1.5"
                  >
                    <Heart className="w-3.5 h-3.5" /> 0 Boost
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal('login', 'student')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#faf8f6] border border-[#ece7e2] text-zinc-700 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#e85a3c]" /> AI Match
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal('login', 'student')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#faf8f6] border border-[#ece7e2] text-zinc-700 flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openModal('login', 'student')}
                  className="bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition flex items-center gap-1"
                >
                  View &amp; Claim <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* Sign In / Join / Verify Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#ece7e2] rounded-3xl max-w-md w-full p-7 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 flex items-center justify-center"
            >
              ✕
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-[#e85a3c] text-white font-bold flex items-center justify-center">
                G
              </div>
              <span className="font-bold text-sm">Gamit Campus Feed</span>
            </div>

            {authMode !== 'verify' && (
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#faf8f6] border border-[#ece7e2] mb-5">
                {['student', 'staff'].map((roleOption) => (
                  <button
                    key={roleOption}
                    type="button"
                    onClick={() => {
                      setAccountRole(roleOption);
                      setError('');
                    }}
                    className={`py-2 rounded-lg text-xs font-bold capitalize transition ${
                      accountRole === roleOption
                        ? 'bg-white text-zinc-900 shadow-sm border border-[#ece7e2]'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    {roleOption} Portal
                  </button>
                ))}
              </div>
            )}

            <h2 className="text-2xl font-extrabold text-zinc-900 mb-1">
              {authMode === 'verify'
                ? 'Verify Your Email'
                : authMode === 'register'
                ? `Create ${accountRole === 'staff' ? 'Staff' : 'Student'} Account`
                : `${accountRole === 'staff' ? 'Staff' : 'Student'} Sign In`}
            </h2>
            <p className="text-sm text-zinc-500 mb-6">
              {authMode === 'verify'
                ? infoMessage || `Enter the 6-digit code sent to ${email}.`
                : authMode === 'register'
                ? accountRole === 'staff'
                  ? 'Register with an authorized employee number and verify your email.'
                  : 'Register with your Student ID and verify your email to post or claim.'
                : 'Welcome back—sign in to view live matches and claims.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'verify' ? (
                <>
                  {devCodeHint && (
                    <div className="p-3 rounded-xl bg-[#fff0ec] border border-[#f7c5b8] text-[#d9482b] text-xs font-semibold flex items-center gap-2">
                      <MailCheck className="w-4 h-4 shrink-0" />
                      <span>Dev code: {devCodeHint}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      6-Digit Verification Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-center text-lg font-bold tracking-[0.35em] focus:outline-none focus:border-[#e85a3c]"
                    />
                  </div>
                </>
              ) : (
                <>
                  {authMode === 'register' && (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Full Name</label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Juan Dela Cruz"
                        required
                        autoComplete="name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                      />
                    </div>
                  )}

                  {authMode === 'register' && accountRole === 'student' && (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Student ID</label>
                      <input
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="e.g., 2023-00145"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                      />
                    </div>
                  )}

                  {authMode === 'register' && accountRole === 'staff' && (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Employee Number</label>
                      <input
                        type="text"
                        value={employeeNumber}
                        onChange={(e) => setEmployeeNumber(e.target.value)}
                        placeholder="e.g., EMP-1001"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={accountRole === 'staff' ? 'staff@campus.edu' : 'student@campus.edu'}
                      required
                      autoComplete="email"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                    />
                  </div>
                </>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#e85a3c] hover:bg-[#d64c2f] disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    {authMode === 'verify'
                      ? 'Verifying...'
                      : authMode === 'register'
                      ? 'Creating Account...'
                      : 'Signing in...'}
                  </>
                ) : authMode === 'verify' ? (
                  'Verify & Continue'
                ) : authMode === 'register' ? (
                  'Create Account'
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {authMode === 'verify' ? (
              <div className="mt-5 flex items-center justify-between text-xs text-zinc-500">
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={loading}
                  className="inline-flex items-center gap-1 text-[#e85a3c] font-semibold hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Resend Code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setError('');
                  }}
                  className="text-zinc-600 font-semibold hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <div className="mt-5 text-center text-xs text-zinc-500">
                {authMode === 'register' ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode(authMode === 'register' ? 'login' : 'register');
                    setError('');
                  }}
                  className="text-[#e85a3c] font-semibold hover:underline"
                >
                  {authMode === 'register' ? 'Sign In' : 'Join Feed'}
                </button>
              </div>
            )}
=======
  const filteredItems = liveItems.filter((item) =>
    filterType === 'ALL' ? true : item.type === filterType
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#0F172A]">
      {/* Sticky Social Nav */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded-xl bg-[#FF4D2D] flex items-center justify-center text-white font-extrabold text-sm tracking-tight">
              G
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-base font-extrabold tracking-tight text-[#0F172A]">
                Gamit
              </span>
              <span className="text-[11px] font-medium text-[#64748B]">
                campus feed
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#475569]">
            <a href="#feed-preview" className="hover:text-[#0F172A] transition-colors">
              Live Feed
            </a>
            <a href="#how-it-works" className="hover:text-[#0F172A] transition-colors">
              How it Works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuthModal(false)}
              className="px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-[#F3F4F6] rounded-full transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <a
              href="#/admin"
              className="px-4 py-2 text-sm font-semibold text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              Staff
            </a>
            <button
              type="button"
              onClick={() => openAuthModal(true)}
              className="px-4 py-2 text-sm font-bold bg-[#FF4D2D] hover:bg-[#E03E20] text-white rounded-full transition-colors cursor-pointer"
            >
              Join Feed
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E5E7EB] text-xs font-semibold text-[#0F172A] mb-5">
                <Flame className="w-3.5 h-3.5 text-[#FF4D2D]" aria-hidden="true" />
                <span>Ay, Gamit Ko &apos;To! · Live Campus Feed</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.08] mb-4">
                Your campus lost &amp; found, as a live social feed.
              </h1>

              <p className="text-base text-[#475569] leading-relaxed mb-7">
                Post a photo in seconds, boost urgent sightings to your campus feed, and let AI visual matching connect lost items back to their owners.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-7">
                <button
                  type="button"
                  onClick={() => openAuthModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF4D2D] hover:bg-[#E03E20] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Post to the Feed
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#feed-preview"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E5E7EB] text-sm font-semibold transition-colors"
                >
                  Scroll Live Feed
                </a>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#475569]">
                  <Users className="w-4 h-4 text-[#FF4D2D]" aria-hidden="true" />
                  Campus-verified accounts
                </span>
                <span aria-hidden="true">·</span>
                <span>AI photo matching</span>
              </div>
            </div>

            {/* Right Column: Live Social Feed Preview */}
            <div className="lg:col-span-7 space-y-4">
              {liveItems.slice(0, 2).map((item) => (
                <FeedPostCard
                  key={item.id}
                  item={item}
                  onSelect={() => openAuthModal(false)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Strip */}
        <section id="how-it-works" className="bg-white border-y border-[#E5E7EB] py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB]">
              <div className="w-9 h-9 rounded-full bg-[#FFF1EE] text-[#FF4D2D] flex items-center justify-center mb-3">
                <Camera className="w-4 h-4" aria-hidden="true" />
              </div>
              <h2 className="text-sm font-bold text-[#0F172A] mb-1">1. Snap &amp; Post</h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Drop a photo, tag the campus spot, and publish straight to the live feed.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB]">
              <div className="w-9 h-9 rounded-full bg-[#FFF1EE] text-[#FF4D2D] flex items-center justify-center mb-3">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <h2 className="text-sm font-bold text-[#0F172A] mb-1">2. Boost &amp; AI Match</h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Students boost sightings while CLIP AI automatically scores visual matches.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB]">
              <div className="w-9 h-9 rounded-full bg-[#FFF1EE] text-[#FF4D2D] flex items-center justify-center mb-3">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <h2 className="text-sm font-bold text-[#0F172A] mb-1">3. Verify &amp; Return</h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Upload proof of ownership and pick up safely at the campus verification desk.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Feed Stream Preview */}
        <section id="feed-preview" className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                Recent Campus Feed
              </h2>
              <p className="text-sm text-[#64748B]">
                Sign in to boost posts, run AI matches, or submit a claim.
              </p>
            </div>

            <div className="inline-flex bg-white border border-[#E5E7EB] rounded-full p-1 self-start">
              {['ALL', 'LOST', 'FOUND'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilterType(type)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    filterType === type
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {type === 'ALL' ? 'All' : type === 'LOST' ? 'Lost' : 'Found'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredItems.map((item) => (
              <FeedPostCard
                key={item.id}
                item={item}
                onSelect={() => openAuthModal(false)}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5E7EB] bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <span>Gamit — Campus Lost &amp; Found Social Feed</span>
          <button
            type="button"
            onClick={() => openAuthModal(false)}
            className="font-semibold text-[#0F172A] hover:text-[#FF4D2D] transition-colors cursor-pointer"
          >
            Sign in to claim or post &rarr;
          </button>
        </div>
      </footer>

      {/* Auth Modal */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs"
          onClick={() => setAuthModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <div
            className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-7 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Close authentication modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-8 h-8 rounded-xl bg-[#FF4D2D] flex items-center justify-center text-white font-extrabold text-sm">
                G
              </span>
              <span className="text-sm font-bold text-[#0F172A]">Gamit Feed</span>
            </div>

            <h2 id="auth-modal-title" className="text-xl font-extrabold text-[#0F172A] mb-1">
              {isSignUp ? 'Create your campus account' : 'Sign in to Gamit'}
            </h2>
            <p className="text-sm text-[#64748B] mb-5">
              {isSignUp
                ? 'Join the feed to post items and claim matches.'
                : 'Welcome back. Pick up right where the feed left off.'}
            </p>

            <div className="grid grid-cols-2 p-1 rounded-full bg-[#F1F3F5] mb-5">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(false);
                  setError('');
                }}
                className={`py-1.5 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                  !isSignUp ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(true);
                  setError('');
                }}
                className={`py-1.5 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                  isSignUp ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {isSignUp && (
                <div>
                  <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    required
                    className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-colors"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Campus Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@campus.edu"
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-colors"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FF4D2D] hover:bg-[#E03E20] disabled:opacity-60 text-white rounded-full py-2.5 text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading && <Loader className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{isSignUp ? 'Join & Open Feed' : 'Sign In'}</span>
              </button>
            </form>
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
          </div>
        </div>
      )}
    </div>
  );
}