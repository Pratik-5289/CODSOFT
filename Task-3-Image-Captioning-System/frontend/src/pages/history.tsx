import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { apiCall, getImageUrl } from '../utils/api';
import {
  Search,
  Download,
  Trash2,
  ChevronDown,
  ChevronUp,
  Volume2,
  Languages,
  Copy,
  Check,
  ImageIcon,
  Calendar,
  AlertTriangle
} from 'lucide-react';

interface HistoryItem {
  id: number;
  caption: {
    id: number;
    caption_text: string;
    confidence_score: number;
    suggestions: string[];
    object_tags: string[];
    ocr_text: string;
    summary: string;
    created_at: string;
  };
  image: {
    id: number;
    filename: string;
    file_path: string;
    upload_time: string;
  };
}

export default function HistoryLogs() {
  const { user, loading: authLoading } = useAuth();
  const { theme } = themeCtx();
  const router = useRouter();

  // Search & Pagination States
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);

  // Detail Drawer toggle states
  const [expandedId, setExpandedId] = useState<number | null>(null);
  
  // Interactive elements states
  const [transDict, setTransDict] = useState<Record<number, { lang: string; text: string; loading: boolean }>>({});
  const [copiedText, setCopiedText] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    fetchHistory(true);
  }, [user, authLoading, page]);

  const fetchHistory = async (reset = false) => {
    try {
      setLoading(true);
      const url = `/history?page=${page}&limit=10${search ? `&search=${search}` : ''}`;
      const data = await apiCall(url, 'GET');
      
      if (reset) {
        setHistory(data || []);
      } else {
        setHistory(prev => [...prev, ...(data || [])]);
      }
      
      if (!data || data.length < 10) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    } catch (err) {
      console.error('Failed to load history logs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Trigger search on submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchHistory(true);
  };

  // Delete caption item
  const handleDeleteItem = async (captionId: number) => {
    if (!confirm('Are you sure you want to delete this caption and image permanently?')) return;
    try {
      await apiCall(`/history/${captionId}`, 'DELETE');
      setHistory(prev => prev.filter(item => item.caption.id !== captionId));
      if (expandedId === captionId) setExpandedId(null);
    } catch (err) {
      alert('Failed to delete history item');
    }
  };

  // Expand row detail toggler
  const toggleExpand = (id: number) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  // Translate specific row text
  const translateRow = async (captionId: number, langCode: string) => {
    if (langCode === 'en') {
      setTransDict(prev => ({ ...prev, [captionId]: { lang: 'en', text: '', loading: false } }));
      return;
    }

    try {
      setTransDict(prev => ({ ...prev, [captionId]: { lang: langCode, text: '', loading: true } }));
      const response = await apiCall(`/history/${captionId}/translate`, 'POST', {
        target_language: langCode
      });
      setTransDict(prev => ({
        ...prev,
        [captionId]: { lang: langCode, text: response.translated_text, loading: false }
      }));
    } catch (err) {
      console.error('Translation error:', err);
      setTransDict(prev => ({ ...prev, [captionId]: { lang: 'en', text: '', loading: false } }));
    }
  };

  // TTS Narrator
  const speakRow = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  // Copy Clipboard
  const copyToClipboard = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedText(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  // Download PDF Report
  const handleDownloadPDF = async (captionId: number) => {
    try {
      const blob = await apiCall(`/history/${captionId}/download-pdf`, 'GET');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `caption_report_${captionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error('Failed to download PDF:', err);
    }
  };

  return (
    <Layout title="Caption Logs & History">
      <div className="space-y-6 animate-slide-up pb-10">
        
        {/* Search header bar */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative w-full flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by description, tags, summary or OCR text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none text-sm transition-all ${
                theme === 'dark'
                  ? 'bg-[#1C2541]/40 border-slate-800 focus:border-brand-cyan text-white'
                  : 'bg-white border-slate-200 focus:border-brand-blue text-slate-800'
              }`}
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-bold text-sm hover:shadow-lg transition-all active:scale-[0.98]"
          >
            Search Logs
          </button>
        </form>

        {/* History Grid/Table */}
        {loading && page === 1 ? (
          <div className="flex flex-col items-center py-20 gap-3">
            <div className="h-10 w-10 border-4 border-brand-cyan border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading analysis logs...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-16 border border-dashed dark:border-slate-800 border-slate-200 rounded-3xl dark:bg-[#1C2541]/10 bg-white">
            <ImageIcon className="h-12 w-12 text-slate-500 mx-auto mb-3" />
            <p className="font-bold text-sm text-slate-400 mb-1">No logs found</p>
            <p className="text-xs text-slate-500">Try adjusting your search filters or upload a new image workspace.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => {
              const cap = item.caption;
              const isExpanded = expandedId === cap.id;
              const trans = transDict[cap.id] || { lang: 'en', text: '', loading: false };
              
              return (
                <div
                  key={cap.id}
                  id={`caption-${cap.id}`}
                  className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                    isExpanded
                      ? theme === 'dark'
                        ? 'border-brand-cyan/40 bg-[#1C2541]/40 shadow-lg glow-cyan'
                        : 'border-brand-blue/30 bg-white shadow-lg'
                      : theme === 'dark'
                        ? 'border-slate-800/80 bg-[#1C2541]/20 hover:border-slate-700'
                        : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  {/* Summary row */}
                  <div
                    onClick={() => toggleExpand(cap.id)}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-5 gap-4 cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-4 w-full sm:w-auto flex-1 min-w-0">
                      {/* Image Thumbnail */}
                      <div className="w-16 h-16 rounded-xl bg-slate-800 shrink-0 overflow-hidden border dark:border-slate-800 border-slate-200 relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getImageUrl(item.image.filename)}
                          alt="thumbnail"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as any).src = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=150';
                          }}
                        />
                      </div>
                      
                      {/* Caption text summary */}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm leading-relaxed truncate pr-4 text-slate-800 dark:text-slate-100">
                          "{cap.caption_text}"
                        </p>
                        <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-400">
                          <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(cap.created_at).toLocaleDateString()}</span>
                          <span className="font-semibold">Confidence: <span className="text-brand-cyan">{Math.round(cap.confidence_score * 100)}%</span></span>
                        </div>
                      </div>
                    </div>

                    {/* Expand indicator and controls */}
                    <div className="flex items-center justify-between w-full sm:w-auto border-t sm:border-0 pt-2 sm:pt-0 dark:border-slate-800 border-slate-100 gap-3 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteItem(cap.id);
                        }}
                        className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete log"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadPDF(cap.id);
                        }}
                        className="p-2 rounded-xl text-slate-400 hover:bg-slate-800/20 transition-colors"
                        title="Download PDF"
                      >
                        <Download className="h-4.5 w-4.5" />
                      </button>
                      <div className="p-2 rounded-xl border dark:border-slate-800 border-slate-200">
                        {isExpanded ? <ChevronUp className="h-4.5 w-4.5" /> : <ChevronDown className="h-4.5 w-4.5" />}
                      </div>
                    </div>
                  </div>

                  {/* Expandable detailed drawer */}
                  {isExpanded && (
                    <div className="px-5 pb-6 pt-2 border-t dark:border-slate-800 border-slate-100 space-y-6 text-sm">
                      
                      {/* Descriptions & Translation */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        {/* Detail text */}
                        <div className="space-y-4">
                          <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Descriptive Caption</span>
                            <p className="font-bold text-base leading-relaxed mt-1">"{cap.caption_text}"</p>
                          </div>

                          {/* Translation layout */}
                          {trans.lang !== 'en' && (
                            <div className="p-3.5 rounded-xl border dark:bg-[#0B132B]/50 bg-slate-50 border-dashed border-brand-blue/20">
                              {trans.loading ? (
                                <div className="h-5 w-5 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <p className="font-semibold text-sm italic text-brand-cyan">"{trans.text}"</p>
                              )}
                            </div>
                          )}

                          <div className="flex gap-2">
                            <button
                              onClick={() => speakRow(trans.text || cap.caption_text)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold dark:bg-slate-800 bg-slate-100 hover:bg-brand-cyan hover:text-brand-dark transition-colors"
                            >
                              <Volume2 className="h-4 w-4" /> Speak
                            </button>
                            <button
                              onClick={() => copyToClipboard(`cap-${cap.id}`, trans.text || cap.caption_text)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold dark:bg-slate-800 bg-slate-100 hover:bg-brand-cyan hover:text-brand-dark transition-colors"
                            >
                              {copiedText[`cap-${cap.id}`] ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                              <span>{copiedText[`cap-${cap.id}`] ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Translation selects */}
                        <div className={`p-4 rounded-xl border flex justify-between items-center ${
                          theme === 'dark' ? 'bg-[#0B132B]/40 border-slate-800' : 'bg-slate-50 border-slate-200'
                        }`}>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                            <Languages className="h-4.5 w-4.5 text-brand-cyan" />
                            <span>Translate Log</span>
                          </div>
                          <select
                            value={trans.lang}
                            onChange={(e) => translateRow(cap.id, e.target.value)}
                            className={`px-3 py-2 rounded-lg border text-xs outline-none cursor-pointer ${
                              theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'
                            }`}
                          >
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                            <option value="zh">Chinese</option>
                          </select>
                        </div>
                      </div>

                      {/* Object tags */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Scene Objects Detected</span>
                        <div className="flex gap-2 flex-wrap">
                          {cap.object_tags && cap.object_tags.length > 0 ? (
                            cap.object_tags.map((tag, index) => (
                              <span key={index} className="px-2.5 py-1 rounded bg-brand-cyan/15 text-brand-cyan text-xs font-bold border border-brand-cyan/25 uppercase">
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-500 text-xs italic">No object tags recorded.</span>
                          )}
                        </div>
                      </div>

                      {/* OCR Text */}
                      {cap.ocr_text && (
                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Extracted OCR Print Text</span>
                          <pre className="p-3.5 rounded-xl dark:bg-[#0B132B] bg-slate-50 border dark:border-slate-800 border-slate-200/80 text-xs font-mono whitespace-pre-wrap leading-relaxed">
                            {cap.ocr_text}
                          </pre>
                        </div>
                      )}

                      {/* AI Generated summary */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">AI Summary Narrative</span>
                        <p className="text-xs leading-relaxed dark:text-slate-400 text-slate-600">{cap.summary}</p>
                      </div>

                    </div>
                  )}
                </div>
              );
            })}

            {/* Pagination Load More trigger */}
            {hasMore && (
              <div className="text-center pt-4">
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl border dark:border-slate-800 border-slate-300 dark:hover:bg-slate-800 hover:bg-slate-100 text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {loading ? 'Loading Logs...' : 'Load More Logs'}
                </button>
              </div>
            )}

          </div>
        )}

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
