
import React, { useState, useMemo } from 'react';
import { BankRecord } from '../types';

interface DashboardProps {
  records: BankRecord[];
  onDelete: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ records, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'valid' | 'flagged' | 'duplicate'>('all');

  const filteredRecords = useMemo(() => {
    return records
      .filter(r => {
        const matchesSearch = 
          r.journalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.receiver.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' || r.status === filterStatus;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime());
  }, [records, searchTerm, filterStatus]);

  const exportToCSV = () => {
    if (records.length === 0) return;
    const headers = ['Journal ID', 'Date', 'Time', 'Amount', 'Sender', 'Receiver', 'Status', 'Flag Reason'];
    const csvContent = [
      headers.join(','),
      ...records.map(r => [
        `"${r.journalId}"`,
        r.date,
        r.time,
        r.amount,
        `"${r.sender}"`,
        `"${r.receiver}"`,
        r.status,
        `"${r.flagReason || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `finscan_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <input 
              type="text" 
              placeholder="Search by ID, Sender or Receiver..." 
              className="w-full glass rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="glass rounded-lg px-4 py-2 text-white text-sm outline-none"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
          >
            <option value="all" className="bg-slate-900">All Status</option>
            <option value="valid" className="bg-slate-900">Valid</option>
            <option value="flagged" className="bg-slate-900">Flagged</option>
            <option value="duplicate" className="bg-slate-900">Duplicates</option>
          </select>
        </div>
        
        <button 
          onClick={exportToCSV}
          className="w-full md:w-auto px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
          Export CSV
        </button>
      </div>

      <div className="overflow-x-auto glass rounded-xl">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 uppercase tracking-widest text-[10px] font-bold">
              <th className="px-6 py-4">Transaction ID</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Sender / Receiver</th>
              <th className="px-6 py-4">Date & Time</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody className="text-slate-200 divide-y divide-white/5">
            {filteredRecords.map((record) => (
              <tr key={record.id} className="glass-hover transition-colors">
                <td className="px-6 py-4">
                  <span className="font-mono text-blue-300">{record.journalId}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    record.status === 'valid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    record.status === 'duplicate' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                    'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {record.status}
                  </span>
                  {record.flagReason && (
                    <p className="text-[10px] text-slate-500 mt-1 italic">{record.flagReason}</p>
                  )}
                </td>
                <td className="px-6 py-4 font-semibold">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(record.amount)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-white">{record.sender}</span>
                    <span className="text-slate-500 text-xs">→ {record.receiver}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span>{record.date}</span>
                    <span className="text-slate-500 text-xs">{record.time}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => onDelete(record.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic">
                  No verification records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
