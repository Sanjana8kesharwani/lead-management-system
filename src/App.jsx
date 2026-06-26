import React, { useState } from 'react';
import LeadForm from './components/LeadForm';
import Dashboard from './components/Dashboard';
import { isFirebaseConfigured } from './firebase';
import { LayoutDashboard, PenTool, Database, DatabaseZap } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'dashboard'

  return (
    <div className="gradient-bg min-h-screen text-slate-100 flex flex-col">
      {/* Navigation Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo / Brand */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-xl text-white">
              <Database size={20} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight">LeadFlow</span>
              <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider leading-none">Management</span>
            </div>
          </div>

          {/* Navigation Controls */}
          <nav className="flex items-center bg-slate-900/60 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setActiveTab('form')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'form'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PenTool size={16} />
              <span className="hidden sm:inline">Lead Form</span>
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          </nav>

          {/* Firebase Connection Status Indicator */}
          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-xs text-slate-400">
              Database:
            </span>
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isFirebaseConfigured
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}
              title={
                isFirebaseConfigured
                  ? 'Connected to Firebase Firestore'
                  : 'Firebase credentials missing. Using localStorage mock.'
              }
            >
              {isFirebaseConfigured ? (
                <>
                  <DatabaseZap size={12} className="text-emerald-400" />
                  <span>Firestore</span>
                </>
              ) : (
                <>
                  <DatabaseZap size={12} className="text-amber-400" />
                  <span>Local Mock</span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col justify-center">
        {activeTab === 'form' ? (
          <div className="animate-fade-in">
            <LeadForm onLeadSubmitted={() => setActiveTab('dashboard')} />
          </div>
        ) : (
          <div className="animate-fade-in">
            <Dashboard />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/40 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} LeadFlow. Full-Stack Lead Management & Email Tracking System.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
