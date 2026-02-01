
import React, { useState } from 'react';
import { 
  Search, 
  Download, 
  Trash2, 
  FileSpreadsheet,
  FileType,
  Filter,
  CheckSquare,
  Square,
  AlertTriangle
} from 'lucide-react';
import { PassportData } from '../types';
import { exportToExcel, exportToPDF } from '../utils/exporter';

interface HistoryProps {
  scans: PassportData[];
  onDelete: (id: string) => void;
}

const History: React.FC<HistoryProps> = ({ scans, onDelete }) => {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filterStatus, setFilterStatus] = useState<'all' | 'verified' | 'pending'>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredScans = scans.filter(s => {
    const matchesSearch = `${s.firstName} ${s.lastName} ${s.passportNumber}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterStatus === 'all' || s.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleAll = () => {
    if (selectedIds.size === filteredScans.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredScans.map(s => s.id)));
    }
  };

  const handleExportExcel = () => {
    const dataToExport = scans.filter(s => selectedIds.has(s.id));
    exportToExcel(dataToExport.length ? dataToExport : scans);
  };

  const handleExportPDF = () => {
    const dataToExport = scans.filter(s => selectedIds.has(s.id));
    exportToPDF(dataToExport.length ? dataToExport : scans);
  };

  const confirmDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const executeDelete = () => {
    if (deleteConfirmId) {
      onDelete(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Controls Container */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col xl:flex-row gap-4 xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by name or number..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 sm:flex-none flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
              <Filter className="w-4 h-4 text-slate-500" />
              <select 
                className="bg-transparent text-sm font-medium outline-none flex-1"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
              >
                <option value="all">All Status</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <div className="hidden sm:block h-8 w-px bg-slate-200 mx-1" />

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button 
                onClick={handleExportExcel}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" /> Excel
              </button>
              <button 
                onClick={handleExportPDF}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors"
              >
                <FileType className="w-4 h-4" /> PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table - Responsive Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 sm:px-6 py-4 w-12">
                  <button onClick={toggleAll} className="text-slate-400 hover:text-blue-500">
                    {selectedIds.size === filteredScans.length && filteredScans.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-blue-500" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="px-4 sm:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject</th>
                <th className="px-4 sm:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Passport No</th>
                <th className="px-4 sm:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">DOB</th>
                <th className="px-4 sm:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expiry</th>
                <th className="px-4 sm:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-4 sm:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredScans.length > 0 ? (
                filteredScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-4 sm:px-6 py-4">
                      <button onClick={() => toggleSelect(scan.id)} className="text-slate-300 hover:text-blue-500">
                        {selectedIds.has(scan.id) ? (
                          <CheckSquare className="w-5 h-5 text-blue-500" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 flex items-center justify-center text-blue-600 font-bold shrink-0 text-sm">
                          {scan.firstName[0]}{scan.lastName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate">{scan.firstName} {scan.lastName}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-tight">{scan.nationality}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-xs font-mono text-slate-600">{scan.passportNumber}</td>
                    <td className="px-4 sm:px-6 py-4 text-xs text-slate-600">{scan.dateOfBirth}</td>
                    <td className="px-4 sm:px-6 py-4 text-xs text-slate-600">
                      <span className={new Date(scan.expiryDate) < new Date() ? 'text-rose-500 font-bold' : ''}>
                        {scan.expiryDate}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className={`text-[9px] font-bold px-2 py-1 rounded-full uppercase ${
                        scan.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {scan.status}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 sm:gap-2">
                        <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                          <Download className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => confirmDelete(scan.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-10 h-10 text-slate-200" />
                      <p className="text-slate-400 font-medium text-sm">No results found matching your search</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mb-6 mx-auto rotate-3">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-bold text-slate-900 mb-2 text-center">Delete Record?</h4>
            <p className="text-slate-500 text-sm mb-8 text-center leading-relaxed">
              Are you sure you want to remove this passport data? This action cannot be reversed and data will be lost.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={executeDelete}
                className="w-full py-4 bg-rose-600 text-white rounded-2xl font-bold hover:bg-rose-700 transition-all shadow-lg shadow-rose-500/20 active:scale-[0.98]"
              >
                Confirm Delete
              </button>
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
