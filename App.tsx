
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import History from './components/History';
import { PassportData, User } from './types';
import { ShieldAlert, LogIn, Lock, Eye, EyeOff } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [scans, setScans] = useState<PassportData[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Persistence
  useEffect(() => {
    const savedScans = localStorage.getItem('passport_scans');
    const savedUser = localStorage.getItem('passport_user');
    
    if (savedScans) setScans(JSON.parse(savedScans));
    if (savedUser) setUser(JSON.parse(savedUser));
    
    setLoading(false);
  }, []);

  useEffect(() => {
    localStorage.setItem('passport_scans', JSON.stringify(scans));
  }, [scans]);

  const handleLogout = () => {
    localStorage.removeItem('passport_user');
    setUser(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const mockUser: User = { id: '1', name: 'Senior Agent', email: 'admin@passportify.ai', role: 'admin' };
    localStorage.setItem('passport_user', JSON.stringify(mockUser));
    setUser(mockUser);
  };

  const addScan = (data: PassportData) => {
    setScans(prev => [...prev, data]);
    setActiveTab('history');
  };

  const deleteScan = (id: string) => {
    setScans(prev => prev.filter(s => s.id !== id));
  };

  if (loading) return null;

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-[32px] p-10 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
          
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4 rotate-3">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">PassPortify</h1>
            <p className="text-slate-500 mt-2 text-center">Identity Intelligence & OCR Engine</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Username</label>
              <div className="relative">
                <LogIn className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text" 
                  defaultValue="admin@passportify.ai"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                />
              </div>
            </div>
            
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="password" 
                  defaultValue="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                />
                <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>

            <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all transform active:scale-[0.98] shadow-xl shadow-slate-900/20">
              Access Control
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-10">
            Internal Secure System. Unauthorized access is prohibited.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={handleLogout}>
      {activeTab === 'dashboard' && <Dashboard scans={scans} />}
      {activeTab === 'scan' && <Scanner onDataSaved={addScan} />}
      {activeTab === 'history' && <History scans={scans} onDelete={deleteScan} />}
      {activeTab === 'settings' && (
        <div className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8 animate-in fade-in duration-500">
          <h3 className="text-xl font-bold text-slate-800">System Configuration</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
              <div>
                <p className="font-semibold text-slate-800">OCR Precision</p>
                <p className="text-sm text-slate-500">Gemini 3-Flash Optimized (Standard)</p>
              </div>
              <div className="w-12 h-6 bg-emerald-500 rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
              <div>
                <p className="font-semibold text-slate-800">Automatic MRZ Validation</p>
                <p className="text-sm text-slate-500">Check checksums and logic on capture</p>
              </div>
              <div className="w-12 h-6 bg-emerald-500 rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
              <div>
                <p className="font-semibold text-slate-800">Data Encryption (AES-256)</p>
                <p className="text-sm text-slate-500">Always active for stored documents</p>
              </div>
              <div className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">ENCRYPTED</div>
            </div>
          </div>
          <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">
            Save Preferences
          </button>
        </div>
      )}
    </Layout>
  );
};

export default App;
