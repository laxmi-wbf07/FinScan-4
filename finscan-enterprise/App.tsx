
import React, { useState, useEffect, useCallback } from 'react';
import { BankRecord, ExtractionResult, ViewMode } from './types.ts';
import Scanner from './components/Scanner.tsx';
import Dashboard from './components/Dashboard.tsx';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.SCANNER);
  const [records, setRecords] = useState<BankRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('finscan_enterprise_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecords(parsed);
        }
      }
    } catch (e) {
      console.error("Database initialization failed.", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('finscan_enterprise_v1', JSON.stringify(records));
    }
  }, [records, isLoaded]);

  const handleScanComplete = useCallback((data: ExtractionResult, image: string) => {
    let status: 'valid' | 'flagged' | 'duplicate' = 'valid';
    let flagReason = '';

    const normalizedId = (data.journalId || '').trim().toUpperCase();
    const isDuplicate = records.some(r => 
      r.journalId.trim().toUpperCase() === normalizedId && normalizedId !== ''
    );
    
    if (isDuplicate) {
      status = 'duplicate';
      flagReason = `Identical Journal ID [${normalizedId}] found in archives.`;
    }

    const transDate = new Date(data.date);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (isNaN(transDate.getTime())) {
      status = 'flagged';
      flagReason = 'Unverifiable date format.';
    } else if (transDate > today) {
      status = 'flagged';
      flagReason = 'Future transaction date detected.';
    } else if (data.amount <= 0) {
      status = 'flagged';
      flagReason = 'Invalid currency valuation.';
    }

    const newRecord: BankRecord = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
      ...data,
      status,
      flagReason,
      scannedAt: new Date().toISOString(),
      imagePreview: image
    };

    setRecords(prev => [newRecord, ...prev]);
    setView(ViewMode.DASHBOARD);
  }, [records]);

  const deleteRecord = (id: string) => {
    if (confirm("Permanent removal from institutional ledger?")) {
      setRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-blue-500/30">
      <nav className="sticky top-0 z-50 glass border-b border-white/10 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-700 to-blue-500 rounded-xl flex items-center justify-center border border-white/10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-black tracking-tighter leading-none">FINSCAN</h1>
            <p className="text-[9px] text-blue-400 font-bold uppercase tracking-[0.3em] mt-0.5">Enterprise Protocol</p>
          </div>
        </div>

        <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5 backdrop-blur-xl">
          <button 
            onClick={() => setView(ViewMode.SCANNER)}
            className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              view === ViewMode.SCANNER ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            Verification
          </button>
          <button 
            onClick={() => setView(ViewMode.DASHBOARD)}
            className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              view === ViewMode.DASHBOARD ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            Audit Logs
          </button>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-[10px] text-emerald-400 font-bold tracking-widest uppercase flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Secure Node
            </span>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-10 px-6 sm:px-10">
        <header className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl font-extrabold tracking-tight text-white">
              {view === ViewMode.SCANNER ? 'Forensic Suite' : 'Transaction Archive'}
            </h2>
            <p className="text-slate-400 text-sm font-medium tracking-wide">
              {view === ViewMode.SCANNER 
                ? 'High-speed analysis of institutional banking documents.' 
                : 'Verified ledger records with full audit trail capabilities.'}
            </p>
          </div>
        </header>

        <section>
          {view === ViewMode.SCANNER ? (
            <Scanner onScanComplete={handleScanComplete} />
          ) : (
            <Dashboard records={records} onDelete={deleteRecord} />
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
