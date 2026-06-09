import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { apiCall, getImageUrl } from '../utils/api';
import {
  UploadCloud,
  File,
  X,
  Sparkles,
  Volume2,
  VolumeX,
  Languages,
  Download,
  Share2,
  RotateCcw,
  Copy,
  Eye,
  FileText,
  Search,
  Check,
  ChevronDown
} from 'lucide-react';

interface GenerationResult {
  id: number;
  caption_text: string;
  confidence_score: number;
  suggestions: string[];
  object_tags: string[];
  ocr_text: string;
  summary: string;
}

export default function CaptionWorkspace() {
  const { user, loading: authLoading } = useAuth();
  const { theme } = themeCtx();
  const router = useRouter();

  // File States
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Operation States
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [imageRecordId, setImageRecordId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Interactive Features States
  const [activeTab, setActiveTab] = useState<'analysis' | 'ocr'>('analysis');
  const [selectedLang, setSelectedLang] = useState('en');
  const [translatedText, setTranslatedText] = useState('');
  const [translationLoading, setTranslationLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) router.push('/login');
  }, [user, authLoading]);

  // File Drag-Drop Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setupFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setupFile(e.target.files[0]);
    }
  };

  const setupFile = (selectedFile: File) => {
    setError(null);
    setResult(null);
    setTranslatedText('');
    setSelectedLang('en');
    
    // Check format
    const allowed = ['jpg', 'jpeg', 'png', 'webp'];
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!ext || !allowed.includes(ext)) {
      setError('Invalid format. Allowed: JPG, PNG, WEBP');
      return;
    }
    
    // Check size (10MB limit)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10MB limit');
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setTranslatedText('');
    setSelectedLang('en');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Main Pipeline Trigger
  const runCaptionPipeline = async () => {
    if (!file) return;
    try {
      setLoading(true);
      setError(null);
      
      // Step 1: Upload File
      setLoadingMessage('Uploading image metadata...');
      const formData = new FormData();
      formData.append('file', file);
      
      const imgUpload = await apiCall('/upload-image', 'POST', formData, true);
      setImageRecordId(imgUpload.id);

      // Step 2: Generate Captions
      setLoadingMessage('Extracting features using ResNet50...');
      // Wait minor amount to simulate ML computing
      await new Promise(r => setTimeout(r, 700));
      setLoadingMessage('Running LSTM language generation decoders...');
      
      const captionResult = await apiCall(`/generate-caption/${imgUpload.id}`, 'POST');
      setResult(captionResult);
    } catch (err: any) {
      setError(err.message || 'AI pipeline failed to generate caption.');
    } finally {
      setLoading(false);
    }
  };

  const runRegeneration = async () => {
    if (!imageRecordId) return;
    try {
      setLoading(true);
      setError(null);
      setLoadingMessage('Re-initializing decoder weights...');
      await new Promise(r => setTimeout(r, 500));
      setLoadingMessage('Regenerating text captions...');
      const captionResult = await apiCall(`/generate-caption/regenerate/${imageRecordId}`, 'POST');
      setResult(captionResult);
      setTranslatedText('');
      setSelectedLang('en');
    } catch (err: any) {
      setError(err.message || 'AI pipeline failed to regenerate caption.');
    } finally {
      setLoading(false);
    }
  };

  // Text to Speech Narrator
  const speakCaption = () => {
    if (!result) return;
    const textToSpeak = translatedText || result.caption_text;
    
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Stop speaking when leaving page
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Multi-Language Translation
  const handleTranslate = async (langCode: string) => {
    setSelectedLang(langCode);
    if (langCode === 'en') {
      setTranslatedText('');
      return;
    }
    if (!result) return;

    try {
      setTranslationLoading(true);
      const data = await apiCall(`/history/${result.id}/translate`, 'POST', {
        target_language: langCode
      });
      setTranslatedText(data.translated_text);
    } catch (err) {
      console.error('Translation failed:', err);
    } finally {
      setTranslationLoading(false);
    }
  };

  // Copy Text helper
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Download PDF Report
  const handleDownloadPDF = async () => {
    if (!result) return;
    try {
      const blob = await apiCall(`/history/${result.id}/download-pdf`, 'GET');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `caption_report_${result.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error('Failed to download PDF:', err);
    }
  };

  // Interactive Swap: Click suggestion to make it the primary caption!
  const swapPrimaryCaption = (suggText: string) => {
    if (!result) return;
    // Set clicked suggestion as main, move old main to suggestions list
    const oldMain = result.caption_text;
    setResult({
      ...result,
      caption_text: suggText,
      suggestions: [oldMain, ...result.suggestions.filter(s => s !== suggText)]
    });
    setTranslatedText('');
    setSelectedLang('en');
  };

  return (
    <Layout title="AI Image Captioning Workspace">
      <div className="max-w-6xl mx-auto space-y-8 animate-slide-up pb-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* LEFT PANEL: Uploader Dropzone and Image preview */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold">Upload Source Image</h3>

            {/* Drag and drop zone */}
            {!preview ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full aspect-[4/3] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all duration-300 ${
                  dragActive
                    ? 'border-brand-cyan bg-brand-cyan/5 scale-[1.01]'
                    : theme === 'dark'
                      ? 'border-slate-800 bg-[#1C2541]/20 hover:border-slate-700 hover:bg-[#1C2541]/30'
                      : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                />
                <div className="p-4 rounded-full dark:bg-slate-800 bg-slate-100 text-brand-cyan mb-4 glow-cyan">
                  <UploadCloud className="h-8 w-8" />
                </div>
                <p className="font-semibold text-sm mb-1.5">Drag & Drop Image Here</p>
                <p className="text-xs text-slate-400 mb-3">or click to browse your folders</p>
                <p className="text-[10px] text-slate-500">Supports JPG, PNG, WEBP (Max 10MB)</p>
              </div>
            ) : (
              /* Image Preview Card */
              <div className={`p-4 rounded-3xl border relative transition-all ${
                theme === 'dark' ? 'bg-[#1C2541]/30 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                {/* Remove file button */}
                <button
                  onClick={removeFile}
                  className="absolute top-6 right-6 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white transition-colors z-10"
                >
                  <X className="h-5 w-5" />
                </button>
                
                <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black/10 border dark:border-slate-800 border-slate-200 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="preview" className="w-full h-full object-contain" />
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <File className="h-5 w-5 text-brand-blue" />
                    <span className="text-sm font-semibold truncate max-w-xs">{file?.name}</span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">
                    {file ? (file.size / (1024 * 1024)).toFixed(2) : 0} MB
                  </span>
                </div>
              </div>
            )}

            {/* Error alerts */}
            {error && (
              <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 text-sm">
                {error}
              </div>
            )}

            {/* Action triggering button */}
            {preview && !result && (
              <button
                onClick={runCaptionPipeline}
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-bold transition-all shadow-lg shadow-brand-blue/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{loadingMessage}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    <span>Generate AI Caption</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* RIGHT PANEL: AI Caption generation output cards */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold">Analysis Results</h3>

            {loading && (
              <div className="p-8 text-center border dark:border-slate-800 border-slate-200 rounded-3xl dark:bg-[#1C2541]/10 bg-white space-y-4">
                <div className="relative w-16 h-16 mx-auto">
                  <div className="absolute inset-0 border-4 border-brand-cyan/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-brand-cyan border-t-transparent rounded-full animate-spin" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-sm text-slate-300">Processing visual layers...</p>
                  <p className="text-xs text-slate-500">{loadingMessage}</p>
                </div>
              </div>
            )}

            {!loading && !result && (
              <div className="p-12 text-center border border-dashed dark:border-slate-800 border-slate-200 rounded-3xl dark:bg-[#1C2541]/10 bg-white">
                <Sparkles className="h-10 w-10 text-slate-500 mx-auto mb-3" />
                <p className="text-sm text-slate-400">Generate a caption to display model statistics, translation tools, and OCR details.</p>
              </div>
            )}

            {/* Results block */}
            {!loading && result && (
              <div className="space-y-6">
                {/* 1. Main Output Card */}
                <div className={`p-6 rounded-3xl border shadow-lg ${
                  theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800 glass-card-dark' : 'bg-white border-slate-200 glass-card-light'
                }`}>
                  <div className="flex justify-between items-center mb-4">
                    <span className="px-3 py-1 text-[10px] font-bold uppercase rounded bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20">
                      Primary Description
                    </span>
                    <div className="flex items-center gap-1 text-slate-400 text-xs font-semibold">
                      <span>Confidence:</span>
                      <span className="text-brand-cyan">{Math.round(result.confidence_score * 100)}%</span>
                    </div>
                  </div>

                  {/* Main Caption Box */}
                  <div className="space-y-3">
                    <p className="text-lg font-bold leading-relaxed">
                      "{result.caption_text}"
                    </p>
                    
                    {/* Render translation if active */}
                    {selectedLang !== 'en' && (
                      <div className="p-3 rounded-xl border border-brand-blue/10 bg-brand-blue/5 border-dashed">
                        {translationLoading ? (
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <div className="h-4.5 w-4.5 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin" />
                            Translating text...
                          </div>
                        ) : (
                          <p className="text-sm font-semibold text-brand-cyan italic">
                            "{translatedText}"
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Action Toolbar */}
                  <div className="flex items-center justify-between border-t dark:border-slate-800 border-slate-100 mt-6 pt-4">
                    {/* Speech / Narration */}
                    <button
                      onClick={speakCaption}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        isSpeaking
                          ? 'bg-red-500 text-white'
                          : 'dark:bg-slate-800 bg-slate-100 hover:bg-brand-cyan hover:text-brand-dark'
                      }`}
                    >
                      {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      <span>{isSpeaking ? 'Mute' : 'Narrate'}</span>
                    </button>

                    {/* Copy and download buttons */}
                    <div className="flex items-center gap-2">
                      {/* Copy */}
                      <button
                        onClick={() => copyToClipboard(translatedText || result.caption_text)}
                        className="p-2 rounded-xl border dark:border-slate-800 border-slate-200 dark:hover:bg-slate-800 hover:bg-slate-150 transition-colors relative"
                        title="Copy text"
                      >
                        {copiedText ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                      
                      {/* Download PDF report */}
                      <button
                        onClick={handleDownloadPDF}
                        className="p-2 rounded-xl border dark:border-slate-800 border-slate-200 dark:hover:bg-slate-800 hover:bg-slate-150 transition-colors"
                        title="Export Report PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>

                      {/* Force regenerate */}
                      <button
                        onClick={runRegeneration}
                        className="p-2 rounded-xl border dark:border-slate-800 border-slate-200 dark:hover:bg-slate-800 hover:bg-slate-150 transition-colors text-amber-500"
                        title="Regenerate caption"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive Translation Dropdown */}
                <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${
                  theme === 'dark' ? 'bg-[#1C2541]/40 border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase">
                    <Languages className="h-4.5 w-4.5 text-brand-cyan" />
                    <span>Translation Engine</span>
                  </div>
                  <div className="relative w-full sm:w-auto">
                    <select
                      value={selectedLang}
                      onChange={(e) => handleTranslate(e.target.value)}
                      className={`w-full sm:w-40 px-3 py-2 rounded-xl border text-xs outline-none cursor-pointer transition-all ${
                        theme === 'dark'
                          ? 'bg-[#0B132B] border-slate-800 focus:border-brand-cyan'
                          : 'bg-slate-50 border-slate-200 focus:border-brand-blue'
                      }`}
                    >
                      <option value="en">English (Original)</option>
                      <option value="es">Spanish (Español)</option>
                      <option value="fr">French (Français)</option>
                      <option value="de">German (Deutsch)</option>
                      <option value="zh">Chinese (中文)</option>
                    </select>
                  </div>
                </div>

                {/* 3. Alternative Suggestions */}
                {result.suggestions && result.suggestions.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                      Alternative Suggestions (click to swap)
                    </span>
                    <div className="space-y-2">
                      {result.suggestions.map((sugg, idx) => (
                        <div
                          key={idx}
                          onClick={() => swapPrimaryCaption(sugg)}
                          className={`p-3.5 rounded-xl border text-xs font-medium cursor-pointer transition-all duration-150 hover:border-brand-cyan/40 hover:scale-[1.005] ${
                            theme === 'dark'
                              ? 'bg-[#1C2541]/20 border-slate-800 hover:bg-[#1C2541]/35'
                              : 'bg-white border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          "{sugg}"
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Tabbed details panel */}
                <div className="space-y-3">
                  {/* Tab heads */}
                  <div className="flex border-b dark:border-slate-800 border-slate-200 gap-6 text-sm font-semibold">
                    <button
                      onClick={() => setActiveTab('analysis')}
                      className={`pb-2.5 border-b-2 transition-all ${
                        activeTab === 'analysis'
                          ? 'border-brand-cyan text-brand-cyan'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Image Analysis Details
                    </button>
                    <button
                      onClick={() => setActiveTab('ocr')}
                      className={`pb-2.5 border-b-2 transition-all ${
                        activeTab === 'ocr'
                          ? 'border-brand-cyan text-brand-cyan'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      OCR Extracted Text
                    </button>
                  </div>

                  {/* Tab Body */}
                  {activeTab === 'analysis' ? (
                    <div className="space-y-4 pt-2">
                      {/* Detected tags */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Detected Object Tags</label>
                        <div className="flex gap-2 flex-wrap">
                          {result.object_tags && result.object_tags.length > 0 ? (
                            result.object_tags.map((tag, idx) => (
                              <span key={idx} className="px-2.5 py-1 rounded bg-brand-cyan/15 text-brand-cyan text-xs font-bold border border-brand-cyan/25 uppercase">
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-500 text-xs italic">No object segments detected.</span>
                          )}
                        </div>
                      </div>

                      {/* Summary text */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">AI-Generated Context Summary</label>
                        <p className="text-xs leading-relaxed dark:text-slate-400 text-slate-600">
                          {result.summary}
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* OCR extracted text tab */
                    <div className="pt-2">
                      {result.ocr_text ? (
                        <div className="space-y-3">
                          <pre className="p-4 rounded-xl dark:bg-[#0B132B] bg-slate-50 border dark:border-slate-800 border-slate-200/80 text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                            {result.ocr_text}
                          </pre>
                          <button
                            onClick={() => copyToClipboard(result.ocr_text)}
                            className="flex items-center gap-1.5 text-xs text-brand-cyan hover:underline font-bold"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy OCR Text</span>
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-6 border dark:border-slate-800 border-slate-200 rounded-xl bg-slate-100/10">
                          <Search className="h-7 w-7 text-slate-500 mx-auto mb-2" />
                          <p className="text-xs text-slate-500">No print text was detected inside the image.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

        </div>

      </div>
    </Layout>
  );
}

// Small client-side dark theme detection helper to bypass nextssr compilation issues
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
