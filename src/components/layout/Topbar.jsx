import React from 'react';
import { clsx } from 'clsx';
import { useLocation } from 'react-router-dom';
import { useFarm } from '../../context/FarmContext';
import { fmt } from '../../lib/formatters';
import { Cloud, CloudOff, Check, RefreshCw, AlertCircle, LogOut, User, Key } from 'lucide-react';
import Modal from '../ui/Modal';
import Auth from '../auth/Auth';
import { supabase } from '../../lib/supabase';

const CloudSyncStatus = ({ status, onSync }) => {
  const [isRotating, setIsRotating] = React.useState(false);

  const handleManualSync = async () => {
    setIsRotating(true);
    await onSync();
    setTimeout(() => setIsRotating(false), 1000);
  };

  switch (status) {
    case 'synced':
      return (
        <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
          <Check className="w-3.5 h-3.5" /> Cloud Synced
        </div>
      );
    case 'syncing':
      return (
        <div className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 animate-pulse">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Syncing...
        </div>
      );
    case 'pending':
    case 'offline':
      return (
        <div className="flex items-center gap-2">
          <div className={clsx(
            "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border",
            status === 'pending' ? "text-orange-600 bg-orange-50 border-orange-100" : "text-app-text-3 bg-sand/10 border-app-border"
          )}>
            {status === 'pending' ? <RefreshCw className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
            {status === 'pending' ? 'Pending Sync' : 'Working Offline'}
          </div>
          <button 
            onClick={handleManualSync}
            disabled={status === 'offline' && !navigator.onLine}
            className="flex items-center gap-1.5 bg-earth text-white px-3 py-1 rounded-full text-xs font-bold hover:bg-earth-mid transition-colors disabled:opacity-50"
          >
            <RefreshCw className={clsx("w-3.5 h-3.5", isRotating && "animate-spin")} /> Sync Now
          </button>
        </div>
      );
    default:
      return null;
  }
};

const UserMenu = ({ user }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (!user) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-earth text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-earth-mid transition-all shadow-sm"
      >
        <Key className="w-4 h-4" /> Sign In
        <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Authentication">
          <Auth onAuthComplete={() => setIsOpen(false)} />
        </Modal>
      </button>
    );
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-sand/30 border border-app-border px-3 py-1.5 rounded-lg text-sm font-bold text-app-text hover:bg-sand/50 transition-all"
      >
        <div className="w-6 h-6 bg-earth rounded-full flex items-center justify-center text-[10px] text-white">
          {user.email[0].toUpperCase()}
        </div>
        <span className="hidden sm:inline truncate max-w-[100px]">{user.email.split('@')[0]}</span>
      </button>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 bg-white border border-app-border rounded-xl shadow-xl z-30 overflow-hidden animate-in fade-in slide-in-from-top-2">
            <div className="p-3 border-b border-app-border bg-sand/10">
              <p className="text-[10px] text-app-text-3 font-bold uppercase tracking-wider">Signed in as</p>
              <p className="text-xs text-app-text font-medium truncate">{user.email}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-3 text-sm text-rust hover:bg-rust/5 transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default function Topbar() {
  const location = useLocation();
  const { computed, syncStatus, forceSync } = useFarm();
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);
  
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/livestock': return 'Livestock Setup';
      case '/sales': return 'Sales Register';
      case '/cashflow': return 'Cashflow Tracker';
      case '/reports': return 'Reports';
      case '/settings': return 'Settings';
      default: return 'Omunafaalama';
    }
  };

  const netProfit = computed?.farm?.totalProfit || 0;

  return (
    <div className="sticky top-0 h-16 bg-white border-b border-app-border flex items-center justify-between px-4 lg:px-8 z-10">
      <h2 className="font-playfair text-lg lg:text-xl text-earth font-bold truncate max-w-[150px] lg:max-w-none">
        {getPageTitle()}
      </h2>
      <div className="flex items-center gap-3 lg:gap-6">
        <CloudSyncStatus status={syncStatus} onSync={forceSync} />
        <UserMenu user={user} />
        <div className="hidden sm:flex items-center gap-4 border-l border-app-border pl-4 lg:pl-6">
          <div className="text-right">
            <p className="text-[10px] lg:text-xs text-app-text-3 font-medium uppercase tracking-wider">Live Net Profit</p>
            <p className={`font-mono text-base lg:text-lg font-bold ${netProfit >= 0 ? 'text-earth' : 'text-rust'}`}>
              {fmt(netProfit)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

