import React, { useState, useEffect } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  PackageCheck,
  Search,
  LogOut,
  X,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';

export default function AdminPage({ onLogout }) {
  const [adminTab, setAdminTab] = useState('claims'); // 'claims' | 'all'
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState(null);

  useEffect(() => {
    loadClaims();
  }, []);

  useEffect(() => {
    if (!proofPreviewUrl) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setProofPreviewUrl(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [proofPreviewUrl]);

  const loadClaims = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const claimsData = await api.claims.list(token);
      const claimantIds = [...new Set(claimsData.map((c) => c.claimant_id))];

      const usersData =
        claimantIds.length > 0 ? await api.auth.getUsersBatch(token, claimantIds) : [];
      const usersMap = Object.fromEntries(usersData.map((u) => [u.id, u]));

      const itemsData = await api.items.list({ size: 50 });
      const itemsMap = Object.fromEntries(itemsData.map((i) => [i.id, i]));

      const enriched = claimsData.map((c) => {
        const user = usersMap[c.claimant_id];
        const item = itemsMap[c.item_id];
        const bestScore = item?.match_scores?.[0]?.score;
        return {
          id: c.id,
          itemId: c.item_id,
          claimantId: c.claimant_id,
          studentName: user?.full_name || user?.email || `User #${c.claimant_id}`,
          studentId: `STU-${String(c.claimant_id).padStart(4, '0')}`,
          itemTitle: c.item_title || item?.title || `Item #${c.item_id}`,
          itemCode: `ITM-${String(c.item_id).padStart(4, '0')}`,
          proofImage: c.proof_image,
          aiScore: bestScore != null ? `${Number(bestScore).toFixed(1)}%` : 'No match',
          status:
            c.status === 'claimed'
              ? 'Pending'
              : c.status === 'verified'
              ? 'Approved'
              : c.status === 'returned'
              ? 'Returned'
              : c.status === 'rejected'
              ? 'Rejected'
              : c.status,
        };
      });

      setClaims(enriched);
    } catch (err) {
      console.error('Failed to load claims:', err);
      setError(err.message || 'Unable to load claims from the verification desk API.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (claimId, action) => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    setActionLoading(claimId);
    setError('');
    try {
      if (action === 'Approved') await api.claims.approve(token, claimId);
      else if (action === 'Rejected') await api.claims.reject(token, claimId);
      else if (action === 'Returned') await api.claims.return(token, claimId);
      await loadClaims();
    } catch (err) {
      console.error('Failed to update claim:', err);
      setError(err.message || `Failed to update claim #${claimId}.`);
    } finally {
      setActionLoading(null);
    }
  };

  const pendingCount = claims.filter((c) => c.status === 'Pending').length;
  const approvedCount = claims.filter((c) => c.status === 'Approved').length;
  const returnedCount = claims.filter((c) => c.status === 'Returned').length;

  const metrics = [
    { title: 'Total Claims', count: claims.length, icon: FileText, highlight: false },
    { title: 'Pending Review', count: pendingCount, icon: Clock, highlight: pendingCount > 0 },
    { title: 'Approved', count: approvedCount, icon: CheckCircle2, highlight: false },
    { title: 'Returned', count: returnedCount, icon: PackageCheck, highlight: false },
  ];

  const displayedClaims = claims.filter((claim) => {
    if (adminTab === 'claims' && claim.status !== 'Pending' && claim.status !== 'Approved') {
      return false;
    }
    if (statusFilter !== 'All' && claim.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        claim.studentName?.toLowerCase().includes(q) ||
        claim.itemTitle?.toLowerCase().includes(q) ||
        String(claim.id).includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';
      case 'Approved':
        return 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]';
      case 'Returned':
        return 'bg-[#F1F3F5] text-[#475569] border-[#E5E7EB]';
      case 'Rejected':
        return 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]';
      default:
        return 'bg-[#F1F3F5] text-[#475569] border-[#E5E7EB]';
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#0F172A]">
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#FF4D2D] flex items-center justify-center text-white font-extrabold text-sm">
              G
            </span>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-[#0F172A]">
                Gamit
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF1EE] text-[#FF4D2D]">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                Moderation Desk
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] text-xs font-bold text-[#0F172A] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
            Claim Verification Queue
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Review student ownership proofs, approve handoffs, and mark items returned.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-[#64748B] mb-1.5">{m.title}</p>
                  <p
                    className={`text-2xl font-extrabold tabular-nums ${
                      m.highlight ? 'text-[#FF4D2D]' : 'text-[#0F172A]'
                    }`}
                  >
                    {m.count}
                  </p>
                </div>
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    m.highlight ? 'bg-[#FFF1EE] text-[#FF4D2D]' : 'bg-[#F1F3F5] text-[#475569]'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#DC2626]"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-full bg-white border border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setAdminTab('claims')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  adminTab === 'claims' ? 'bg-[#0F172A] text-white' : 'text-[#64748B]'
                }`}
              >
                Active Queue
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  adminTab === 'all' ? 'bg-[#0F172A] text-white' : 'text-[#64748B]'
                }`}
              >
                All Claims
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Pending', 'Approved', 'Returned', 'Rejected'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#FFF1EE] text-[#FF4D2D] border border-[#FFD5CC]'
                      : 'bg-white text-[#475569] border border-[#E5E7EB] hover:border-[#CBD5E1]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student or item..."
              aria-label="Search claims"
              className="w-full bg-white border border-[#E5E7EB] focus:border-[#FF4D2D] rounded-full pl-9 pr-4 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none"
            />
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#64748B]">
              Loading verification queue...
            </div>
          ) : displayedClaims.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-base font-bold text-[#0F172A] mb-1">No claims match your filter</p>
              <p className="text-sm text-[#64748B]">
                Switch to &ldquo;All Claims&rdquo; or clear your search query.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3.5 px-4">Claim</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Post / Item</th>
                    <th className="py-3.5 px-4">Proof</th>
                    <th className="py-3.5 px-4">AI Score</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F5] text-sm">
                  {displayedClaims.map((claim) => {
                    const isBusy = actionLoading === claim.id;
                    return (
                      <tr key={claim.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                          CLM-{String(claim.id).padStart(4, '0')}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#0F172A]">{claim.studentName}</div>
                          <div className="text-xs font-mono text-[#64748B]">{claim.studentId}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#0F172A]">{claim.itemTitle}</div>
                          <div className="text-xs font-mono text-[#64748B]">{claim.itemCode}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          {claim.proofImage ? (
                            <button
                              type="button"
                              onClick={() => setProofPreviewUrl(claim.proofImage)}
                              className="px-3 py-1 rounded-full bg-[#F1F3F5] hover:bg-[#E5E7EB] text-xs font-semibold text-[#0F172A] cursor-pointer"
                            >
                              View Proof
                            </button>
                          ) : (
                            <span className="text-xs text-[#94A3B8]">None</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {claim.aiScore}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusBadge(
                              claim.status
                            )}`}
                          >
                            {claim.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {claim.status === 'Pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleAction(claim.id, 'Approved')}
                                  className="px-3.5 py-1.5 rounded-full bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleAction(claim.id, 'Rejected')}
                                  className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FEF2F2] disabled:opacity-50 text-[#DC2626] border border-[#FECACA] text-xs font-bold cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {claim.status === 'Approved' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleAction(claim.id, 'Returned')}
                                className="px-3.5 py-1.5 rounded-full bg-[#0F172A] hover:bg-[#FF4D2D] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                              >
                                Mark Returned
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {proofPreviewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs"
          onClick={() => setProofPreviewUrl(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Proof photo preview"
        >
          <div
            className="max-w-xl w-full bg-white border border-[#E5E7EB] rounded-2xl p-4 relative shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setProofPreviewUrl(null)}
              aria-label="Close proof preview"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <img
              src={proofPreviewUrl}
              alt="Submitted ownership proof"
              className="w-full max-h-[75vh] object-contain rounded-xl bg-[#F8FAFC]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
