import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { apiCall } from '../utils/api';
import {
  Users,
  HardDrive,
  Activity,
  Cpu,
  Layers,
  Unlock,
  Lock,
  BarChart2,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface AdminUserItem {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminControlPanel() {
  const { user, loading: authLoading } = useAuth();
  const { theme } = themeCtx();
  const router = useRouter();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalImages: 0,
    totalCaptions: 0,
    systemLoad: 'CPU: 12%, Memory: 60%',
    gpuAvailable: false,
    modelName: 'BLIP',
  });
  
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    const fetchAdminData = async () => {
      try {
        setLoading(true);
        // Fetch Admin stats
        const data = await apiCall('/admin/stats', 'GET');
        setStats({
          totalUsers: data.total_users,
          totalImages: data.total_images,
          totalCaptions: data.total_captions,
          systemLoad: data.system_load,
          gpuAvailable: data.gpu_available,
          modelName: data.model_name.toUpperCase(),
        });

        // Fetch User lists
        const uList = await apiCall('/admin/users', 'GET');
        setUsersList(uList || []);

        // Fetch analytical chart stats
        const charts = await apiCall('/admin/analytics', 'GET');
        setChartData(charts.daily_caption_activity || []);
      } catch (err) {
        console.error('Failed to load admin console details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [user, authLoading]);

  // Toggle profile active lock
  const handleToggleLock = async (uId: number, currentStatus: boolean) => {
    try {
      const nextStatus = !currentStatus;
      const updated = await apiCall(`/admin/users/${uId}/status?is_active=${nextStatus}`, 'PUT');
      setUsersList(prev => prev.map(u => (u.id === uId ? { ...u, is_active: updated.is_active } : u)));
    } catch (err) {
      alert('Failed to modify user profile status');
    }
  };

  if (authLoading || loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-[#0B132B]' : 'bg-slate-50'}`}>
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-brand-cyan border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Bootstrapping Admin Console...</p>
        </div>
      </div>
    );
  }

  const resourceStats = [
    { title: 'Total Registered Users', value: stats.totalUsers, icon: Users, color: 'text-brand-blue' },
    { title: 'Dataset Images size', value: stats.totalImages, icon: HardDrive, color: 'text-brand-cyan' },
    { title: 'GPU acceleration', value: stats.gpuAvailable ? 'CUDA (Active)' : 'Unavailable', icon: Cpu, color: 'text-purple-400' },
    { title: 'Neural Model loaded', value: stats.modelName, icon: Layers, color: 'text-emerald-400' },
  ];

  return (
    <Layout title="Admin Control Center">
      <div className="space-y-8 animate-slide-up pb-10">
        
        {/* System load stats card */}
        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${
          theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="p-2 rounded-lg bg-slate-800/50 text-amber-500">
            <Activity className="h-5 w-5" />
          </div>
          <div className="text-xs font-semibold">
            <span className="text-slate-400">System resources usage: </span>
            <span className="text-brand-cyan font-bold">{stats.systemLoad}</span>
          </div>
        </div>

        {/* 1. Widgets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {resourceStats.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className={`p-6 rounded-2xl border transition-all ${
                  theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800 glass-card-dark' : 'bg-white border-slate-200 glass-card-light'
                }`}
              >
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{card.title}</span>
                  <Icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <div className="text-xl font-bold">{card.value}</div>
              </div>
            );
          })}
        </div>

        {/* 2. Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div
            className={`p-6 rounded-2xl border lg:col-span-2 ${
              theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800 glass-card-dark' : 'bg-white border-slate-200 glass-card-light'
            }`}
          >
            <div className="flex items-center gap-2 mb-6">
              <BarChart2 className="h-5 w-5 text-brand-cyan" />
              <h3 className="font-bold text-base">Usage Logs Analytics</h3>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1E293B' : '#E2E8F0'} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF',
                      borderColor: theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '11px'
                    }}
                  />
                  <Bar dataKey="count" fill="#06B6D4" radius={[4, 4, 0, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className={`p-6 rounded-2xl border flex flex-col justify-center items-center text-center ${
              theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800 glass-card-dark' : 'bg-white border-slate-200 glass-card-light'
            }`}
          >
            <FileSpreadsheet className="h-12 w-12 text-slate-500 mb-3" />
            <h4 className="font-bold text-sm mb-1">Weekly Database Backups</h4>
            <p className="text-xs text-slate-400 mb-4">Export all database schema rows, user credentials, captions history, and OCR data to structured JSON.</p>
            <button className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-bold shadow transition-all hover:scale-105 active:scale-95">
              Generate JSON Dump
            </button>
          </div>
        </div>

        {/* 3. User lists control moderation table */}
        <div
          className={`p-6 rounded-2xl border ${
            theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800 glass-card-dark' : 'bg-white border-slate-200 glass-card-light'
          }`}
        >
          <div className="flex items-center gap-2 mb-6">
            <Users className="h-5 w-5 text-emerald-400" />
            <h3 className="font-bold text-base">User Profiles & Moderation</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b dark:border-slate-800 border-slate-200 text-xs text-slate-400 font-bold uppercase tracking-wider">
                  <th className="pb-3">User ID</th>
                  <th className="pb-3 pl-4">Username</th>
                  <th className="pb-3 hidden sm:table-cell">Email Address</th>
                  <th className="pb-3 hidden md:table-cell">Access Role</th>
                  <th className="pb-3">Access Status</th>
                  <th className="pb-3 text-right">Moderator Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800 divide-slate-100 text-sm">
                {usersList.map((usr) => (
                  <tr key={usr.id} className="hover:bg-slate-100/10 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="py-4">#{usr.id}</td>
                    <td className="py-4 pl-4 font-semibold">{usr.username}</td>
                    <td className="py-4 hidden sm:table-cell text-slate-400">{usr.email}</td>
                    <td className="py-4 hidden md:table-cell capitalize">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        usr.role === 'admin'
                          ? 'bg-red-500/10 border-red-500/25 text-red-500'
                          : 'bg-brand-blue/10 border-brand-blue/25 text-brand-blue'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="py-4 font-medium">
                      {usr.is_active ? (
                        <span className="text-emerald-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Active</span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400" /> Locked</span>
                      )}
                    </td>
                    <td className="py-4 text-right">
                      {usr.id === user?.id ? (
                        <span className="text-xs text-slate-500 font-medium italic">Active Session</span>
                      ) : (
                        <button
                          onClick={() => handleToggleLock(usr.id, usr.is_active)}
                          className={`inline-flex items-center gap-1 text-xs font-bold border px-3 py-1.5 rounded-lg transition-all ${
                            usr.is_active
                              ? 'bg-red-500/15 border-red-500/20 text-red-400 hover:bg-red-500/25'
                              : 'bg-emerald-500/15 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/25'
                          }`}
                        >
                          {usr.is_active ? (
                            <><Lock className="h-3.5 w-3.5" /> Suspend</>
                          ) : (
                            <><Unlock className="h-3.5 w-3.5" /> Reactivate</>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
