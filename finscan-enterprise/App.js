
import React, { useState, useEffect, useCallback } from 'react';
import Scanner from './components/Scanner.js';
import Dashboard from './components/Dashboard.js';

const ViewMode = {
  SCANNER: 'SCANNER',
  DASHBOARD: 'DASHBOARD'
};

const App = () => {
  const [view, setView] = useState(ViewMode.SCANNER);
  const [records, setRecords] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('finscan_enterprise_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setRecords(parsed);
      }
    } catch (e) {
      console.error("Ledger sync failed", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('finscan_enterprise_v1', JSON.stringify(records));
    }
  }, [records, isLoaded]);

  const handleScanComplete = useCallback((data, image) => {
    let status = 'valid';
    let flagReason = '';

    const normalizedId = (data.journalId || '').trim().toUpperCase();
    const isDuplicate = records.some(r => 
      r.journalId.trim().toUpperCase() === normalizedId && normalizedId !== ''
    );
    
    if (isDuplicate) {
      status = 'duplicate';
      flagReason = `Conflict: Journal ID [${normalizedId}] exists.`;
    }

    const transDate = new Date(data.date);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (isNaN(transDate.getTime())) {
      status = 'flagged';
      flagReason = 'Unverifiable temporal data.';
    } else if (transDate > today) {
      status = 'flagged';
      flagReason = 'Future-dated document detected.';
    } else if (data.amount <= 0) {
      status = 'flagged';
      flagReason = 'Invalid fiscal valuation.';
    }

    const newRecord = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substr(2, 9),
      ...data,
      status,
      flagReason,
      scannedAt: new Date().toISOString(),
      imagePreview: image
    };

    setRecords(prev => [newRecord, ...prev]);
    setView(ViewMode.DASHBOARD);
  }, [records]);

  const deleteRecord = (id) => {
    if (confirm("Remove from institutional archive?")) {
      setRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  if (!isLoaded) return null;

  return React.createElement('div', { className: "min-h-screen bg-slate-950 text-white selection:bg-blue-500/30" },
    React.createElement('nav', { className: "sticky top-0 z-50 glass border-b border-white/10 px-6 py-3 flex items-center justify-between" },
      React.createElement('div', { className: "flex items-center gap-4" },
        React.createElement('div', { className: "w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center border border-white/10" }, "F"),
        React.createElement('div', { className: "hidden sm:block" },
          React.createElement('h1', { className: "text-lg font-black tracking-tighter" }, "FINSCAN"),
          React.createElement('p', { className: "text-[9px] text-blue-400 font-bold uppercase tracking-widest" }, "Enterprise")
        )
      ),
      React.createElement('div', { className: "flex bg-slate-900/50 p-1 rounded-xl border border-white/5" },
        React.createElement('button', { 
          onClick: () => setView(ViewMode.SCANNER),
          className: `px-6 py-2 rounded-lg text-xs font-bold uppercase transition-all ${view === ViewMode.SCANNER ? 'bg-blue-600 text-white' : 'text-slate-400'}`
        }, "Verification"),
        React.createElement('button', { 
          onClick: () => setView(ViewMode.DASHBOARD),
          className: `px-6 py-2 rounded-lg text-xs font-bold uppercase transition-all ${view === ViewMode.DASHBOARD ? 'bg-blue-600 text-white' : 'text-slate-400'}`
        }, "Ledger")
      )
    ),
    React.createElement('main', { className: "max-w-7xl mx-auto py-10 px-6" },
      view === ViewMode.SCANNER 
        ? React.createElement(Scanner, { onScanComplete: handleScanComplete })
        : React.createElement(Dashboard, { records, onDelete: deleteRecord })
    )
  );
};

export default App;
