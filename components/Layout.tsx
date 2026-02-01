
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Scan, 
  History, 
  Settings, 
  LogOut,
  ShieldCheck,
  Menu,
  X
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: any;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, user, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'scan', icon: Scan, label: 'New Scan' },
    { id: 'history', icon: History, label: 'Scan History' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop and Mobile Drawer */}
      <aside className={`
        fixed inset-y-0 left-0 z-[70] bg-slate-900 text-white transition-all duration-300 transform
        ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0 lg:w-20 lg:hover:w-64'}
        flex flex-col group
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <ShieldCheck className="w-8 h-8 text-blue-400 shrink-0" />
            <span className="font-bold text-xl tracking-tight lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
              PassPortify
            </span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)} 
            className="p-1 hover:bg-slate-800 rounded lg:hidden"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all whitespace-nowrap ${
                activeTab === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className="w-6 h-6 shrink-0" />
              <span className={`font-medium transition-all duration-300 lg:opacity-0 lg:group-hover:opacity-100 lg:translate-x-[-10px] lg:group-hover:translate-x-0`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 p-2">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold shrink-0 shadow-inner">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="truncate lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
              <p className="font-semibold text-sm truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-all whitespace-nowrap"
          >
            <LogOut className="w-6 h-6 shrink-0" />
            <span className="font-medium lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 lg:pl-20">
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200 z-40 px-4 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-slate-100 rounded-lg lg:hidden text-slate-600"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 capitalize truncate">
              {activeTab.replace('-', ' ')}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest hidden sm:inline">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
        </header>
        
        <div className="p-4 sm:p-8 overflow-y-auto flex-1 scrollbar-hide">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
