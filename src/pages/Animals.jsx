import React, { useState, useMemo } from 'react';
import { useFarm } from '../context/FarmContext';
import { fmt } from '../lib/formatters';
import { Trash2, Plus, Tag, HeartPulse, Search, Filter } from 'lucide-react';
import { clsx } from 'clsx';
import Modal from '../components/ui/Modal';
import PageHelp from '../components/ui/PageHelp';

const SPECIES = ['Sheep', 'Goat', 'Cattle'];
const STATUSES = ['Active', 'Sold', 'Deceased'];

const STATUS_STYLES = {
  Active: 'bg-green-100 text-green-800',
  Sold: 'bg-blue-100 text-blue-800',
  Deceased: 'bg-red-100 text-red-800',
};

const SEX_STYLES = {
  Female: 'bg-purple-100 text-purple-800',
  Male: 'bg-amber-100 text-amber-800',
};

const InputField = ({ label, value, onChange, type = 'text', hint, placeholder }) => (
  <div className="flex flex-col mb-4">
    <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">{label}</label>
    <input
      type={type}
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
    />
    {hint && <span className="text-[10px] text-app-text-3 mt-1.5">{hint}</span>}
  </div>
);

const SelectField = ({ label, value, onChange, options }) => (
  <div className="flex flex-col mb-4">
    <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">{label}</label>
    <select
      value={value}
      onChange={onChange}
      className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
    >
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

export default function Animals() {
  const { farm, setFarm, computed } = useFarm();

  // New state for enterprise-specific modules
  const [activeEnt, setActiveEnt] = useState('Sheep');

  // Filters for Animal Register
  const [searchQ, setSearchQ] = useState('');
  const [filterSpecies, setFilterSpecies] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Register Animal modal
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regEartag, setRegEartag] = useState('');
  const [regSpecies, setRegSpecies] = useState('Sheep');
  const [regBreed, setRegBreed] = useState('');
  const [regSex, setRegSex] = useState('Female');
  const [regDob, setRegDob] = useState('');
  const [regStatus, setRegStatus] = useState('Active');
  const [regNotes, setRegNotes] = useState('');

  // Birth Record modal
  const [isBirthOpen, setIsBirthOpen] = useState(false);
  const [birthDate, setBirthDate] = useState(new Date().toISOString().split('T')[0]);
  const [birthSpecies, setBirthSpecies] = useState('Sheep');
  const [birthDamTag, setBirthDamTag] = useState('');
  const [birthSireTag, setBirthSireTag] = useState('');
  const [birthOffspring, setBirthOffspring] = useState('1');
  const [birthNotes, setBirthNotes] = useState('');

  // Health Modal State
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [healthDate, setHealthDate] = useState(new Date().toISOString().split('T')[0]);
  const [healthDesc, setHealthDesc] = useState('');
  const [healthCost, setHealthCost] = useState('');

  const animals = farm.animals || [];
  const birthRecords = farm.birthRecords || [];
  const activeEntKey = activeEnt.toLowerCase();
  const activeData = farm.livestock[activeEntKey] || {};
  const computedData = computed[activeEntKey] || {};

  const animalHelpSteps = [
    { title: "Register Individual", content: "Use 'Register Animal' to tag a specific animal with its eartag and details." },
    { title: "Record Births", content: "Use 'Record Birth' to track offspring tied to a specific mother (Dam)." },
    { title: "Manage Groups", content: "Switch between Sheep, Goat, and Cattle to adjust breed-level settings and health logs." }
  ];

  // ... (rest of handlers)

  // Handlers for Breed Groups (Moved from Livestock)
  const updateBreed = (index, field, value) => {
    const isNumeric = ['count', 'reproRate', 'avgSaleWeight', 'pricePerKg'].includes(field);
    const newVal = (isNumeric && value !== '') ? Number(value) : value;
    
    setFarm(prev => {
      if (!prev.livestock[activeEntKey]) return prev;
      const breeds = [...(prev.livestock[activeEntKey].breeds || [])];
      if (!breeds[index]) return prev;
      breeds[index] = { ...breeds[index], [field]: newVal };
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEntKey]: { ...prev.livestock[activeEntKey], breeds }
        }
      };
    });
  };

  const addBreed = () => {
    setFarm(prev => {
      if (!prev.livestock[activeEntKey]) return prev;
      const breeds = [...(prev.livestock[activeEntKey].breeds || [])];
      breeds.push({
        id: crypto.randomUUID(),
        name: 'New Breed',
        count: 0,
        reproRate: activeEntKey === 'cattle' ? 0.6 : 0.9,
        avgSaleWeight: activeEntKey === 'cattle' ? 220 : 35,
        pricePerKg: 30
      });
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEntKey]: { ...prev.livestock[activeEntKey], breeds }
        }
      };
    });
  };

  const removeBreed = (index) => {
    if ((activeData.breeds || []).length <= 1) return;
    setFarm(prev => {
      if (!prev.livestock[activeEntKey]) return prev;
      const breeds = [...(prev.livestock[activeEntKey].breeds || [])];
      breeds.splice(index, 1);
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEntKey]: { ...prev.livestock[activeEntKey], breeds }
        }
      };
    });
  };

  const updateRate = (field, value) => {
    const newVal = value === '' ? '' : Number(value) / 100;
    setFarm(prev => {
      if (!prev.livestock[activeEntKey]) return prev;
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEntKey]: { ...prev.livestock[activeEntKey], [field]: newVal }
        }
      };
    });
  };

  // Handlers for Health Log (Moved from Livestock)
  const saveHealthEntry = () => {
    if (!healthDesc) return;
    setFarm(prev => {
      if (!prev.livestock[activeEntKey]) return prev;
      const logs = [...(prev.livestock[activeEntKey].healthLog || [])];
      logs.push({
        id: crypto.randomUUID(),
        date: healthDate,
        description: healthDesc,
        cost: Number(healthCost || 0)
      });
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEntKey]: { ...prev.livestock[activeEntKey], healthLog: logs }
        }
      };
    });
    setIsHealthModalOpen(false);
    setHealthDesc(''); setHealthCost('');
  };

  const removeHealthEntry = (id) => {
    setFarm(prev => {
      if (!prev.livestock[activeEntKey]?.healthLog) return prev;
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEntKey]: {
            ...prev.livestock[activeEntKey],
            healthLog: prev.livestock[activeEntKey].healthLog.filter(h => h.id !== id)
          }
        }
      };
    });
  };

  // Filtered animals
  const filtered = useMemo(() => {
    return animals.filter(a => {
      const matchesSearch =
        !searchQ ||
        a.eartag.toLowerCase().includes(searchQ.toLowerCase()) ||
        (a.breed || '').toLowerCase().includes(searchQ.toLowerCase());
      const matchesSpecies = filterSpecies === 'All' || a.species === filterSpecies;
      const matchesStatus = filterStatus === 'All' || a.status === filterStatus;
      return matchesSearch && matchesSpecies && matchesStatus;
    });
  }, [animals, searchQ, filterSpecies, filterStatus]);

  // Summary counts
  const activeCounts = useMemo(() => {
    const counts = { total: 0, Sheep: 0, Goat: 0, Cattle: 0 };
    animals.forEach(a => {
      if (a.status === 'Active') {
        counts.total++;
        if (counts[a.species] !== undefined) counts[a.species]++;
      }
    });
    return counts;
  }, [animals]);

  const registerAnimal = () => {
    if (!regEartag.trim()) return;
    const exists = animals.some(a => a.eartag.toLowerCase() === regEartag.trim().toLowerCase());
    if (exists) {
      alert(`Eartag "${regEartag}" is already registered.`);
      return;
    }
    setFarm(prev => ({
      ...prev,
      animals: [
        ...(prev.animals || []),
        {
          id: crypto.randomUUID(),
          eartag: regEartag.trim().toUpperCase(),
          species: regSpecies,
          breed: regBreed,
          sex: regSex,
          dob: regDob,
          status: regStatus,
          notes: regNotes,
          registeredAt: new Date().toISOString()
        }
      ]
    }));
    setIsRegisterOpen(false);
    setRegEartag(''); setRegBreed(''); setRegDob(''); setRegNotes('');
    setRegSpecies('Sheep'); setRegSex('Female'); setRegStatus('Active');
  };

  const removeAnimal = (id) => {
    setFarm(prev => ({ ...prev, animals: (prev.animals || []).filter(a => a.id !== id) }));
  };

  const saveBirthRecord = () => {
    if (!birthDamTag.trim() || !birthOffspring) return;
    setFarm(prev => ({
      ...prev,
      birthRecords: [
        ...(prev.birthRecords || []),
        {
          id: crypto.randomUUID(),
          date: birthDate,
          species: birthSpecies,
          damEartag: birthDamTag.trim().toUpperCase(),
          sireEartag: birthSireTag.trim().toUpperCase() || '—',
          offspringCount: Number(birthOffspring),
          notes: birthNotes,
          recordedAt: new Date().toISOString()
        }
      ]
    }));
    setIsBirthOpen(false);
    setBirthDamTag(''); setBirthSireTag(''); setBirthOffspring('1'); setBirthNotes('');
    setBirthDate(new Date().toISOString().split('T')[0]);
    setBirthSpecies('Sheep');
  };

  const removeBirthRecord = (id) => {
    setFarm(prev => ({ ...prev, birthRecords: (prev.birthRecords || []).filter(r => r.id !== id) }));
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <PageHelp 
        title="Managing Your Animals" 
        description="Track individual eartags, record breeding events, and manage group-level health settings."
        steps={animalHelpSteps}
      />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl lg:text-3xl font-bold text-earth">Animal Register</h1>
          <p className="text-app-text-3 text-sm mt-1">Track every animal by eartag number.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsBirthOpen(true)}
            className="px-4 py-2 border-2 border-earth text-earth bg-white text-sm font-bold rounded-lg hover:bg-earth/5 transition-colors flex items-center gap-2"
          >
            <HeartPulse className="w-4 h-4" /> Record Birth
          </button>
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="px-4 py-2 bg-earth text-white text-sm font-bold rounded-lg hover:bg-earth-mid transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Register Animal
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Active', value: activeCounts.total, emoji: '🐾', color: 'bg-earth' },
          { label: 'Sheep', value: activeCounts.Sheep, emoji: '🐑', color: 'bg-[#1565C0]' },
          { label: 'Goats', value: activeCounts.Goat, emoji: '🐐', color: 'bg-[#6A1B9A]' },
          { label: 'Cattle', value: activeCounts.Cattle, emoji: '🐄', color: 'bg-[#BF360C]' },
        ].map(card => (
          <div key={card.label} className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
            <div className={`${card.color} px-4 py-2`}>
              <span className="text-xs font-bold text-white/80 uppercase tracking-wider">{card.label}</span>
            </div>
            <div className="p-4 flex items-center gap-3">
              <span className="text-3xl">{card.emoji}</span>
              <span className="font-mono font-bold text-3xl text-earth">{card.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Selector for Breed Groups and Health */}
      <div className="flex gap-2 p-1 bg-sand/20 rounded-xl border border-app-border w-fit">
        {['Sheep', 'Goat', 'Cattle'].map(ent => (
          <button
            key={ent}
            onClick={() => setActiveEnt(ent)}
            className={clsx(
              "px-6 py-2 rounded-lg text-sm font-bold transition-all",
              activeEnt === ent ? "bg-white text-earth shadow-sm" : "text-app-text-3 hover:text-earth"
            )}
          >
            {ent}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Breed Groups (Moved from Livestock) */}
        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden flex flex-col">
          <div className="bg-sand/30 p-5 border-b border-app-border flex justify-between items-center">
            <h3 className="font-playfair text-lg font-bold text-earth">{activeEnt} Breed Groups</h3>
            <button 
              onClick={addBreed}
              className="px-3 py-1.5 bg-earth text-white text-sm font-bold rounded shadow-sm hover:bg-earth-mid transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Breed
            </button>
          </div>
          <div className="p-6 flex-1 space-y-8 max-h-[500px] overflow-y-auto">
            {activeData.breeds.map((breed, idx) => (
              <div key={breed.id} className="p-5 border border-app-border rounded-xl bg-sand/10 relative group">
                {activeData.breeds.length > 1 && (
                  <button 
                    onClick={() => removeBreed(idx)}
                    className="absolute -top-3 -right-3 w-8 h-8 bg-white border border-app-border rounded-full flex items-center justify-center text-rust hover:bg-rust-lt transition-colors shadow-sm opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <div className="mb-4 text-app-text font-bold">
                  <input 
                    type="text" 
                    value={breed.name} 
                    onChange={e => updateBreed(idx, 'name', e.target.value)}
                    className="bg-transparent border-b-2 border-transparent hover:border-app-border focus:border-earth focus:outline-none text-lg w-full"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-app-text opacity-60 uppercase mb-1">Breeding Females</label>
                    <input type="number" value={breed.count} onChange={e => updateBreed(idx, 'count', e.target.value)} className="bg-white border rounded p-2 text-sm" />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-app-text opacity-60 uppercase mb-1">Repro Rate</label>
                    <input type="number" step="0.1" value={breed.reproRate} onChange={e => updateBreed(idx, 'reproRate', e.target.value)} className="bg-white border rounded p-2 text-sm" />
                  </div>
                </div>
              </div>
            ))}
            <div className="border-t border-app-border pt-6 grid grid-cols-2 gap-4 mt-8">
              <div className="flex flex-col">
                <label className="text-[10px] font-bold text-app-text opacity-60 uppercase mb-1">Survival Rate (%)</label>
                <div className="relative">
                  <input type="number" value={(activeData.survivalRate * 100).toFixed(0)} onChange={e => updateRate('survivalRate', e.target.value)} className="w-full bg-white border rounded p-2 text-sm pr-8" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-app-text-3 text-xs">%</span>
                </div>
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] font-bold text-app-text opacity-60 uppercase mb-1">Offtake Rate (%)</label>
                <div className="relative">
                  <input type="number" value={(activeData.offtakeRate * 100).toFixed(0)} onChange={e => updateRate('offtakeRate', e.target.value)} className="w-full bg-white border rounded p-2 text-sm pr-8" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-app-text-3 text-xs">%</span>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-earth/5 p-4 border-t border-app-border">
            <h4 className="text-[10px] font-bold text-app-text-3 uppercase tracking-wider mb-2">Calculated Projection</h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white p-2 rounded border border-app-border text-center">
                <div className="text-[10px] text-app-text-3">Offspring</div>
                <div className="font-bold text-earth text-sm">{Math.round(computedData.totalOffspring)}</div>
              </div>
              <div className="bg-white p-2 rounded border border-app-border text-center">
                <div className="text-[10px] text-app-text-3">Avail. Sale</div>
                <div className="font-bold text-earth text-sm">{Math.round(computedData.availableForSale)}</div>
              </div>
              <div className="bg-earth text-white p-2 rounded text-center">
                <div className="text-[10px] opacity-70">Sold/Yr</div>
                <div className="font-bold text-sm">{Math.round(computedData.animalsSold)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Health Log (Moved from Livestock) */}
        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden flex flex-col">
          <div className="bg-sand/30 p-5 border-b border-app-border flex justify-between items-center">
            <div>
              <h3 className="font-playfair text-lg font-bold text-earth">{activeEnt} Health & Vaccinations</h3>
              <p className="text-xs text-app-text-3 mt-1">Track treatments and vaccine costs.</p>
            </div>
            <button 
              onClick={() => setIsHealthModalOpen(true)}
              className="px-3 py-1.5 bg-earth-lt text-white text-sm font-bold rounded shadow-sm hover:bg-earth transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Entry
            </button>
          </div>
          <div className="flex-1 overflow-x-auto min-h-[250px] max-h-[500px]">
            {(!activeData.healthLog || activeData.healthLog.length === 0) ? (
              <div className="p-10 text-center text-app-text-3">
                <p>No health records for {activeEnt}.</p>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-sand/10 border-b border-app-border text-[10px] uppercase tracking-wider text-app-text-3">
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3 text-right">Cost</th>
                    <th className="px-6 py-3 w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-app-border text-sm">
                  {activeData.healthLog.map(h => (
                    <tr key={h.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-mono">{h.date}</td>
                      <td className="px-6 py-4 text-xs">{h.description}</td>
                      <td className="px-6 py-4 text-right font-mono text-xs font-bold text-earth">{h.cost > 0 ? fmt(h.cost) : '--'}</td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => removeHealthEntry(h.id)} className="text-rust hover:text-rust/70 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-app-text-3" />
          <input
            type="text"
            placeholder="Search eartag or breed in Individual Register…"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-sand/30 border border-app-border rounded-lg text-sm focus:outline-none focus:border-earth text-app-text"
          />
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-app-text-3 shrink-0" />
            <select
              value={filterSpecies}
              onChange={e => setFilterSpecies(e.target.value)}
              className="bg-sand/30 border border-app-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-earth text-app-text"
            >
              <option value="All">All Species</option>
              {SPECIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-sand/30 border border-app-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-earth text-app-text"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Animal Table */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
        <div className="bg-sand/30 px-6 py-4 border-b border-app-border flex items-center justify-between">
          <div>
            <h3 className="font-playfair text-lg font-bold text-earth flex items-center gap-2">
              <Tag className="w-5 h-5" /> Individual Animal Register
            </h3>
            <p className="text-xs text-app-text-3 mt-0.5">{filtered.length} of {animals.length} animals shown</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="p-16 text-center text-app-text-3">
              <Tag className="w-10 h-10 text-app-border mx-auto mb-3" />
              <p className="font-medium text-app-text-2">No individual animals registered yet.</p>
            </div>
          ) : (
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="bg-sand/10 border-b border-app-border text-xs uppercase tracking-wider text-app-text-3">
                  <th className="px-6 py-3 font-bold">Eartag</th>
                  <th className="px-6 py-3 font-bold">Species</th>
                  <th className="px-6 py-3 font-bold">Breed</th>
                  <th className="px-6 py-3 font-bold">Sex</th>
                  <th className="px-6 py-3 font-bold">Date of Birth</th>
                  <th className="px-6 py-3 font-bold">Status</th>
                  <th className="px-6 py-3 font-bold text-right">Age (est)</th>
                  <th className="px-6 py-3 w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border text-sm">
                {filtered.map(a => {
                  const birthDateObj = a.dob ? new Date(a.dob) : null;
                  const ageMonths = birthDateObj ? Math.floor((new Date() - birthDateObj) / (1000 * 60 * 60 * 24 * 30.44)) : null;
                  const ageDisplay = ageMonths !== null ? (ageMonths >= 12 ? `${(ageMonths/12).toFixed(1)} yr` : `${ageMonths} m`) : '—';
                  
                  return (
                  <tr key={a.id} className="hover:bg-sand/5 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-earth bg-earth/10 px-2 py-1 rounded text-xs tracking-widest">
                        {a.eartag}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-app-text">{a.species}</td>
                    <td className="px-6 py-4 text-app-text-2">{a.breed || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={clsx('px-2 py-0.5 rounded-full text-[10px] font-bold', SEX_STYLES[a.sex] || 'bg-gray-100 text-gray-700')}>
                        {a.sex}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-app-text-2 font-mono text-xs">{a.dob || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={clsx('px-2 py-0.5 rounded-full text-[10px] font-bold', STATUS_STYLES[a.status] || 'bg-gray-100 text-gray-600')}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-xs text-app-text-3">{ageDisplay}</td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => removeAnimal(a.id)} className="text-rust hover:text-rust/70 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Birth Records Section */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
        <div className="bg-sand/30 px-6 py-4 border-b border-app-border flex items-center justify-between">
          <div>
            <h3 className="font-playfair text-lg font-bold text-earth flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-rose-500" /> Birth & Breeding Records
            </h3>
          </div>
          <button
            onClick={() => setIsBirthOpen(true)}
            className="px-3 py-1.5 border-2 border-rose-400 text-rose-600 bg-white text-sm font-bold rounded-lg hover:bg-rose-50 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Record Birth
          </button>
        </div>
        <div className="overflow-x-auto">
          {birthRecords.length === 0 ? (
            <div className="p-14 text-center text-app-text-3">
              <p>No birth records yet.</p>
            </div>
          ) : (
            <table className="w-full text-left min-w-[650px]">
              <thead>
                <tr className="bg-sand/10 border-b border-app-border text-xs uppercase tracking-wider text-app-text-3">
                  <th className="px-6 py-3 font-bold">Date</th>
                  <th className="px-6 py-3 font-bold">Species</th>
                  <th className="px-6 py-3 font-bold">Dam</th>
                  <th className="px-6 py-3 font-bold">Sire</th>
                  <th className="px-6 py-3 font-bold text-right">Offspring</th>
                  <th className="px-6 py-3 w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border text-sm">
                {[...birthRecords].sort((a, b) => b.date.localeCompare(a.date)).map(r => (
                  <tr key={r.id} className="hover:bg-sand/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-app-text-2">{r.date}</td>
                    <td className="px-6 py-4 text-xs">{r.species}</td>
                    <td className="px-6 py-4 font-mono font-bold text-rose-700 text-xs">{r.damEartag}</td>
                    <td className="px-6 py-4 font-mono text-app-text-2 text-xs">{r.sireEartag}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-earth">{r.offspringCount}</td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => removeBirthRecord(r.id)} className="text-rust hover:text-rust/70 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} title="Register Animal">
        <div className="space-y-1">
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Eartag Number *" value={regEartag} onChange={e => setRegEartag(e.target.value)} placeholder="e.g. A001" hint="Must be unique" />
            <SelectField label="Species" value={regSpecies} onChange={e => setRegSpecies(e.target.value)} options={SPECIES} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Breed" value={regBreed} onChange={e => setRegBreed(e.target.value)} placeholder="e.g. Dorper" />
            <InputField label="Date of Birth" type="date" value={regDob} onChange={e => setRegDob(e.target.value)} />
          </div>
          <div className="flex flex-col mb-4">
            <label className="text-xs font-bold text-app-text mb-2 uppercase tracking-wider">Sex</label>
            <div className="flex gap-4">
              {['Female', 'Male'].map(sex => (
                <label key={sex} className={clsx(
                  'flex-1 border-2 rounded-lg py-2.5 text-center cursor-pointer font-bold text-sm transition-all',
                  regSex === sex ? 'border-earth bg-earth/10 text-earth' : 'border-app-border text-app-text-2 hover:border-earth/40'
                )}>
                  <input type="radio" name="sex" value={sex} checked={regSex === sex} onChange={() => setRegSex(sex)} className="sr-only" />
                  {sex === 'Female' ? '♀ Female' : '♂ Male'}
                </label>
              ))}
            </div>
          </div>
          <SelectField label="Status" value={regStatus} onChange={e => setRegStatus(e.target.value)} options={STATUSES} />
          <InputField label="Notes" value={regNotes} onChange={e => setRegNotes(e.target.value)} placeholder="Optional notes…" />
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setIsRegisterOpen(false)} className="px-4 py-2 text-sm font-bold text-app-text-2">Cancel</button>
            <button onClick={registerAnimal} className="px-6 py-2 bg-earth text-white text-sm font-bold rounded-lg shadow-sm hover:bg-earth-mid transition-colors">
              Register
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isBirthOpen} onClose={() => setIsBirthOpen(false)} title="Record Birth Event">
        <div className="space-y-1">
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Date *" type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} />
            <SelectField label="Species" value={birthSpecies} onChange={e => setBirthSpecies(e.target.value)} options={SPECIES} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Dam Eartag *" value={birthDamTag} onChange={e => setBirthDamTag(e.target.value)} placeholder="e.g. A001" />
            <InputField label="Sire Eartag" value={birthSireTag} onChange={e => setBirthSireTag(e.target.value)} placeholder="e.g. B002" />
          </div>
          <InputField label="Offspring Born *" type="number" value={birthOffspring} onChange={e => setBirthOffspring(e.target.value)} />
          <InputField label="Notes" value={birthNotes} onChange={e => setBirthNotes(e.target.value)} placeholder="Optional…" />
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setIsBirthOpen(false)} className="px-4 py-2 text-sm font-bold text-app-text-2">Cancel</button>
            <button onClick={saveBirthRecord} className="px-6 py-2 bg-rose-600 text-white text-sm font-bold rounded-lg shadow-sm hover:bg-rose-700 transition-colors">
              Save Record
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isHealthModalOpen} onClose={() => setIsHealthModalOpen(false)} title={`Add ${activeEnt} Health Entry`}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
             <div className="flex flex-col">
                <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">Date</label>
                <input type="date" value={healthDate} onChange={e => setHealthDate(e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm" />
             </div>
             <div className="flex flex-col">
                <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">Cost</label>
                <div className="relative">
                   <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3 text-xs">N$</span>
                   <input type="number" value={healthCost} onChange={e => setHealthCost(e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg pl-10 pr-4 py-3 text-sm font-mono" />
                </div>
             </div>
          </div>
          <div className="flex flex-col">
             <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">Description</label>
             <input type="text" value={healthDesc} onChange={e => setHealthDesc(e.target.value)} placeholder="e.g. Vaccination, Deworming..." className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm" />
          </div>
          <div className="mt-8 flex justify-end gap-3">
            <button onClick={() => setIsHealthModalOpen(false)} className="px-4 py-2 text-sm font-bold text-app-text-2">Cancel</button>
            <button onClick={saveHealthEntry} className="px-6 py-2 bg-earth text-white text-sm font-bold rounded-lg shadow-sm">Save Entry</button>
          </div>
        </div>
      </Modal>

    </div>
  );
}

