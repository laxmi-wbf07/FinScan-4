
import React from 'react';

const Dashboard = ({ records, onDelete }) => {
  return React.createElement('div', { className: "glass rounded-2xl overflow-hidden" },
    React.createElement('table', { className: "w-full text-left text-sm" },
      React.createElement('thead', { className: "bg-white/5 text-slate-400" },
        React.createElement('tr', null,
          React.createElement('th', { className: "px-6 py-4" }, "Journal ID"),
          React.createElement('th', { className: "px-6 py-4" }, "Status"),
          React.createElement('th', { className: "px-6 py-4" }, "Amount"),
          React.createElement('th', { className: "px-6 py-4" }, "Date"),
          React.createElement('th', { className: "px-6 py-4" }, "")
        )
      ),
      React.createElement('tbody', { className: "divide-y divide-white/5" },
        records.map(r => React.createElement('tr', { key: r.id, className: "hover:bg-white/5" },
          React.createElement('td', { className: "px-6 py-4 font-mono text-blue-400" }, r.journalId),
          React.createElement('td', { className: "px-6 py-4 uppercase text-[10px] font-bold" }, r.status),
          React.createElement('td', { className: "px-6 py-4" }, `$${r.amount}`),
          React.createElement('td', { className: "px-6 py-4" }, r.date),
          React.createElement('td', { className: "px-6 py-4" }, 
            React.createElement('button', { onClick: () => onDelete(r.id), className: "text-slate-500 hover:text-red-400" }, "Delete")
          )
        ))
      )
    )
  );
};

export default Dashboard;
