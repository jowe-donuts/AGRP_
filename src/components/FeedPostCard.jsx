import React, { useState } from 'react';
import {
  Heart,
  Sparkles,
  Share2,
  MapPin,
  Trash2,
  Package,
  Check,
  ArrowUpRight,
} from 'lucide-react';

function getInitials(name) {
  if (!name) return 'CM';
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export default function FeedPostCard({
  item,
  onSelect,
  onToggleBoost,
  canDelete = false,
  onDelete,
  isOwner = false,
}) {
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  const boosted = Boolean(item.boosted);
  const boostCount = item.boostCount ?? 0;

  const authorName = isOwner
    ? 'You'
    : item.authorName || (item.owner_id ? `Campus Member #${item.owner_id}` : 'Campus Member');
  const authorHandle = isOwner
    ? '@you'
    : item.authorHandle || (item.owner_id ? `@student_${item.owner_id}` : '@campus');

  const handleShare = async (e) => {
    e.stopPropagation();
    const text = `[${item.type}] ${item.title} — ${item.location || 'Campus'} on Gamit`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const isFound = item.type === 'FOUND';

  return (
    <article
      data-slot="feed-post"
      className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 lg:p-6 transition-colors hover:border-[#CBD5E1] lg:max-w-[640px]"
    >
      {/* Post Header: Avatar + Author + Timestamp + Status */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
              isOwner
                ? 'bg-[#FF4D2D] text-white'
                : 'bg-[#0F172A] text-white'
            }`}
            aria-hidden="true"
          >
            {getInitials(authorName)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-bold text-[#0F172A] truncate">
                {authorName}
              </span>
              <span className="text-xs text-[#64748B] truncate">{authorHandle}</span>
              <span className="text-xs text-[#CBD5E1]" aria-hidden="true">·</span>
              <span className="text-xs text-[#64748B] font-mono">{item.date || 'Just now'}</span>
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-[#FF4D2D] shrink-0" aria-hidden="true" />
                <span className="truncate">{item.location || 'Main Campus'}</span>
              </span>
              <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
              <span className="text-[#475569] font-medium">#{item.category?.replace(/\s+/g, '') || 'Item'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border ${
              isFound
                ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                : 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
            }`}
          >
            {item.type}
          </span>
          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete ${item.title}`}
              className="p-1.5 rounded-full text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Post Caption */}
      <div className="mb-3">
        <h3 className="text-[16px] font-bold text-[#0F172A] leading-snug mb-1">
          {item.title}
        </h3>
        {item.description && (
          <p className="text-sm text-[#475569] leading-relaxed line-clamp-3">
            {item.description}
          </p>
        )}
      </div>

      {/* Post Media */}
      {item.image && !imgError ? (
        <div
          onClick={() => onSelect(item)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(item);
            }
          }}
          className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#F1F3F5] border border-[#E5E7EB] mb-3.5 cursor-pointer group"
        >
          <img
            src={item.image}
            alt={item.title}
            onError={() => setImgError(true)}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.015]"
          />
          {item.matchScore && (
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#0F172A]/90 text-white backdrop-blur-sm tabular-nums flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#FF4D2D]" aria-hidden="true" />
              {item.matchScore}% AI Match
            </span>
          )}
        </div>
      ) : (
        <div
          onClick={() => onSelect(item)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(item);
            }
          }}
          className="relative h-40 w-full rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] mb-3.5 flex flex-col items-center justify-center text-[#64748B] cursor-pointer hover:border-[#FF4D2D] transition-colors"
        >
          <Package className="w-7 h-7 mb-1.5" aria-hidden="true" />
          <span className="text-xs font-medium">No photo attached — tap to view details</span>
          {item.matchScore && (
            <span className="mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#FFF1EE] text-[#FF4D2D] border border-[#FFD5CC] tabular-nums">
              {item.matchScore}% AI Match
            </span>
          )}
        </div>
      )}

      {/* Social Engagement & Action Bar */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F3F5]">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => (onToggleBoost ? onToggleBoost(item.id) : onSelect(item))}
            aria-pressed={boosted}
            aria-label={boosted ? 'Remove boost' : 'Boost post for visibility'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              boosted
                ? 'bg-[#FFF1EE] text-[#FF4D2D]'
                : 'text-[#475569] hover:bg-[#F3F4F6] hover:text-[#0F172A]'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${boosted ? 'fill-[#FF4D2D] text-[#FF4D2D]' : ''}`}
              aria-hidden="true"
            />
            <span className="tabular-nums">{boostCount}</span>
            <span className="hidden sm:inline">Boost</span>
          </button>

          <button
            type="button"
            onClick={() => onSelect(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#475569] hover:bg-[#F3F4F6] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#FF4D2D]" aria-hidden="true" />
            <span>AI Match</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Copy post link"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#475569] hover:bg-[#F3F4F6] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                <span className="text-[#059669]">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelect(item)}
          className="inline-flex items-center gap-1.5 bg-[#0F172A] hover:bg-[#FF4D2D] text-white rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
        >
          <span>{isFound ? 'Claim Item' : 'View & Claim'}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
