<<<<<<< HEAD
import React, { useMemo, useState } from 'react';
import {
  Search, Plus, Sparkles, MapPin, Calendar, Share2,
  Heart, ArrowUpRight, LogOut, Check, Package, Upload
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import { CATEGORY_TO_ENUM } from '../constants/categories';

=======
import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Home,
  FileText,
  Bell,
  User as UserIcon,
  LogOut,
  X,
  Upload,
  CheckCircle,
  Loader,
  Sparkles,
  Camera,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import { CATEGORY_TO_ENUM, CATEGORIES } from '../constants/categories';
import FeedPostCard from './FeedPostCard';

function getInitials(name) {
  if (!name) return 'ST';
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
export default function StudentDashboard({
  items = [],
  onReportNewItem,
  onOpenMatchModal,
<<<<<<< HEAD
  user
}) {
  const { logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('ALL');
=======
  onOpenPhotoMatch,
  onDeleteItem,
  onToggleBoost,
  user,
  isOfflineDemo = false,
}) {
  const { logout, updateProfile } = useAuth();
  const [activeNav, setActiveNav] = useState('all'); // 'all' | 'my-posts' | 'my-claims' | 'profile'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'LOST' | 'FOUND'
  const [searchQuery, setSearchQuery] = useState('');

  // Report modal state
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
  const [showReportModal, setShowReportModal] = useState(false);
  const [boostedIds, setBoostedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const [formData, setFormData] = useState({
    type: 'LOST',
    title: '',
    category: 'Electronics',
    location: '',
    description: '',
    image: null,
  });
<<<<<<< HEAD
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
=======
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c

  // My Claims state
  const [myClaims, setMyClaims] = useState([]);
  const [claimsLoading, setClaimsLoading] = useState(false);
  const [claimsError, setClaimsError] = useState('');

<<<<<<< HEAD
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        selectedCategory === 'My Posts' ||
        item.category === selectedCategory;

      const matchesStatus =
        statusFilter === 'ALL' || item.type === statusFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.title?.toLowerCase() || '').includes(q) ||
        (item.location?.toLowerCase() || '').includes(q) ||
        (item.description?.toLowerCase() || '').includes(q);

      const matchesMyPosts =
        selectedCategory !== 'My Posts' ||
        (user?.id ? item.owner_id === user.id : false);

      return matchesCategory && matchesStatus && matchesSearch && matchesMyPosts;
    });
  }, [items, selectedCategory, statusFilter, searchQuery, user]);

  const getInitials = (name = 'Campus Member') =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('');

  const toggleBoost = (id) => {
    setBoostedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleShare = async (item) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?item=${item.id}`);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setSelectedImage(file);
    setImagePreview(file ? URL.createObjectURL(file) : '');
  };
=======
  // Profile edit state
  const [profileName, setProfileName] = useState(user?.full_name || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  useEffect(() => {
    setProfileName(user?.full_name || '');
  }, [user]);
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c

  useEffect(() => {
    if (!showReportModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowReportModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showReportModal]);

<<<<<<< HEAD
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setFormError('Not authenticated. Please log in again.');
        setFormSubmitting(false);
        return;
      }

      const backendCategory = CATEGORY_TO_ENUM[formData.category] || 'other';
      const formPayload = new FormData();
      formPayload.append('title', formData.title);
      formPayload.append('description', formData.description || 'No description provided');
      formPayload.append('category', backendCategory);
      formPayload.append('location', formData.location);
      if (selectedImage) {
        formPayload.append('file', selectedImage);
      }

      const newItem =
        formData.type === 'LOST'
          ? await api.items.reportLost(token, formPayload)
          : await api.items.reportFound(token, formPayload);

      if (onReportNewItem) {
        onReportNewItem({
          id: newItem.id,
          title: newItem.title,
          type: formData.type,
          category: formData.category,
          location: formData.location,
          description: formData.description,
          date: 'Just now'
        });
      }

      setShowReportModal(false);
      setFormData({ type: 'LOST', title: '', category: 'Electronics', location: '', description: '' });
=======
  useEffect(() => {
    return () => {
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  useEffect(() => {
    if (activeNav === 'my-claims') {
      loadMyClaims();
    }
  }, [activeNav]);

  const loadMyClaims = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) return;
    setClaimsLoading(true);
    setClaimsError('');
    try {
      const data = await api.claims.history(token);
      setMyClaims(Array.isArray(data) ? data : []);
    } catch (err) {
      setClaimsError(err.message || 'Could not load your claims.');
    } finally {
      setClaimsLoading(false);
    }
  };

  const openComposer = (defaultType = 'LOST') => {
    setFormData((prev) => ({ ...prev, type: defaultType }));
    setSubmitError('');
    setShowReportModal(true);
  };

<<<<<<< HEAD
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
              <div className="font-bold text-sm leading-tight text-zinc-900">Gamit</div>
              <div className="text-[11px] text-zinc-500">campus feed</div>
=======
  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > 5 * 1024 * 1024) {
      setSubmitError('Image must be 5 MB or smaller.');
      return;
    }
    setSubmitError('');
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setFormData((prev) => ({ ...prev, image: file }));
    setImagePreview(file ? URL.createObjectURL(file) : '');
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setSubmitError('Session expired. Please sign in again.');
        setSubmitting(false);
        return;
      }

      const payload = new FormData();
      payload.append('title', formData.title);
      payload.append('description', formData.description || formData.title);
      payload.append('category', CATEGORY_TO_ENUM[formData.category] || 'other');
      payload.append('location', formData.location);
      if (formData.image) {
        payload.append('image', formData.image);
      }

      if (formData.type === 'LOST') {
        await api.items.reportLost(token, payload);
      } else {
        await api.items.reportFound(token, payload);
      }

      if (onReportNewItem) {
        await onReportNewItem();
      }

      clearImage();
      setFormData({
        type: 'LOST',
        title: '',
        category: 'Electronics',
        location: '',
        description: '',
        image: null,
      });
      setShowReportModal(false);
    } catch (err) {
      setSubmitError(err.message || 'Failed to publish post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage('');
    try {
      await updateProfile({ full_name: profileName });
      setProfileMessage('Profile updated.');
    } catch (err) {
      setProfileMessage(err.message || 'Could not update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    logout();
    window.location.reload();
  };

  const filteredItems = items.filter((item) => {
    if (activeNav === 'my-posts' && user?.id && item.owner_id !== user.id) {
      return false;
    }
    if (statusFilter !== 'ALL' && item.type !== statusFilter) {
      return false;
    }
    if (selectedCategory !== 'All' && item.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title?.toLowerCase().includes(q) ||
        item.location?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const trendingItems = items
    .filter((i) => i.matchScore || i.type === 'LOST')
    .slice(0, 3);

  const lostCount = items.filter((i) => i.type === 'LOST').length;
  const foundCount = items.filter((i) => i.type === 'FOUND').length;

  const navItems = [
    { id: 'all', label: 'Home Feed', icon: Home },
    { id: 'my-posts', label: 'My Posts', icon: FileText },
    { id: 'my-claims', label: 'Claims', icon: Bell },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  const userInitials = getInitials(user?.full_name || user?.email);
  const userHandle = user?.email ? `@${user.email.split('@')[0]}` : '@student';

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#0F172A] pb-20 lg:pb-0">
      {/* Mobile Sticky Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur border-b border-[#E5E7EB] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-[#FF4D2D] flex items-center justify-center text-white font-extrabold text-sm">
            G
          </span>
          <span className="text-base font-extrabold tracking-tight text-[#0F172A]">Gamit</span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenPhotoMatch && (
            <button
              type="button"
              onClick={onOpenPhotoMatch}
              aria-label="AI Search"
              className="p-2 rounded-full bg-[#FFF1EE] text-[#FF4D2D] hover:bg-[#FFE4DE] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="p-2 rounded-full text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* 3-Column Social Shell */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-center gap-6 lg:gap-8">
        {/* Left Navigation Rail (Desktop) */}
        <aside className="hidden lg:flex flex-col justify-between w-60 shrink-0 sticky top-0 h-screen py-6">
          <div>
            <div className="flex items-center gap-2.5 px-3 mb-7">
              <span className="w-9 h-9 rounded-xl bg-[#FF4D2D] flex items-center justify-center text-white font-extrabold text-sm">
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
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
            </div>

            <nav className="space-y-1" aria-label="Primary navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#0F172A] font-extrabold shadow-xs border border-[#E5E7EB]'
                        : 'text-[#475569] hover:bg-white/70 hover:text-[#0F172A] font-semibold'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${active ? 'text-[#FF4D2D]' : 'text-[#64748B]'}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => openComposer('LOST')}
              className="mt-5 w-full flex items-center justify-center gap-2 bg-[#FF4D2D] hover:bg-[#E03E20] text-white rounded-full py-3 px-4 text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Post</span>
            </button>
          </div>

<<<<<<< HEAD
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="text-zinc-900 font-semibold"
            >
              Live Feed
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('My Posts')}
              className="hover:text-zinc-900 transition"
            >
              My Posts
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.full_name && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#faf8f6] border border-[#ece7e2] text-xs font-semibold text-zinc-700">
                <span className="w-5 h-5 rounded-full bg-zinc-900 text-white text-[10px] flex items-center justify-center">
                  {getInitials(user.full_name)}
                </span>
                <span>{user.full_name}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="bg-[#e85a3c] hover:bg-[#d64c2f] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Post to Feed
            </button>

            <button
              type="button"
              onClick={() => {
                logout();
                window.location.reload();
              }}
              aria-label="Logout"
              className="p-2 rounded-xl border border-[#ece7e2] bg-white hover:bg-zinc-100 text-zinc-600 transition"
            >
              <LogOut className="w-4 h-4" />
=======
          {/* Bottom User Pill */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#0F172A] text-white flex items-center justify-center text-xs font-bold shrink-0">
                {userInitials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0F172A] truncate">
                  {user?.full_name || 'Student'}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">{userHandle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="p-2 rounded-full text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Layout */}
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff0ec] text-[#d9482b] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Ay, Gamit Ko &apos;To! · Live Campus Feed
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 leading-[1.12]">
            Your campus lost &amp; found, as a live social feed.
          </h1>

          <p className="text-sm text-zinc-600 leading-relaxed">
            Post a photo in seconds, boost urgent sightings to your campus feed, and let AI visual matching connect lost items back to their owners.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="bg-[#e85a3c] hover:bg-[#d64c2f] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm"
            >
              Post to the Feed <Plus className="w-4 h-4" />
            </button>
            <a
              href="#campus-feed"
              className="bg-white hover:bg-zinc-50 text-zinc-800 border border-[#e4e4e7] text-sm font-semibold px-4 py-2.5 rounded-xl transition"
            >
              Scroll Live Feed
            </a>
          </div>

          <div className="pt-2 flex flex-wrap gap-4 text-xs text-zinc-500 border-t border-[#ece7e2]">
            <span>✓ Campus-verified accounts</span>
            <span>✦ AI photo matching</span>
          </div>
        </aside>

<<<<<<< HEAD
        {/* Right Feed Column */}
        <section id="campus-feed" className="lg:col-span-8 space-y-5">
          {/* Search & Filter Bar */}
          <div className="bg-white border border-[#ece7e2] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="search"
                placeholder="Search items, buildings, or descriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#faf8f6] border border-[#e4e4e7] rounded-xl pl-10 pr-4 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#e85a3c]"
              />
=======
        {/* Center Feed Stream */}
        <main className="flex-1 max-w-[720px] w-full py-5 lg:py-8 space-y-4 lg:space-y-5">
          {isOfflineDemo && (
            <div className="px-4 py-2.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-medium text-[#92400E]">
              Offline demo mode — showing sample feed posts.
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
            </div>
          )}

<<<<<<< HEAD
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-zinc-900 text-white'
                        : 'bg-[#faf8f6] text-zinc-600 hover:bg-zinc-200/70 border border-[#ece7e2]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-[#faf8f6] p-1 rounded-full border border-[#ece7e2]">
                {['ALL', 'LOST', 'FOUND'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                      statusFilter === st
                        ? 'bg-[#e85a3c] text-white'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Feed Cards */}
          {filteredItems.length === 0 ? (
            <div className="bg-white border border-[#ece7e2] rounded-2xl p-12 text-center">
              <Package className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
              <h3 className="font-bold text-base text-zinc-900">No items match your filter</h3>
              <p className="text-xs text-zinc-500 mt-1">Try resetting your search or switching categories.</p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const posterName =
                item.owner_id === user?.id && user?.full_name
                  ? user.full_name
                  : item.poster_name || 'Campus Member';
              const handle = `@${posterName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'student'}`;
              const isBoosted = !!boostedIds[item.id];
              const formattedScore = item.matchScore
                ? String(item.matchScore).includes('%')
                  ? item.matchScore
                  : `${item.matchScore}%`
                : null;

              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#ece7e2] hover:border-zinc-300 rounded-2xl p-5 shadow-sm transition space-y-3.5"
                >
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {getInitials(posterName)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm text-zinc-900">{posterName}</span>
                          <span className="text-xs text-zinc-400">{handle}</span>
                          <span className="text-xs text-zinc-400">· {item.date || 'Recently'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-zinc-500 mt-0.5 flex-wrap">
                          {item.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#e85a3c]" />
                              {item.location}
                            </span>
                          )}
                          {item.category && (
                            <span className="text-zinc-400">#{item.category.replace(/\s+/g, '')}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shrink-0 ${
                        item.type === 'FOUND'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h2 className="text-lg font-bold text-zinc-900">{item.title}</h2>
                    {item.description && (
                      <p className="text-sm text-zinc-600 mt-1 leading-relaxed">{item.description}</p>
                    )}
                  </div>

                  {/* Photo Frame */}
                  {item.image && (
                    <div
                      onClick={() => onOpenMatchModal(item)}
                      className="relative rounded-xl overflow-hidden border border-[#ece7e2] bg-zinc-100 cursor-pointer group"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="w-full max-h-[380px] object-cover group-hover:scale-[1.01] transition duration-300"
                      />
                      {formattedScore && (
                        <span className="absolute top-3 right-3 bg-zinc-900/85 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 shadow">
                          <Sparkles className="w-3.5 h-3.5 text-[#ff8a70]" />
                          {formattedScore} AI Match
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="pt-2.5 border-t border-[#f3efeb] flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => toggleBoost(item.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                          isBoosted
                            ? 'bg-[#fff0ec] border-[#f7c5b8] text-[#d9482b]'
                            : 'bg-[#faf8f6] border-[#ece7e2] text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isBoosted ? 'fill-[#e85a3c] text-[#e85a3c]' : ''}`} />
                        {isBoosted ? '1 Boost' : '0 Boost'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenMatchModal(item)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#faf8f6] border border-[#ece7e2] text-zinc-700 hover:bg-zinc-100 transition flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#e85a3c]" />
                        AI Match
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShare(item)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#faf8f6] border border-[#ece7e2] text-zinc-700 hover:bg-zinc-100 transition flex items-center gap-1.5"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5" /> Share
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenMatchModal(item)}
                      className="bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition flex items-center gap-1"
                    >
                      View &amp; Claim <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>

      {/* Post to Feed Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#ece7e2] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-[#ece7e2] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Post to Campus Feed</h2>
                <p className="text-xs text-zinc-500">Add a photo so AI visual matching can scan opposite-type posts.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Post Type</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['LOST', 'FOUND'].map((typeOption) => (
                    <button
                      key={typeOption}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: typeOption })}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                        formData.type === typeOption
                          ? 'bg-[#e85a3c] text-white border-[#e85a3c]'
                          : 'bg-[#faf8f6] text-zinc-700 border-[#e4e4e7]'
                      }`}
                    >
                      {typeOption === 'LOST' ? 'I Lost an Item' : 'I Found an Item'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5" htmlFor="title">
                  Item Name
=======
          {(activeNav === 'all' || activeNav === 'my-posts') && (
            <>
              {/* Story-Style Quick Filter Strip */}
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-3">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {[
                    { key: 'ALL', label: 'All Feed', type: 'status' },
                    { key: 'LOST', label: 'Lost', type: 'status' },
                    { key: 'FOUND', label: 'Found', type: 'status' },
                  ].map((pill) => {
                    const active = statusFilter === pill.key && selectedCategory === 'All';
                    return (
                      <button
                        key={pill.key}
                        type="button"
                        onClick={() => {
                          setStatusFilter(pill.key);
                          setSelectedCategory('All');
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-[#F1F3F5] text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}

                  <span className="h-4 w-px bg-[#E5E7EB] shrink-0 mx-0.5" aria-hidden="true" />

                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.label;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() =>
                          setSelectedCategory(active ? 'All' : cat.label)
                        }
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FFF1EE] text-[#FF4D2D] border border-[#FFD5CC]'
                            : 'bg-[#F8FAFC] text-[#475569] border border-[#E5E7EB] hover:border-[#CBD5E1]'
                        }`}
                      >
                        #{cat.label.replace(/\s+/g, '')}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline Social Composer Box (Only on Home Feed) */}
              {activeNav === 'all' && (
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-[#FF4D2D] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {userInitials}
                    </div>
                    <button
                      type="button"
                      onClick={() => openComposer('LOST')}
                      className="flex-1 text-left px-4 py-2.5 rounded-full bg-[#F4F5F7] hover:bg-[#EAECEF] text-sm text-[#64748B] transition-colors cursor-pointer"
                    >
                      Spot or lose something on campus? Post it...
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F1F3F5]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openComposer('LOST')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                      >
                        <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                        Report Lost
                      </button>
                      <button
                        type="button"
                        onClick={() => openComposer('FOUND')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#059669] hover:bg-[#D1FAE5] transition-colors cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                        Post Found
                      </button>
                    </div>

                    {onOpenPhotoMatch && (
                      <button
                        type="button"
                        onClick={onOpenPhotoMatch}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-[#FF4D2D] hover:bg-[#FFF1EE] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        AI Search
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Search Input */}
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search posts, buildings, or #categories..."
                  aria-label="Search campus feed"
                  className="w-full bg-white border border-[#E5E7EB] focus:border-[#FF4D2D] rounded-full pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-colors"
                />
              </div>

              {/* Feed Posts */}
              {filteredItems.length === 0 ? (
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-10 text-center">
                  <p className="text-base font-bold text-[#0F172A] mb-1">
                    {activeNav === 'my-posts' ? 'You have no posts yet' : 'No matching posts'}
                  </p>
                  <p className="text-sm text-[#64748B] mb-5">
                    {activeNav === 'my-posts'
                      ? 'Share a lost or found item to the campus feed.'
                      : 'Try clearing your search or category filter.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => openComposer('LOST')}
                    className="inline-flex items-center gap-2 bg-[#FF4D2D] hover:bg-[#E03E20] text-white rounded-full px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Create a Post
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredItems.map((item) => (
                    <FeedPostCard
                      key={item.id}
                      item={item}
                      onSelect={onOpenMatchModal}
                      onToggleBoost={onToggleBoost}
                      isOwner={Boolean(user?.id && item.owner_id === user.id)}
                      canDelete={Boolean(
                        activeNav === 'my-posts' &&
                          onDeleteItem &&
                          user?.id &&
                          item.owner_id === user.id
                      )}
                      onDelete={onDeleteItem}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* Claims & Alerts View */}
          {activeNav === 'my-claims' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
                <h1 className="text-lg font-extrabold text-[#0F172A]">Claims &amp; Alerts</h1>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Track your ownership verifications and pickup statuses.
                </p>
              </div>

              {claimsLoading ? (
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 flex items-center justify-center gap-2 text-sm text-[#64748B]">
                  <Loader className="w-4 h-4 animate-spin text-[#FF4D2D]" aria-hidden="true" />
                  Loading your claims...
                </div>
              ) : claimsError ? (
                <div role="alert" className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#DC2626]">
                  {claimsError}
                </div>
              ) : myClaims.length === 0 ? (
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-10 text-center">
                  <p className="text-base font-bold text-[#0F172A] mb-1">No claims yet</p>
                  <p className="text-sm text-[#64748B]">
                    Tap &ldquo;Claim Item&rdquo; on any post in the feed to verify ownership.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myClaims.map((claim) => {
                    const statusLabel =
                      claim.status === 'claimed'
                        ? 'Pending Review'
                        : claim.status === 'verified'
                        ? 'Approved'
                        : claim.status === 'returned'
                        ? 'Returned'
                        : claim.status === 'rejected'
                        ? 'Rejected'
                        : claim.status;

                    const badgeStyle =
                      statusLabel === 'Approved' || statusLabel === 'Returned'
                        ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                        : statusLabel === 'Rejected'
                        ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
                        : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';

                    return (
                      <div
                        key={claim.id}
                        className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0F172A] truncate">
                            {claim.item_title || `Item #${claim.item_id}`}
                          </p>
                          <p className="text-xs font-mono text-[#64748B] mt-0.5">
                            CLM-{String(claim.id).padStart(4, '0')}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${badgeStyle}`}>
                          {statusLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Profile View */}
          {activeNav === 'profile' && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-6 pb-5 border-b border-[#F1F3F5]">
                <div className="w-14 h-14 rounded-full bg-[#FF4D2D] text-white flex items-center justify-center text-lg font-extrabold shrink-0">
                  {userInitials}
                </div>
                <div>
                  <h1 className="text-lg font-extrabold text-[#0F172A]">
                    {user?.full_name || 'Student'}
                  </h1>
                  <p className="text-xs text-[#64748B]">{userHandle} · {user?.email}</p>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-4 max-w-md">
                <div>
                  <label htmlFor="profile-name" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Display Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] outline-none"
                  />
                </div>

                {profileMessage && (
                  <p className="text-xs font-semibold text-[#059669] flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" aria-hidden="true" />
                    {profileMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={profileSaving}
                  className="bg-[#0F172A] hover:bg-[#FF4D2D] text-white rounded-full px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                >
                  {profileSaving ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur border-t border-[#E5E7EB] px-2 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => setActiveNav('all')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold cursor-pointer ${
            activeNav === 'all' ? 'text-[#FF4D2D]' : 'text-[#64748B]'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span>Feed</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('my-posts')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold cursor-pointer ${
            activeNav === 'my-posts' ? 'text-[#FF4D2D]' : 'text-[#64748B]'
          }`}
        >
          <FileText className="w-5 h-5" aria-hidden="true" />
          <span>Posts</span>
        </button>

        <button
          type="button"
          onClick={() => openComposer('LOST')}
          aria-label="Create new post"
          className="w-11 h-11 rounded-full bg-[#FF4D2D] text-white flex items-center justify-center shadow-sm cursor-pointer"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('my-claims')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold cursor-pointer ${
            activeNav === 'my-claims' ? 'text-[#FF4D2D]' : 'text-[#64748B]'
          }`}
        >
          <Bell className="w-5 h-5" aria-hidden="true" />
          <span>Claims</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('profile')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold cursor-pointer ${
            activeNav === 'profile' ? 'text-[#FF4D2D]' : 'text-[#64748B]'
          }`}
        >
          <UserIcon className="w-5 h-5" aria-hidden="true" />
          <span>Profile</span>
        </button>
      </nav>

      {/* Post Composer Modal */}
      {showReportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs"
          onClick={() => setShowReportModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
        >
          <div
            className="w-full max-w-lg bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xl relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowReportModal(false)}
              aria-label="Close post composer"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <h2 id="report-modal-title" className="text-lg font-extrabold text-[#0F172A] mb-1">
              Create Campus Post
            </h2>
            <p className="text-xs text-[#64748B] mb-4">
              Publish a lost or found item directly to the live feed.
            </p>

            {submitError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 p-1 rounded-full bg-[#F1F3F5]">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, type: 'LOST' }))}
                  className={`py-2 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                    formData.type === 'LOST'
                      ? 'bg-[#DC2626] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  I Lost Something
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, type: 'FOUND' }))}
                  className={`py-2 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                    formData.type === 'FOUND'
                      ? 'bg-[#059669] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  I Found Something
                </button>
              </div>

              <div>
                <label htmlFor="report-title" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Item Title
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                </label>
                <input
                  id="report-title"
                  type="text"
                  required
<<<<<<< HEAD
                  placeholder="e.g., Nautica Navy Backpack"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
=======
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Black Sony Headphones"
                  className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] outline-none"
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
<<<<<<< HEAD
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5" htmlFor="category">
=======
                  <label htmlFor="report-category" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                    Category
                  </label>
                  <select
                    id="report-category"
                    value={formData.category}
<<<<<<< HEAD
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                  >
                    <option>Electronics</option>
                    <option>Wallets</option>
                    <option>Bags</option>
                    <option>Keys</option>
                    <option>IDs &amp; Cards</option>
=======
                    onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.label}>
                        {c.label}
                      </option>
                    ))}
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                  </select>
                </div>

                <div>
<<<<<<< HEAD
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5" htmlFor="location">
                    Campus Location
=======
                  <label htmlFor="report-location" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Location
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                  </label>
                  <input
                    id="report-location"
                    type="text"
                    required
                    value={formData.location}
<<<<<<< HEAD
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
=======
                    onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                    placeholder="e.g. Main Library 2F"
                    className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] outline-none"
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                  />
                </div>
              </div>

              <div>
<<<<<<< HEAD
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5" htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={3}
                  placeholder="Color, brand, stickers, or distinguishing details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
=======
                <label htmlFor="report-description" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Caption / Details
                </label>
                <textarea
                  id="report-description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Distinctive stickers, case color, or where you left it..."
                  className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#FF4D2D] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] outline-none resize-none"
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                />
              </div>

              <div>
<<<<<<< HEAD
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5" htmlFor="image">
                  Photo (Recommended for AI Match)
                </label>
                <label
                  htmlFor="image"
                  className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-[#e4e4e7] hover:border-[#e85a3c] rounded-2xl p-4 bg-[#faf8f6] cursor-pointer transition"
                >
                  <Upload className="w-5 h-5 text-[#e85a3c]" />
                  <span className="text-xs font-semibold text-zinc-700">
                    {selectedImage ? selectedImage.name : 'Click to upload item photo'}
                  </span>
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="mt-3 w-full max-h-48 object-cover rounded-xl border border-[#ece7e2]"
                  />
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowReportModal(false);
                    setFormError('');
                  }}
                  disabled={formSubmitting}
                  className="px-4 py-2.5 rounded-xl border border-[#e4e4e7] text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
=======
                <label htmlFor="report-photo" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Photo (optional, max 5 MB)
                </label>
                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-[#E5E7EB] bg-[#F8FAFC]">
                    <img
                      src={imagePreview}
                      alt="Upload preview"
                      className="w-full h-44 object-cover"
                    />
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label="Remove uploaded image"
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-white/95 border border-[#E5E7EB] text-xs font-bold text-[#DC2626] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="report-photo"
                    className="flex flex-col items-center justify-center gap-1.5 p-5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#FF4D2D] transition-colors cursor-pointer text-center"
                  >
                    <Upload className="w-5 h-5 text-[#64748B]" aria-hidden="true" />
                    <span className="text-xs font-semibold text-[#0F172A]">
                      Tap to attach a photo
                    </span>
                    <span className="text-[11px] text-[#64748B]">PNG, JPG up to 5 MB</span>
                    <input
                      id="report-photo"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2.5 rounded-full border border-[#E5E7EB] bg-white text-xs font-bold text-[#475569] hover:text-[#0F172A] cursor-pointer"
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                >
                  Cancel
                </button>
                <button
                  type="submit"
<<<<<<< HEAD
                  disabled={formSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-[#e85a3c] hover:bg-[#d64c2f] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  {formSubmitting ? 'Posting...' : 'Publish to Feed'}
=======
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#FF4D2D] hover:bg-[#E03E20] disabled:opacity-60 text-white text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>Publish Post</span>
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}