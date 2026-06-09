import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Compass, Mail, Lock, User, AlertTriangle } from 'lucide-react';

export default function Register() {
  const { register, error, clearError, user, loading } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
    return () => clearError();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    // Validations
    if (!username.trim() || !email.trim() || !password.trim()) {
      setValidationError('Please fill in all fields');
      return;
    }
    if (username.length < 3) {
      setValidationError('Username must be at least 3 characters');
      return;
    }
    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setValidationError('Passwords do not match');
      return;
    }

    await register(username, email, password);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center relative overflow-hidden px-4 py-8 ${
      theme === 'dark' ? 'bg-[#0B132B] text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand-cyan/5 blur-[120px] pointer-events-none" />

      {/* Main card */}
      <div className="max-w-md w-full relative z-10">
        
        {/* Logo banner */}
        <div className="flex flex-col items-center mb-6 gap-2">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-cyan flex items-center justify-center shadow-lg shadow-brand-blue/20">
            <Compass className="h-6 w-6 text-white" />
          </div>
          <h1 className="font-extrabold text-2xl tracking-wider bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">
            CAPTION.AI
          </h1>
          <p className="text-sm text-slate-400">Deep Learning Vision Workspace</p>
        </div>

        {/* Card Form */}
        <div className={`p-8 rounded-3xl border transition-all duration-300 ${
          theme === 'dark'
            ? 'bg-[#1C2541]/50 border-slate-800/80 glass-card-dark'
            : 'bg-white border-slate-200/80 glass-card-light'
        }`}>
          <h2 className="text-xl font-bold mb-6 text-center">Create Developer Profile</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Validation or API Error Alerts */}
            {(error || validationError) && (
              <div className="p-3.5 rounded-xl border border-red-500/25 bg-red-500/10 text-red-500 text-sm flex items-start gap-2.5">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{error || validationError}</span>
              </div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Choose username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none text-sm transition-all duration-200 ${
                    theme === 'dark'
                      ? 'bg-[#0B132B]/80 border-slate-800 focus:border-brand-cyan text-white'
                      : 'bg-slate-50 border-slate-200 focus:border-brand-blue text-slate-800'
                  }`}
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none text-sm transition-all duration-200 ${
                    theme === 'dark'
                      ? 'bg-[#0B132B]/80 border-slate-800 focus:border-brand-cyan text-white'
                      : 'bg-slate-50 border-slate-200 focus:border-brand-blue text-slate-800'
                  }`}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none text-sm transition-all duration-200 ${
                    theme === 'dark'
                      ? 'bg-[#0B132B]/80 border-slate-800 focus:border-brand-cyan text-white'
                      : 'bg-slate-50 border-slate-200 focus:border-brand-blue text-slate-800'
                  }`}
                />
              </div>
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none text-sm transition-all duration-200 ${
                    theme === 'dark'
                      ? 'bg-[#0B132B]/80 border-slate-800 focus:border-brand-cyan text-white'
                      : 'bg-slate-50 border-slate-200 focus:border-brand-blue text-slate-800'
                  }`}
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-bold transition-all shadow-md hover:shadow-lg active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Create Profile'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-brand-cyan hover:underline">
              Sign In
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
