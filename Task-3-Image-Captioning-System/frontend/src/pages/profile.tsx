import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { apiCall } from '../utils/api';
import { User, Mail, Lock, Shield, CheckCircle, AlertTriangle } from 'lucide-react';

export default function ProfileSettings() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const { theme } = themeCtx();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    setUsername(user.username);
    setEmail(user.email);
  }, [user, authLoading]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!username.trim() || !email.trim()) {
      setError('Username and email cannot be blank');
      return;
    }

    try {
      setLoading(true);
      const updated = await apiCall('/profile', 'PUT', { username, email });
      updateUser({ username: updated.username, email: updated.email });
      setMessage('Profile credentials updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile details.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!password.trim()) {
      setError('Please choose a new password');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      await apiCall('/profile', 'PUT', { password });
      setPassword('');
      setConfirmPassword('');
      setMessage('Security credentials updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update security password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="My Account Settings">
      <div className="max-w-4xl mx-auto space-y-6 animate-slide-up pb-10">
        
        {/* Status Alerts */}
        {message && (
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-sm flex items-center gap-2.5">
            <CheckCircle className="h-5 w-5" />
            <span>{message}</span>
          </div>
        )}
        
        {error && (
          <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 text-sm flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card 1: Account Details */}
          <div className={`p-6 rounded-2xl border ${
            theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800 glass-card-dark' : 'bg-white border-slate-200 glass-card-light'
          }`}>
            <div className="flex items-center gap-2 mb-6">
              <User className="h-5 w-5 text-brand-cyan" />
              <h3 className="font-bold text-base">Account Credentials</h3>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none ${
                      theme === 'dark' ? 'bg-[#0B132B] border-slate-800 text-white' : 'bg-slate-50 border-slate-250'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none ${
                      theme === 'dark' ? 'bg-[#0B132B] border-slate-800 text-white' : 'bg-slate-50 border-slate-250'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-bold text-sm shadow hover:shadow-lg transition-all active:scale-[0.99]"
              >
                Update Details
              </button>
            </form>
          </div>

          {/* Card 2: Security Hashing */}
          <div className={`p-6 rounded-2xl border ${
            theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800 glass-card-dark' : 'bg-white border-slate-200 glass-card-light'
          }`}>
            <div className="flex items-center gap-2 mb-6">
              <Lock className="h-5 w-5 text-brand-blue" />
              <h3 className="font-bold text-base">Change Password</h3>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none ${
                      theme === 'dark' ? 'bg-[#0B132B] border-slate-800 text-white' : 'bg-slate-50 border-slate-250'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none ${
                      theme === 'dark' ? 'bg-[#0B132B] border-slate-800 text-white' : 'bg-slate-50 border-slate-250'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-bold text-sm shadow hover:shadow-lg transition-all active:scale-[0.99]"
              >
                Update Password
              </button>
            </form>
          </div>

        </div>

      </div>
    </Layout>
  );
}

// SSR safe theme checking wrapper
function themeCtx() {
  const [theme, setTheme] = useState('dark');
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const active = document.body.classList.contains('dark') ? 'dark' : 'light';
      setTheme(active);
    }
  }, []);
  return { theme };
}
