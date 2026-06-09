import React from 'react';
import Link from 'next/link';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Search,
  Eye,
  Globe,
  FileText,
  Volume2,
  ArrowRight,
  Sun,
  Moon,
  Github
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100 }
    }
  };

  const features = [
    {
      title: 'AI Description',
      desc: 'Generate rich contextual descriptions using pre-trained BLIP or ViT-GPT2 transformers.',
      icon: Sparkles,
      color: 'text-cyan-400'
    },
    {
      title: 'Object Detection',
      desc: 'Extract and tag prominent objects in the scene using pre-trained Faster R-CNN CNN layers.',
      icon: Eye,
      color: 'text-blue-400'
    },
    {
      title: 'OCR Text Readout',
      desc: 'Scan, process, and extract text written inside images using EasyOCR pipelines.',
      icon: Search,
      color: 'text-emerald-400'
    },
    {
      title: 'Instant Translation',
      desc: 'Translate generated captions into over 10 global languages including Spanish, French, and Chinese.',
      icon: Globe,
      color: 'text-purple-400'
    },
    {
      title: 'PDF Export & Share',
      desc: 'Compile your analysis logs into a professional PDF summary report with clickable shares.',
      icon: FileText,
      color: 'text-red-400'
    },
    {
      title: 'Voice Narrative (TTS)',
      desc: 'Listen to the generated captions directly using integrated Text-to-Speech narration.',
      icon: Volume2,
      color: 'text-amber-400'
    }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 relative overflow-hidden ${
      theme === 'dark' ? 'bg-[#0B132B] text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-brand-cyan/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-blue/10 blur-[120px] pointer-events-none" />

      {/* 1. Navbar */}
      <header className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan flex items-center justify-center shadow-md shadow-brand-blue/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-wider bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">
            CAPTION.AI
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border dark:border-slate-800 border-slate-200 dark:hover:bg-slate-800 hover:bg-slate-150 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-brand-navy" />}
          </button>
          
          {user ? (
            <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan hover:shadow-lg hover:shadow-brand-blue/20 text-white font-medium transition-all">
              Go to Workspace
            </Link>
          ) : (
            <>
              <Link href="/login" className="font-medium hover:text-brand-cyan transition-colors hidden sm:block">
                Sign In
              </Link>
              <Link href="/register" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan hover:shadow-lg hover:shadow-brand-blue/20 text-white font-medium transition-all">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6 max-w-4xl mx-auto"
        >
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border dark:border-brand-cyan/20 border-brand-cyan/30 text-brand-cyan dark:bg-brand-cyan/5 bg-brand-cyan/10">
            Deep Learning Vision Platform
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.15] py-2">
            Transform Images into{' '}
            <span className="bg-gradient-to-r from-brand-blue via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Intelligent Narratives
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto dark:text-slate-400 text-slate-600">
            Analyze, describe, index, and translate visual content instantly with our advanced pretrained neural network pipeline.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href={user ? "/dashboard" : "/register"}>
              <span className="flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-bold shadow-lg shadow-brand-blue/20 hover:scale-105 transition-all cursor-pointer">
                Enter AI Lab <ArrowRight className="h-5 w-5" />
              </span>
            </Link>
            <Link href="/login">
              <span className="px-8 py-4 rounded-xl border dark:border-slate-800 border-slate-300 dark:hover:bg-slate-850 hover:bg-slate-100 font-bold transition-all cursor-pointer">
                View Live Demo
              </span>
            </Link>
          </div>
        </motion.div>

        {/* Floating App Mockup graphic */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="mt-16 max-w-5xl mx-auto rounded-2xl border dark:border-slate-800 border-slate-200 p-2 dark:bg-slate-900/40 bg-slate-100 shadow-2xl relative"
        >
          <div className="rounded-xl overflow-hidden aspect-[16/9] bg-[#0E1726] border dark:border-slate-800 border-slate-200 flex flex-col items-center justify-center p-8 relative">
            <div className="absolute top-4 left-4 flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            
            {/* Simulation Graphic */}
            <div className="max-w-md w-full bg-[#1C2541]/90 rounded-2xl border border-brand-cyan/20 p-6 space-y-4 glow-cyan">
              <div className="w-full aspect-[4/3] rounded-lg bg-slate-800/40 border border-slate-700/50 flex flex-col items-center justify-center text-slate-500 relative overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center filter opacity-60" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600')" }} />
                <div className="relative z-10 text-white font-semibold bg-brand-dark/80 px-3 py-1 rounded-md text-xs">Sample Input</div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-brand-cyan font-bold">
                  <span>CAPTION GENERATOR</span>
                  <span>CONFIDENCE 98%</span>
                </div>
                <p className="text-white text-sm text-left font-medium leading-relaxed">
                  "A happy golden retriever puppy catching a red ball in the green park grass."
                </p>
                <div className="flex gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-brand-blue/25 text-brand-blue font-bold border border-brand-blue/30">dog</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-brand-cyan/25 text-brand-cyan font-bold border border-brand-cyan/30">ball</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/25 text-emerald-400 font-bold border border-emerald-500/30">park</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 relative z-10 border-t dark:border-slate-900 border-slate-200">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Packed with Enterprise-Grade Features
          </h2>
          <p className="text-slate-400 text-base dark:text-slate-400 text-slate-600">
            A comprehensive pipeline engineered for scanning, analysis, tagging, translations, and report compiling.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                className={`p-6 rounded-2xl border transition-all duration-300 hover:scale-[1.02] ${
                  theme === 'dark'
                    ? 'bg-[#1C2541]/40 border-slate-800/60 hover:bg-[#1C2541]/70'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className={`p-3 rounded-xl inline-block bg-slate-800/10 dark:bg-slate-800/50 mb-4 ${feat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed dark:text-slate-400 text-slate-600">{feat.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* 4. Model Architecture Explain Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 relative z-10 border-t dark:border-slate-900 border-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-brand-cyan text-xs font-bold uppercase tracking-wider">AI Architecture</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Encoder-Decoder Neural Network Architecture
            </h2>
            <p className="dark:text-slate-400 text-slate-600 leading-relaxed">
              Our custom pipeline uses a **ResNet50 pre-trained Convolutional Neural Network (CNN)** for feature extraction, mapping pixels to high-dimensional tensors. 
              These features are project-mapped and fed into a **Long Short-Term Memory (LSTM) Recurrent Neural Network (RNN)** which decodes them into tokens sequentially, generating grammatically sound descriptions.
            </p>
            <p className="dark:text-slate-400 text-slate-600 leading-relaxed">
              For zero-shot capabilities, the platform integrates **BLIP** and **ViT-GPT2 Transformer** pipelines from Hugging Face, enabling state-of-the-art vision-language alignment out-of-the-box.
            </p>
          </div>
          
          <div className={`p-8 rounded-2xl border dark:bg-[#1C2541]/30 dark:border-slate-800 border-slate-200 bg-white flex flex-col gap-4 relative overflow-hidden`}>
            {/* Graphic model pipeline */}
            <div className="flex flex-col gap-6 text-xs font-semibold">
              <div className="flex items-center gap-3 bg-[#0B132B] text-slate-200 p-3.5 rounded-xl border border-slate-800">
                <span className="px-2.5 py-1 rounded bg-brand-cyan text-brand-dark font-bold">INPUT</span>
                <span className="truncate">Uploaded Image Tensor &bull; shape (3, 224, 224)</span>
              </div>
              
              <div className="flex justify-center text-brand-cyan my-[-4px] animate-bounce">&darr;</div>
              
              <div className="flex items-center gap-3 bg-[#0B132B] text-slate-200 p-3.5 rounded-xl border border-slate-800">
                <span className="px-2.5 py-1 rounded bg-brand-blue text-white font-bold">CNN</span>
                <span className="truncate">ResNet50 Feature Extractor &bull; projects to 2048-dim</span>
              </div>

              <div className="flex justify-center text-brand-cyan my-[-4px] animate-bounce">&darr;</div>

              <div className="flex items-center gap-3 bg-[#0B132B] text-slate-200 p-3.5 rounded-xl border border-slate-800">
                <span className="px-2.5 py-1 rounded bg-brand-cyan text-brand-dark font-bold">EMB</span>
                <span className="truncate">Embedding projection layer &bull; size 256</span>
              </div>

              <div className="flex justify-center text-brand-cyan my-[-4px] animate-bounce">&darr;</div>

              <div className="flex items-center gap-3 bg-[#0B132B] text-slate-200 p-3.5 rounded-xl border border-slate-800">
                <span className="px-2.5 py-1 rounded bg-emerald-500 text-white font-bold">LSTM</span>
                <span className="truncate">Decoder cell outputs probability distribution over vocab</span>
              </div>

              <div className="flex justify-center text-brand-cyan my-[-4px] animate-bounce">&darr;</div>

              <div className="flex items-center gap-3 bg-brand-cyan text-brand-dark p-3.5 rounded-xl">
                <span className="px-2.5 py-1 rounded bg-[#0B132B] text-brand-cyan font-bold">OUTPUT</span>
                <span className="truncate">"A dog running in the park grass"</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t dark:border-slate-900 border-slate-200 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand-cyan" />
          <span className="font-bold text-sm tracking-wider text-slate-400">
            CAPTION.AI &bull; © 2026
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm text-slate-400">
          <Link href="/login" className="hover:text-brand-cyan">Workspace</Link>
          <a href="#" className="hover:text-brand-cyan flex items-center gap-1"><Github className="h-4 w-4" /> Codebase</a>
        </div>
      </footer>

    </div>
  );
}
