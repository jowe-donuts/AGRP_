import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  X,
  CheckCircle,
  Camera,
  Upload,
  ArrowRight,
  MapPin,
  Calendar,
  Package,
} from 'lucide-react';
import { api } from '../services/api';
import { CATEGORY_DISPLAY } from '../constants/categories';

export function MatchModal({ item, onClose, onSubmitClaim }) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [imgError, setImgError] = useState(false);
  const [fetchedMatch, setFetchedMatch] = useState(null);

  useEffect(() => {
    setSubmitted(false);
    setError('');
    setProofFile(null);
    setProofPreview('');
    setImgError(false);
    setFetchedMatch(null);

    if (!item || item.matches?.[0] || typeof item.id !== 'number') return;

    let cancelled = false;
    api.items
      .getMatchResult(item.id)
      .then((res) => {
        if (!cancelled && res && res.score != null) {
          setFetchedMatch(res);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  useEffect(() => {
    return () => {
      if (proofPreview) URL.revokeObjectURL(proofPreview);
    };
  }, [proofPreview]);

  if (!item) return null;

  const bestMatch = item.matches?.[0] || fetchedMatch || null;

  const handleProofChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > 5 * 1024 * 1024) {
      setError('Proof image must be 5 MB or smaller.');
      return;
    }
    setError('');
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofFile(file);
    setProofPreview(file ? URL.createObjectURL(file) : '');
  };

  const clearProof = () => {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofFile(null);
    setProofPreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Your session expired. Please sign in again.');
        setLoading(false);
        return;
      }

      const claimData = await api.claims.submit(token, item.id, proofFile);
      clearProof();

<<<<<<< HEAD
      if (proofPreview) URL.revokeObjectURL(proofPreview);
      setProofFile(null);
      setProofPreview('');

=======
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
      if (onSubmitClaim) {
        onSubmitClaim({
          id: claimData.id,
          itemId: item.id,
          itemTitle: item.title,
          status: claimData.status,
        });
      }

      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to submit claim. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
<<<<<<< HEAD
    <div className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#ece7e2] rounded-3xl max-w-2xl w-full p-6 relative shadow-2xl max-h-[90vh] overflow-y-auto text-zinc-900">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-500 hover:text-zinc-900 p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 z-10"
          aria-label="Close modal"
=======
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-modal-title"
    >
      <div
        className="w-full max-w-lg bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xl relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close item details"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {!submitted ? (
          <>
<<<<<<< HEAD
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff0ec] text-[#d9482b] text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> AI Match &amp; Claim Review
            </div>

            {item.image && (
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-60 object-cover rounded-2xl border border-[#ece7e2] mb-4"
              />
            )}

            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <h2 className="text-xl font-bold text-zinc-900">{item.title}</h2>
              <span
                className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                  item.type === 'LOST'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
=======
            <div className="flex items-center gap-2 mb-3">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide border ${
                  item.type === 'FOUND'
                    ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                    : 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                }`}
              >
                {item.type}
              </span>
<<<<<<< HEAD
            </div>

            <p className="text-xs text-zinc-500 mb-3">
              {item.category} · {item.date} · 📍 {item.location || 'Location not specified'}
            </p>

            {item.description && (
              <p className="text-sm text-zinc-700 bg-[#faf8f6] border border-[#ece7e2] rounded-xl p-3.5 mb-4">
                {item.description}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div className="bg-[#faf8f6] p-4 rounded-2xl border border-[#ece7e2]">
                <p className="text-xs text-zinc-500 mb-1">AI Visual Match</p>
                {bestMatch ? (
                  <>
                    <p className="text-xl font-extrabold text-emerald-600">
                      {Number(bestMatch.score).toFixed(1)}%
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      Most similar to &ldquo;{bestMatch.candidate_title}&rdquo;
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-zinc-800">No AI match yet</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      You can still submit a claim if you recognize this item.
                    </p>
                  </>
                )}
              </div>

              <div className="bg-[#faf8f6] p-4 rounded-2xl border border-[#ece7e2]">
                <p className="text-xs text-zinc-500 mb-1">Ownership Proof</p>
                <p className="text-sm font-bold text-zinc-800">Photo Verification</p>
                <p className="text-xs text-zinc-500 mt-1">
                  Admin compares your proof photo with the posted item before approving.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  <Upload className="w-3.5 h-3.5 inline mr-1.5 text-[#e85a3c]" />
                  Proof Photo (optional but recommended)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProofChange}
                  disabled={loading}
                  className="w-full bg-[#faf8f6] border border-[#e4e4e7] rounded-xl px-3.5 py-2 text-xs text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-[#e85a3c] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
                {proofPreview && (
                  <img
                    src={proofPreview}
                    alt="Proof preview"
                    className="mt-2 max-h-36 rounded-xl border border-[#ece7e2]"
                  />
=======
              <span className="text-xs font-mono text-[#64748B]">
                #{item.category?.replace(/\s+/g, '') || 'Item'}
              </span>
            </div>

            <h2 id="match-modal-title" className="text-xl font-extrabold text-[#0F172A] mb-2">
              {item.title}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] mb-4">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#FF4D2D]" aria-hidden="true" />
                {item.location || 'Main Campus'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {item.date || 'Recently'}
              </span>
            </div>

            <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#F1F3F5] border border-[#E5E7EB] mb-4">
              {item.image && !imgError ? (
                <img
                  src={item.image}
                  alt={item.title}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                  <Package className="w-8 h-8" aria-hidden="true" />
                </div>
              )}
            </div>

            {item.description && (
              <p className="text-sm text-[#475569] leading-relaxed mb-4">
                {item.description}
              </p>
            )}

            {bestMatch && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#FFF1EE] border border-[#FFD5CC] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#FF4D2D] shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">AI Visual Match Detected</p>
                    <p className="text-[11px] text-[#475569]">
                      CLIP similarity score with another campus post
                    </p>
                  </div>
                </div>
                <span className="text-sm font-mono font-extrabold text-[#FF4D2D] tabular-nums">
                  {Number(bestMatch.score).toFixed(0)}%
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 pt-3 border-t border-[#F1F3F5]">
              <div>
                <label htmlFor="claim-proof" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Proof of Ownership (optional photo, max 5 MB)
                </label>
                {proofPreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-[#E5E7EB]">
                    <img
                      src={proofPreview}
                      alt="Ownership proof preview"
                      className="w-full h-36 object-cover"
                    />
                    <button
                      type="button"
                      onClick={clearProof}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-white/95 border border-[#E5E7EB] text-xs font-bold text-[#DC2626] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="claim-proof"
                    className="flex items-center justify-center gap-2 p-3.5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#FF4D2D] transition-colors cursor-pointer text-xs font-semibold text-[#475569]"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>Attach receipt, serial number, or photo</span>
                    <input
                      id="claim-proof"
                      type="file"
                      accept="image/*"
                      onChange={handleProofChange}
                      className="sr-only"
                    />
                  </label>
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
<<<<<<< HEAD
                className="w-full bg-[#e85a3c] hover:bg-[#d64c2f] disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition flex items-center justify-center gap-2"
              >
                {loading ? 'Submitting...' : 'Submit Claim for Admin Review'}
=======
                className="w-full bg-[#FF4D2D] hover:bg-[#E03E20] disabled:opacity-60 text-white rounded-full py-2.5 text-sm font-bold transition-colors cursor-pointer"
              >
                {loading ? 'Submitting Claim...' : 'Submit Ownership Claim'}
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
              </button>
            </form>
          </>
        ) : (
<<<<<<< HEAD
          <div className="text-center py-8">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900 mb-2">Claim Submitted!</h3>
            <p className="text-zinc-500 text-sm max-w-sm mx-auto mb-6">
              Your claim has been logged for campus admin verification.
            </p>
            <button
              onClick={onClose}
              className="bg-zinc-900 hover:bg-zinc-800 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition"
=======
          <div className="py-6 text-center">
            <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-extrabold text-[#0F172A] mb-1">Claim Submitted</h3>
            <p className="text-sm text-[#64748B] mb-5">
              Campus staff will review your claim and notify you in your Claims tab.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-[#0F172A] hover:bg-[#FF4D2D] text-white text-xs font-bold transition-colors cursor-pointer"
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
            >
              Back to Feed
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AiPhotoMatchModal({ onClose, onOpenMatchModal }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [textQuery, setTextQuery] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [matches, setMatches] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }
    setError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelectedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedFile && !textQuery.trim()) {
      setError('Add a photo or type a description first.');
      return;
    }
    setIsScanning(true);
    setError('');
    const token = localStorage.getItem('authToken');
    try {
      const res = await api.items.aiSearch(token, {
        query: textQuery.trim() || null,
        file: selectedFile,
      });
      setMatches(
        (Array.isArray(res) ? res : []).map((r) => ({
          id: r.id,
          type: r.status === 'found' ? 'FOUND' : 'LOST',
          title: r.title,
          category: CATEGORY_DISPLAY[r.category] || 'Other',
          location: r.location || '',
          date: r.date_reported
            ? new Date(r.date_reported).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            : 'Recently',
          image: r.image_urls?.[0] || null,
          description: r.description || '',
          score: r.ai_score,
        }))
      );
      setHasSearched(true);
    } catch (err) {
      setError(err.message || 'Search failed. Is the backend running?');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-photo-modal-title"
    >
      <div
        className="w-full max-w-lg bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xl relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI search"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F4F6] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-[#FF4D2D]" aria-hidden="true" />
          <h2 id="ai-photo-modal-title" className="text-lg font-extrabold text-[#0F172A]">
            AI Search
          </h2>
        </div>
        <p className="text-xs text-[#64748B] mb-4">
          Upload a photo and/or describe your item to find the closest posts on the campus feed.
        </p>

        {previewUrl ? (
          <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#F8FAFC] mb-3">
            <img src={previewUrl} alt="Query item" className="w-full h-36 object-contain" />
            <button
              type="button"
              onClick={clearSelectedFile}
              className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-white/95 border border-[#E5E7EB] text-xs font-bold text-[#DC2626] cursor-pointer"
            >
              Remove
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#FF4D2D] transition-colors cursor-pointer mb-3">
            <Camera className="w-7 h-7 text-[#FF4D2D]" aria-hidden="true" />
            <span className="text-xs font-bold text-[#0F172A]">
              {selectedFile ? selectedFile.name : 'Choose a photo (optional)'}
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="sr-only" />
          </label>
        )}

        <form onSubmit={handleSearch} className="space-y-3">
          <input
            type="text"
            value={textQuery}
            onChange={(e) => setTextQuery(e.target.value)}
            placeholder="Describe it, e.g., a black water bottle with a campus sticker"
            aria-label="Text description"
            className="w-full bg-[#F4F5F7] rounded-full px-4 py-2.5 text-xs text-[#0F172A] outline-none focus:ring-1 focus:ring-[#FF4D2D]"
          />

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isScanning}
            className="w-full bg-[#FF4D2D] hover:bg-[#E03E20] disabled:opacity-60 text-white rounded-full py-2.5 text-sm font-bold transition-colors cursor-pointer"
          >
            {isScanning ? 'Scanning campus feed...' : 'Search for similar posts'}
          </button>
        </form>

        {isScanning && (
          <p className="text-xs font-semibold text-[#FF4D2D] text-center py-3">
            Scanning campus feed posts...
          </p>
        )}

        {!isScanning && hasSearched && matches.length > 0 && (
          <div className="mt-4 space-y-2.5">
            <p className="text-xs font-bold text-[#0F172A]">
              {matches.length} closest match{matches.length === 1 ? '' : 'es'}
            </p>
            {matches.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onOpenMatchModal(m)}
                className="w-full text-left p-3 rounded-xl border border-[#E5E7EB] hover:border-[#FF4D2D] flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {m.image ? (
                    <img src={m.image} alt="" className="w-11 h-11 rounded-lg object-cover bg-[#F1F3F5] shrink-0" />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-[#F1F3F5] flex items-center justify-center text-[#64748B] shrink-0">
                      <Package className="w-5 h-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F172A] truncate">
                      <span className="font-mono text-[11px] text-[#64748B] mr-1">#{m.id}</span>
                      {m.title}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">{m.location || 'Campus'}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#FF4D2D] shrink-0">
                  {Math.round(m.score)}%
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        )}

        {!isScanning && hasSearched && matches.length === 0 && (
          <p className="mt-4 text-xs text-[#64748B] text-center py-3">
            No similar posts on the feed yet — it may help to post yours so others can match it.
          </p>
        )}
      </div>
    </div>
  );
}
