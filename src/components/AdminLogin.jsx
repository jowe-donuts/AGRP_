import React, { useState } from 'react';
import { ShieldAlert, Loader, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import AdminPage from './AdminPage';

export default function AdminLogin() {
  const { login, token, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(email, password);

    if (result && result.success) {
      const role = result.user?.role;
      if (role === 'admin' || role === 'staff') {
        // Auto-route to admin dashboard
        window.location.hash = '/admin';
      } else {
        setError('Staff or admin access only.');
      }
    } else {
      setError(result?.error || 'Invalid credentials.');
    }
    setLoading(false);
  };

  if (token && (user?.role === 'admin' || user?.role === 'staff')) {
    return <AdminPage onLogout={() => window.location.reload()} />;
  }

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <button
          onClick={() => (window.location.hash = '/')}
          className="flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white mb-6 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to home
        </button>

        <div className="bg-[#1E293B] rounded-2xl p-6 border border-[#334155]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-[#FF4D2D] rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Staff & Admin</h1>
              <p className="text-xs text-[#94A3B8]">Restricted access</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC2626]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gamit.edu"
                required
                className="w-full bg-[#0F172A] border border-[#334155] focus:border-[#FF4D2D] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#475569] outline-none transition"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#0F172A] border border-[#334155] focus:border-[#FF4D2D] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#475569] outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FF4D2D] hover:bg-[#ff6545] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
