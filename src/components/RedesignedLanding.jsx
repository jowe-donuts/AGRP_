import React, { useState } from 'react';
import { Loader, Sparkles, MapPin, Heart, Share2, ArrowUpRight, Plus, MailCheck, RotateCcw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function RedesignedLanding() {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'verify'
  const [accountRole, setAccountRole] = useState('student'); // 'student' | 'staff'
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (authMode === 'register') {
        await handleRegister();
      } else if (authMode === 'verify') {
        await handleVerifyCode();
      } else {
        await handleLogin();
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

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
          </div>
        </div>
      )}
    </div>
  );
}