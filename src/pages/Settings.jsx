import React, { useState } from 'react';
import { useFarm } from '../context/FarmContext';
import { clsx } from 'clsx';
import { Settings2, Database, ShieldAlert, CheckCircle2, Download, Upload, Trash2, ArrowRight } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { DEFAULT_FARM } from '../lib/defaultFarm';
import toast from 'react-hot-toast';

const InputLabel = ({ children }) => <label className="text-xs font-bold text-app-text-2 mb-1.5 uppercase tracking-wider block">{children}</label>;

export default function Settings() {
  const { farm, setFarm } = useFarm();
  const [activeTab, setActiveTab] = useState('farm');
  const [showSql, setShowSql] = useState(false);

  const updateFarmDetail = (field, value) => {
    setFarm(prev => ({ ...prev, [field]: value }));
  };

  const updateSharedCost = (field, value) => {
    const newVal = value === '' ? '' : Number(value);
    setFarm(prev => {
      const next = { ...prev };
      next.sharedCosts[field] = newVal;
      return next;
    });
  };

  const updateCostAlloc = (ent, value) => {
    const newVal = value === '' ? '' : Number(value) / 100;
    setFarm(prev => {
      const next = { ...prev };
      next.costAlloc[ent] = newVal;
      return next;
    });
  };

  const allocTotal = Object.values(farm.costAlloc).reduce((a, b) => a + (Number(b) || 0), 0);
  const isAllocValid = Math.abs(allocTotal - 1.0) < 0.001;

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(farm, null, 2));
    const dt = new Date().toISOString().split('T')[0];
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `farm_system_backup_${dt}.json`);
    dlAnchorElem.click();
    toast.success('Backup exported successfully');
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (imported.name && imported.livestock) {
          setFarm(imported);
          toast.success('Backup imported successfully');
        } else {
          toast.error('Invalid backup file format');
        }
      } catch (err) {
        toast.error('Failed to parse file');
      }
    };
    reader.readAsText(file);
    e.target.value = null; // reset input
  };

  const handleReset = () => {
    if (confirm("WARNING: This will erase all your data and return to a clean farm setup. Are you sure?")) {
      setFarm(DEFAULT_FARM);
      toast.success('System reset to defaults');
    }
  };

  const handleDeepReset = async () => {
    if (confirm("CRITICAL: This will permanently delete all local data, clear browser caches, and unregister service workers. You will be logged out and the app will restart. Proceed?")) {
      try {
        localStorage.clear();
        sessionStorage.clear();

        if ('serviceWorker' in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          for (const registration of registrations) {
            await registration.unregister();
          }
        }

        if ('caches' in window) {
          const cacheNames = await caches.keys();
          for (const name of cacheNames) {
            await caches.delete(name);
          }
        }

        toast.success('System cleared. Restarting...');
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      } catch (err) {
        console.error('Reset failed', err);
        toast.error('Partial reset completed.');
      }
    }
  };


  const TABS = [
    { id: 'farm', label: 'Farm Details' },
    { id: 'costs', label: 'Shared Costs & Allocation' },
    { id: 'data', label: 'Data Management' },
    { id: 'supabase', label: 'Supabase Sync' },
  ];

  const sqlSchema = `CREATE TABLE farms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Note: The React app relies primarily on JSON syncing to the 'data' column 
-- of the 'farms' table for simplicity, but you can normalize to these tables later.

ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their farms" ON farms FOR ALL USING (auth.uid() = user_id);`;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex gap-2 border-b border-app-border overflow-x-auto no-scrollbar">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              "px-6 py-4 font-bold text-sm border-b-[3px] transition-colors whitespace-nowrap",
              activeTab === tab.id 
                ? "border-earth text-earth bg-earth/5" 
                : "border-transparent text-app-text-3 hover:text-earth-lt hover:border-earth-lt/50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-app-border shadow-sm p-8">
        
        {/* Farm Details */}
        {activeTab === 'farm' && (
          <div className="max-w-xl space-y-6">
            <h3 className="font-playfair text-xl font-bold text-earth mb-6 pb-2 border-b border-app-border">Basic Information</h3>
            <div>
              <InputLabel>Farm Name</InputLabel>
              <input
                type="text"
                value={farm.name}
                onChange={e => updateFarmDetail('name', e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
              />
            </div>
            <div>
              <InputLabel>Owner / Manager</InputLabel>
              <input
                type="text"
                value={farm.owner}
                onChange={e => updateFarmDetail('owner', e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               <div>
                <InputLabel>Region / Location</InputLabel>
                <input
                  type="text"
                  value={farm.region}
                  onChange={e => updateFarmDetail('region', e.target.value)}
                  className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
                />
              </div>
              <div>
                <InputLabel>Season</InputLabel>
                <input
                  type="text"
                  value={farm.season}
                  onChange={e => updateFarmDetail('season', e.target.value)}
                  className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth font-mono text-app-text"
                />
              </div>
            </div>
            <p className="text-[10px] lg:text-sm text-app-text-3 italic mt-4">Changes save automatically to your browser.</p>
          </div>
        )}

        {/* Shared Costs */}
        {activeTab === 'costs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="font-playfair text-xl font-bold text-earth mb-6 pb-2 border-b border-app-border">Annual Shared Fixed Costs</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <InputLabel>Land Rental</InputLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3">N$</span>
                    <input type="number" inputMode="decimal" value={farm.sharedCosts.land} onChange={e => updateSharedCost('land', e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg pl-10 pr-4 py-3 font-mono text-sm" />
                  </div>
                </div>
                <div>
                  <InputLabel>Insurance</InputLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3">N$</span>
                    <input type="number" inputMode="decimal" value={farm.sharedCosts.insurance} onChange={e => updateSharedCost('insurance', e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg pl-10 pr-4 py-3 font-mono text-sm" />
                  </div>
                </div>
                <div>
                  <InputLabel>Vehicles</InputLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3">N$</span>
                    <input type="number" inputMode="decimal" value={farm.sharedCosts.vehicle} onChange={e => updateSharedCost('vehicle', e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg pl-10 pr-4 py-3 font-mono text-sm" />
                  </div>
                </div>
                <div>
                  <InputLabel>Other Admin</InputLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3">N$</span>
                    <input type="number" inputMode="decimal" value={farm.sharedCosts.admin} onChange={e => updateSharedCost('admin', e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg pl-10 pr-4 py-3 font-mono text-sm" />
                  </div>
                </div>
              </div>

               <h3 className="font-playfair text-xl font-bold text-earth pt-6 border-t border-app-border">Farm Debt</h3>
               <div className="grid grid-cols-2 gap-4">
                <div>
                  <InputLabel>Debt Principle</InputLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3">N$</span>
                    <input type="number" inputMode="decimal" value={farm.sharedCosts.debt} onChange={e => updateSharedCost('debt', e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg pl-10 pr-4 py-3 font-mono text-sm" />
                  </div>
                </div>
                <div>
                  <InputLabel>Interest (%)</InputLabel>
                  <div className="relative">
                    <input type="number" step="0.1" inputMode="decimal" value={(farm.sharedCosts.interestRate * 100).toFixed(1)} onChange={e => updateSharedCost('interestRate', Number(e.target.value)/100)} className="w-full bg-sand/30 border border-app-border rounded-lg pl-4 pr-10 py-3 font-mono text-sm" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-app-text-3">%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="font-playfair text-xl font-bold text-earth mb-6 pb-2 border-b border-app-border">Cost Allocation Rules</h3>
              <p className="text-sm text-app-text-2 mb-6 leading-relaxed">
                Determine how the shared fixed costs (land, insurance, vehicles, debt interest) are distributed amongst your enterprises.
              </p>

              <div className="space-y-5 p-6 bg-sand/20 rounded-xl border border-app-border">
                {['sheep', 'goat', 'cattle'].map(ent => (
                  <div key={ent}>
                    <div className="flex justify-between items-center mb-2">
                       <InputLabel><span className="capitalize">{ent}</span> Allocation</InputLabel>
                       <span className="font-mono font-bold text-earth">{(farm.costAlloc[ent] * 100).toFixed(1)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="0.1"
                      disabled={!farm.livestock[ent]?.enabled}
                      value={farm.costAlloc[ent] * 100}
                      onChange={e => updateCostAlloc(ent, e.target.value)}
                      className="w-full accent-earth"
                    />
                  </div>
                ))}
              </div>

              <div className={clsx(
                "p-4 rounded-lg flex items-center justify-between border",
                isAllocValid ? "bg-green-50 text-green-800 border-green-200" : "bg-rust-lt text-rust border-rust-lt"
              )}>
                <div className="flex items-center gap-2">
                  {isAllocValid ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <ShieldAlert className="w-5 h-5" />}
                  <span className="font-bold">Total Allocation</span>
                </div>
                <div className="text-right">
                  <span className="font-mono text-xl font-bold">{(allocTotal * 100).toFixed(1)}%</span>
                  {!isAllocValid && <p className="text-xs mt-1">Must sum exactly to 100%</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Data Management */}
        {activeTab === 'data' && (
          <div className="max-w-2xl space-y-8">
            <div>
              <h3 className="font-playfair text-xl font-bold text-earth mb-2">Local Storage</h3>
              <p className="text-sm text-app-text-2 mb-6">Your data is currently saved automatically to your browser.</p>
              
              <div className="flex gap-4">
                <button 
                  onClick={handleExport}
                  className="px-6 py-3 bg-white border-2 border-earth text-earth font-bold rounded-lg shadow-sm hover:bg-earth/5 transition-colors flex items-center gap-2"
                >
                  <Download className="w-5 h-5" /> Export Data Backup (JSON)
                </button>
                <div className="relative">
                  <input 
                    type="file" 
                    accept=".json" 
                    onChange={handleImport} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <button className="px-6 py-3 bg-earth text-white font-bold rounded-lg shadow-sm hover:bg-earth-mid transition-colors flex items-center gap-2 h-full">
                    <Upload className="w-5 h-5" /> Import Backup
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-app-border">
              <h3 className="font-playfair text-xl font-bold text-rust mb-2">Danger Zone</h3>
              <p className="text-sm text-app-text-2 mb-6">Irreversible actions. Use with caution.</p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={handleReset}
                  className="px-6 py-3 border border-rust text-rust bg-rust-lt/30 font-bold rounded-lg hover:bg-rust hover:text-white transition-colors flex items-center gap-2"
                >
                  <Trash2 className="w-5 h-5" /> Reset Data to Clean Slate
                </button>

                <button 
                  onClick={handleDeepReset}
                  className="px-6 py-3 bg-rust text-white font-bold rounded-lg shadow-md hover:bg-rust/90 transition-colors flex items-center gap-2"
                >
                  <ShieldAlert className="w-5 h-5" /> Deep System Reset (Clear Cache)
                </button>
              </div>
              <p className="text-[11px] text-rust mt-4 font-medium italic">
                * Deep System Reset clears all LocalStorage, Caches, and Service Workers. Useful for resolving display or sync issues.
              </p>
            </div>
          </div>
        )}

        {/* Supabase */}
        {activeTab === 'supabase' && (
          <div className="max-w-3xl space-y-8">
            <div className={clsx(
              "p-5 rounded-xl border flex gap-4",
              isSupabaseConfigured() ? "bg-green-50 border-green-200 text-green-900" : "bg-sand/30 border-app-border"
            )}>
              <Database className={clsx("w-8 h-8", isSupabaseConfigured() ? "text-green-600" : "text-app-text-3")} />
              <div>
                <h4 className="font-bold text-lg mb-1">{isSupabaseConfigured() ? "Connected to Supabase" : "Standard Local Mode Active"}</h4>
                <p className="text-sm">
                  {isSupabaseConfigured() 
                    ? "Your farm data is actively syncing to your configured Supabase project in real-time."
                    : "Data is saving securely in your browser. To enable cloud sync across devices, configure Supabase environment variables."}
                </p>
              </div>
            </div>

            {!isSupabaseConfigured() && (
              <div className="space-y-4 pt-4 border-t border-app-border">
                <h3 className="font-playfair text-xl font-bold text-earth">How to Enable Cloud Sync</h3>
                <p className="text-app-text-2 text-sm leading-relaxed max-w-2xl">
                  To sync data across the cloud, you must spin up your own Supabase project in the Vercel or Netlify dashboard, and set the following environment variables in your deployment / local `.env` file:
                </p>
                <div className="bg-sand/10 p-4 rounded-lg font-mono text-sm border border-app-border inline-block">
                  VITE_SUPABASE_URL=https://your-project.supabase.co<br />
                  VITE_SUPABASE_ANON_KEY=eyJh...
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-app-border space-y-4">
              <div className="flex justify-between items-center cursor-pointer" onClick={() => setShowSql(!showSql)}>
                <h3 className="font-playfair text-xl font-bold text-earth">View Database Schema</h3>
                <span className="text-app-text-2 font-bold text-sm bg-sand/50 px-3 py-1 rounded-md">
                  {showSql ? 'Hide SQL' : 'Show SQL'}
                </span>
              </div>
              
              {showSql && (
                <div className="bg-[#1e1e1e] text-[#d4d4d4] p-5 rounded-xl font-mono text-xs md:text-sm overflow-x-auto border border-[#333]">
                  <pre>{sqlSchema}</pre>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
