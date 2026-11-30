import React, { useMemo, useState } from 'react';
import {
  Search, Plus, Sparkles, MapPin, Calendar, Share2,
  Heart, ArrowUpRight, LogOut, Check, Package, Upload
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import { CATEGORY_TO_ENUM } from '../constants/categories';

export default function StudentDashboard({
  items = [],
  onReportNewItem,
  onOpenMatchModal,
  user
}) {
  const { logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showReportModal, setShowReportModal] = useState(false);
  const [boostedIds, setBoostedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const [formData, setFormData] = useState({
    type: 'LOST',
    title: '',
    category: 'Electronics',
    location: '',
    description: ''
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const categories = ['All', 'Electronics', 'Wallets', 'Bags', 'Keys', 'IDs & Cards', 'My Posts'];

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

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
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setSelectedImage(null);
      setImagePreview('');
    } catch (err) {
      setFormError(err.message || 'Failed to report item. Please try again.');
    } finally {
      setFormSubmitting(false);
    }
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
              <div className="font-bold text-sm leading-tight text-zinc-900">Gamit</div>
              <div className="text-[11px] text-zinc-500">campus feed</div>
            </div>
          </div>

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
            </div>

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
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  placeholder="e.g., Nautica Navy Backpack"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5" htmlFor="category">
                    Category
                  </label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                  >
                    <option>Electronics</option>
                    <option>Wallets</option>
                    <option>Bags</option>
                    <option>Keys</option>
                    <option>IDs &amp; Cards</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5" htmlFor="location">
                    Campus Location
                  </label>
                  <input
                    id="location"
                    type="text"
                    required
                    placeholder="e.g., Library, 3rd Floor"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e4e4e7] bg-[#faf8f6] text-sm focus:outline-none focus:border-[#e85a3c]"
                  />
                </div>
              </div>

              <div>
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
                />
              </div>

              <div>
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
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-[#e85a3c] hover:bg-[#d64c2f] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  {formSubmitting ? 'Posting...' : 'Publish to Feed'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}