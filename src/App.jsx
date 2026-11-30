import React, { useState, useEffect } from 'react';
import StudentDashboard from './components/StudentDashboard';
import AdminPage from './components/AdminPage';
import { CATEGORY_DISPLAY } from './constants/categories';
import RedesignedLanding from './components/RedesignedLanding';
import AdminLogin from './components/AdminLogin';
import { MatchModal, AiPhotoMatchModal } from './components/Shared';
import { Loader } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { api } from './services/api';

export default function App() {
  const { user, token, loading: authLoading, isAuthenticated, logout } = useAuth();
  const [selectedMatchItem, setSelectedMatchItem] = useState(null);
  const [isPhotoMatchOpen, setIsPhotoMatchOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [isOfflineDemo, setIsOfflineDemo] = useState(false);
  const [error, setError] = useState('');
  const [claims, setClaims] = useState([]);

  const isAdminRoute = window.location.hash === '#/admin';

  useEffect(() => {
    if (isAuthenticated && token) {
      loadItems();
      if (user?.role === 'admin' || user?.role === 'staff') {
        loadClaims();
      }
    }
  }, [isAuthenticated, token, user]);

  const transformItem = (item) => ({
    id: item.id,
    type:
      item.status === 'lost'
        ? 'LOST'
        : item.status === 'found'
        ? 'FOUND'
        : item.status?.toUpperCase() || 'LOST',
    title: item.title,
    category: CATEGORY_DISPLAY[item.category] || 'Other',
    location: item.location || '',
    date: item.date_reported
      ? new Date(item.date_reported).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })
      : 'Recently',
    image: item.image_urls?.[0] || null,
    description: item.description || '',
    owner_id: item.owner_id,
    authorName: item.author_name || null,
    boostCount: item.boost_count ?? 0,
    boosted: Boolean(item.boosted_by_me),
    matchScore:
      item.match_scores?.[0]?.score != null
        ? Number(item.match_scores[0].score).toFixed(0)
        : null,
    matches: item.match_scores || null,
  });

  const loadItems = async () => {
    setItemsLoading(true);
    setError('');
    try {
      const result = await api.items.list({ size: 50 }, token);
      if (Array.isArray(result)) {
        setItems(result.map(transformItem));
        setIsOfflineDemo(false);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error('Failed to load items:', err);
      setError('Unable to reach backend items API.');
      setItems([]);
      setIsOfflineDemo(true);
    } finally {
      setItemsLoading(false);
    }
  };

  const loadClaims = async () => {
    try {
      const result = await api.claims.list(token);
      setClaims(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error('Failed to load claims:', err);
    }
  };

  const handleReportNewItem = async () => {
    await loadItems();
    setError('');
  };

  const handleDeleteItem = async (itemId) => {
    if (!token) return;
    try {
      await api.items.delete(token, itemId);
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch (err) {
      setError(err.message || 'Failed to delete post.');
    }
  };

  const handleToggleBoost = async (itemId) => {
    if (isOfflineDemo || !token) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                boosted: !item.boosted,
                boostCount: Math.max(0, (item.boostCount ?? 0) + (item.boosted ? -1 : 1)),
              }
            : item
        )
      );
      return;
    }

    try {
      const res = await api.items.toggleBoost(token, itemId);
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, boostCount: res.boost_count, boosted: res.boosted }
            : item
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update boost.');
    }
  };

  const handleAddNewClaim = async () => {
    setSelectedMatchItem(null);
    setError('');
    if (user?.role === 'admin' || user?.role === 'staff') {
      loadClaims();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] text-[#0F172A] flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-7 h-7 text-[#FF4D2D] animate-spin mx-auto mb-3" aria-label="Loading" />
          <p className="text-sm text-[#475569] font-medium">Loading Gamit Feed...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return isAdminRoute ? <AdminLogin /> : <RedesignedLanding />;
  }

  return (
    <div className="w-full min-h-screen bg-[#F4F5F7] text-[#0F172A]">
      {error && (
        <div
          role="alert"
          className="max-w-4xl mx-auto px-4 pt-3"
        >
          <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-2xl text-sm text-[#B91C1C]">
            {error}
          </div>
        </div>
      )}

      {itemsLoading && user?.role !== 'admin' && user?.role !== 'staff' && (
        <div className="max-w-[620px] mx-auto px-4 pt-3">
          <div className="p-3 bg-white border border-[#E5E7EB] rounded-2xl text-xs font-medium text-[#475569] flex items-center gap-2">
            <Loader className="w-3.5 h-3.5 animate-spin text-[#FF4D2D]" aria-hidden="true" />
            Refreshing campus feed...
          </div>
        </div>
      )}

      {user?.role === 'admin' || user?.role === 'staff' ? (
        <AdminPage
          onLogout={() => {
            localStorage.removeItem('authToken');
            logout();
            window.location.reload();
          }}
        />
      ) : (
        <StudentDashboard
          items={items}
          onReportNewItem={handleReportNewItem}
          onOpenMatchModal={(item) => setSelectedMatchItem(item)}
          onOpenPhotoMatch={() => setIsPhotoMatchOpen(true)}
          onDeleteItem={handleDeleteItem}
          onToggleBoost={handleToggleBoost}
          user={user}
          isOfflineDemo={isOfflineDemo}
        />
      )}

      {selectedMatchItem && (
        <MatchModal
          item={selectedMatchItem}
          onClose={() => setSelectedMatchItem(null)}
          onSubmitClaim={handleAddNewClaim}
        />
      )}

      {isPhotoMatchOpen && (
        <AiPhotoMatchModal
          onClose={() => setIsPhotoMatchOpen(false)}
          onOpenMatchModal={(item) => {
            setIsPhotoMatchOpen(false);
            setSelectedMatchItem(item);
          }}
        />
      )}
    </div>
  );
}
