import React, { useState } from 'react';
import { Search, Mail, Phone, Calendar, Building, MessageSquare, Download } from 'lucide-react';

export default function LeadTable({ leads, loading }) {
  const [searchTerm, setSearchTerm] = useState('');

  // Handle timestamp format safely
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    // Check if it's a Firebase Timestamp
    if (typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleString();
    }
    
    // Check if it has seconds (like the mock object or serialized timestamp)
    if (timestamp.seconds !== undefined) {
      return new Date(timestamp.seconds * 1000).toLocaleString();
    }
    
    // Check if it's a standard Date instance or string
    try {
      const date = new Date(timestamp);
      return isNaN(date.getTime()) ? 'N/A' : date.toLocaleString();
    } catch (e) {
      return 'N/A';
    }
  };

  // Filter leads based on search query (search by name, email, company, message)
  const filteredLeads = leads.filter((lead) => {
    const term = searchTerm.toLowerCase();
    return (
      (lead.fullName || '').toLowerCase().includes(term) ||
      (lead.email || '').toLowerCase().includes(term) ||
      (lead.company || '').toLowerCase().includes(term) ||
      (lead.requirement || '').toLowerCase().includes(term)
    );
  });

  // Export to CSV utility
  const exportToCSV = () => {
    if (filteredLeads.length === 0) return;
    
    const headers = ['Name', 'Email', 'Phone', 'Company', 'Requirement', 'Submission Time'];
    const rows = filteredLeads.map(lead => [
      lead.fullName,
      lead.email,
      lead.phone,
      lead.company || 'N/A',
      lead.requirement.replace(/"/g, '""'), // escape quotes
      formatTimestamp(lead.createdAt)
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `leads_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full space-y-4">
      {/* Table Actions Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors text-sm"
          />
        </div>

        {filteredLeads.length > 0 && (
          <button
            onClick={exportToCSV}
            className="w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 border border-slate-700 cursor-pointer"
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        )}
      </div>

      {/* Main Table Container */}
      <div className="glass-card rounded-2xl border-slate-800/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="py-4 px-6">Name</th>
                <th className="py-4 px-6">Email / Phone</th>
                <th className="py-4 px-6">Company</th>
                <th className="py-4 px-6">Requirement</th>
                <th className="py-4 px-6">Submission Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-slate-300 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <span>Loading leads database...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <MessageSquare size={36} className="text-slate-700 mb-1" />
                      <span className="font-semibold text-slate-400">No leads found</span>
                      <p className="text-xs text-slate-600">
                        {searchTerm ? 'Try adjusting your search filters' : 'Leads submitted via the form will appear here'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-900/30 transition-colors">
                    {/* Name */}
                    <td className="py-4 px-6 font-semibold text-white">
                      {lead.fullName}
                    </td>
                    
                    {/* Email / Phone */}
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <Mail size={13} className="text-slate-500" />
                          <a href={`mailto:${lead.email}`} className="hover:underline text-indigo-400">
                            {lead.email}
                          </a>
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-400 text-xs">
                          <Phone size={13} className="text-slate-500" />
                          <a href={`tel:${lead.phone}`} className="hover:underline">
                            {lead.phone}
                          </a>
                        </span>
                      </div>
                    </td>
                    
                    {/* Company */}
                    <td className="py-4 px-6">
                      {lead.company ? (
                        <span className="flex items-center gap-1.5">
                          <Building size={14} className="text-slate-500" />
                          <span>{lead.company}</span>
                        </span>
                      ) : (
                        <span className="text-slate-600 italic text-xs">None</span>
                      )}
                    </td>
                    
                    {/* Requirement */}
                    <td className="py-4 px-6 max-w-xs">
                      <p className="line-clamp-2 text-slate-300 text-xs bg-slate-950/40 p-2 rounded-lg border border-slate-900" title={lead.requirement}>
                        {lead.requirement}
                      </p>
                    </td>
                    
                    {/* Timestamp */}
                    <td className="py-4 px-6 text-slate-400 text-xs whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-slate-500" />
                        <span>{formatTimestamp(lead.createdAt)}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
