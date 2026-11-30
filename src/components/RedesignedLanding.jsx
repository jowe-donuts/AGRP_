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
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import { CATEGORY_DISPLAY } from '../constants/categories';
import FeedPostCard from './FeedPostCard';

const ILLUSTRATIVE_ITEMS = [
  {
    id: 418,
    type: 'FOUND',
    title: 'Black Wireless Headphones',
    category: 'Electronics',
    location: 'Main Library, 2F',
    date: '2h ago',
    authorName: 'Carlo Reyes',
    authorHandle: '@creyes',
    description: 'Left on the charging table near the west study pods. Turned in to the library desk.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    matchScore: '91',
  },
  {
    id: 412,
    type: 'LOST',
    title: 'University Student ID',
    category: 'IDs & Cards',
    location: 'Science Bldg',
    date: '5h ago',
    authorName: 'Mia Santos',
    authorHandle: '@miasantos',
    description: 'Dropped my student ID in a clear sleeve somewhere between Room 302 and the quad.',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
    matchScore: null,
  },
  {
    id: 399,
    type: 'FOUND',
    title: 'Silver Keys on Ring',
    category: 'Keys',
    location: 'Student Union',
    date: '1d ago',
    authorName: 'Noah Cruz',
    authorHandle: '@noahc',
    description: 'Found 3 silver keys on a black lanyard near the coffee counter.',
    image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80',
    matchScore: '88',
  },
  {
    id: 394,
    type: 'LOST',
    title: 'Navy Canvas Backpack',
    category: 'Bags',
    location: 'Engineering Hall',
    date: '1d ago',
    authorName: 'Jules Mendoza',
    authorHandle: '@julesm',
    description: 'Navy canvas backpack with lab notebooks and a silver carabiner on the front pocket.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    matchScore: null,
  },
];

export default function RedesignedLanding() {
  const { login, register } = useAuth();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [liveItems, setLiveItems] = useState(ILLUSTRATIVE_ITEMS);
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => {
    let cancelled = false;
    api.items
      .list({ size: 6 })
      .then((res) => {
        if (!cancelled && Array.isArray(res) && res.length > 0) {
          const mapped = res.map((item) => ({
            id: item.id,
            type: item.status === 'found' ? 'FOUND' : 'LOST',
            title: item.title,
            category: CATEGORY_DISPLAY[item.category] || 'Other',
            location: item.location || 'Main Campus',
            date: item.date_reported
              ? new Date(item.date_reported).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })
              : 'Recent',
            description: item.description || '',
            owner_id: item.owner_id,
            authorName: item.author_name || null,
            boostCount: item.boost_count ?? 0,
            boosted: Boolean(item.boosted_by_me),
            image: item.image_urls?.[0] || null,
            matchScore:
              item.match_scores?.[0]?.score != null
                ? Number(item.match_scores[0].score).toFixed(0)
                : null,
          }));
          setLiveItems(mapped);
        }
      })
      .catch(() => {
        // Keep illustrative feed items when backend is offline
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
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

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
          </div>
        </div>
      )}
    </div>
  );
}
