import React, { useState } from 'react';
import { useFarm } from '../context/FarmContext';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { fmt, fmtNum, ENTERPRISE_EMOJIS } from '../lib/formatters';
import { Tags, Plus, Trash2, Calendar, Scale, Coins } from 'lucide-react';

const InputLabel = ({ children }) => (
  <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider block">{children}</label>
);

export default function Sales() {
  const { farm, setFarm } = useFarm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Modal state
  const [sDate, setSDate] = useState(new Date().toISOString().split('T')[0]);
  const [sType, setSType] = useState('auction');
  const [sEnt, setSEnt] = useState('sheep');
  const [sBuyer, setSBuyer] = useState('');
  const [sHead, setSHead] = useState('');
  const [sWt, setSWt] = useState('');
  const [sPrice, setSPrice] = useState('');
  const [sNotes, setSNotes] = useState('');

  const liveTotal = Number(sHead || 0) * Number(sWt || 0) * Number(sPrice || 0);

  const stats = (farm.sales || []).reduce((acc, sale) => {
    acc.revenue += (sale.totalAmount || 0);
    acc.head += (sale.headCount || 0);
    return acc;
  }, { revenue: 0, head: 0 });

  const revPerHead = stats.head ? stats.revenue / stats.head : 0;

  const handleSave = () => {
    if (!sDate || !sHead || !sWt || !sPrice) return;
    
    const head = Number(sHead);
    const wt = Number(sWt);
    const price = Number(sPrice);
    
    if (isNaN(head) || isNaN(wt) || isNaN(price)) {
      console.error("Invalid numeric input in sales");
      return;
    }

    setFarm(prev => {
      const sales = [...(prev.sales || [])];
      sales.unshift({
        id: crypto.randomUUID(),
        date: sDate,
        enterprise: sEnt,
        saleType: sType,
        buyer: sBuyer,
        headCount: head,
        avgWeightKg: wt,
        pricePerKg: price,
        totalAmount: liveTotal,
        notes: sNotes
      });
      return { ...prev, sales };
    });

    setIsModalOpen(false);
    // Reset defaults
    setSHead('');
    setSWt('');
    setSPrice('');
    setSBuyer('');
    setSNotes('');
  };

  const removeSale = (id) => {
    if(confirm("Are you sure you want to delete this sale record?")) {
      setFarm(prev => {
        const next = { ...prev };
        next.sales = (next.sales || []).filter(s => s.id !== id);
        return next;
      });
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Total Sales Revenue" value={fmt(stats.revenue)} variant="green" />
        <StatCard title="Animals Sold" value={fmtNum(stats.head)} variant="blue" subtitle="Recorded here" />
        <StatCard title="Average Rev / Head" value={fmt(revPerHead)} variant="gold" />
      </div>

      <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden flex flex-col">
        <div className="bg-sand/30 p-5 border-b border-app-border flex justify-between items-center flex-wrap gap-4">
          <div>
            <h3 className="font-playfair text-lg font-bold text-earth flex items-center gap-2">
              <Tags className="w-5 h-5" /> Sales Register
            </h3>
            <p className="text-sm text-app-text-3 mt-1">Record actual sales events (auctions, private, abattoir).</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-earth text-white text-sm font-bold rounded-lg shadow-sm hover:bg-earth-mid transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Record Sale
          </button>
        </div>

        {(!farm.sales || farm.sales.length === 0) ? (
          <EmptyState 
            icon={Tags}
            title="No sales recorded yet"
            description="Record every actual sale event here. This replaces your pocket notebook and builds a clear history of your income."
            action={
              <button 
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-2 border-2 border-earth text-earth bg-white text-sm font-bold rounded-lg shadow-sm hover:bg-earth/5 transition-colors"
              >
                Record Your First Sale
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left min-w-[800px]">
              <thead>
                <tr className="bg-white border-b border-app-border text-[10px] lg:text-xs uppercase tracking-wider text-app-text-3">
                  <th className="px-4 lg:px-6 py-4 font-bold">Date</th>
                  <th className="px-4 lg:px-6 py-4 font-bold">Ent</th>
                  <th className="px-4 lg:px-6 py-4 font-bold">Type</th>
                  <th className="px-4 lg:px-6 py-4 font-bold">Buyer</th>
                  <th className="px-4 lg:px-6 py-4 font-bold text-right">Head</th>
                  <th className="px-4 lg:px-6 py-4 font-bold text-right">Avg Wt</th>
                  <th className="px-4 lg:px-6 py-4 font-bold text-right">Price/kg</th>
                  <th className="px-4 lg:px-6 py-4 font-bold text-right text-earth">Total</th>
                  <th className="px-4 lg:px-6 py-4 font-bold text-center w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border text-xs lg:text-sm">
                {farm.sales.map(sale => (
                  <tr key={sale.id} className="hover:bg-sand/5">
                    <td className="px-4 lg:px-6 py-4 text-app-text font-medium whitespace-nowrap">
                      {new Date(sale.date).toLocaleDateString('en-NA', { day: 'numeric', month: 'short'})}
                    </td>
                    <td className="px-4 lg:px-6 py-4"><Badge enterprise={sale.enterprise} /></td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] lg:text-xs font-bold bg-sand/50 text-app-text-2 capitalize">
                        {sale.saleType === 'auction' ? '🔨' : sale.saleType === 'private' ? '🤝' : '🏭'} {sale.saleType}
                      </span>
                    </td>
                    <td className="px-4 lg:px-6 py-4">
                      <div className="font-bold text-app-text truncate max-w-[120px] lg:max-w-[200px]">{sale.buyer || '—'}</div>
                    </td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text">{fmtNum(sale.headCount)}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text">{sale.avgWeightKg?.toFixed(1) || '—'}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text">{sale.pricePerKg ? fmt(sale.pricePerKg) : '—'}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-earth">{fmt(sale.totalAmount)}</td>
                    <td className="px-4 lg:px-6 py-4 text-center">
                      <button 
                        onClick={() => removeSale(sale.id)}
                        className="p-1.5 text-rust/70 hover:text-rust hover:bg-rust-lt rounded-lg transition-colors inline-flex"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record New Sale">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <InputLabel>Sale Date</InputLabel>
              <input
                type="date"
                value={sDate}
                onChange={e => setSDate(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text font-mono"
              />
            </div>
            <div>
              <InputLabel>Sale Type</InputLabel>
              <select
                value={sType}
                onChange={e => setSType(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
              >
                <option value="auction">🔨 Auction</option>
                <option value="private">🤝 Private Sale</option>
                <option value="abattoir">🏭 Abattoir Direct</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
              <InputLabel>Enterprise</InputLabel>
              <select
                value={sEnt}
                onChange={e => setSEnt(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text capitalize"
              >
                <option value="sheep">🐑 Sheep</option>
                <option value="goat">🐐 Goats</option>
                <option value="cattle">🐄 Cattle</option>
              </select>
            </div>
            <div>
              <InputLabel>Buyer Name <span className="text-app-text-3 font-normal normal-case">(Optional)</span></InputLabel>
              <input
                type="text"
                value={sBuyer}
                onChange={e => setSBuyer(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
                placeholder="e.g. Agra Windhoek"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
             <div>
              <InputLabel>Head</InputLabel>
              <input
                type="number"
                value={sHead}
                min="1"
                inputMode="numeric"
                onChange={e => setSHead(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text font-mono"
              />
            </div>
            <div>
              <InputLabel>kg/head</InputLabel>
              <input
                type="number"
                value={sWt}
                step="0.1"
                inputMode="decimal"
                onChange={e => setSWt(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text font-mono"
              />
            </div>
            <div>
              <InputLabel>N$ / kg</InputLabel>
              <input
                type="number"
                value={sPrice}
                step="0.01"
                inputMode="decimal"
                onChange={e => setSPrice(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text font-mono"
              />
            </div>
          </div>

          <div>
             <InputLabel>Sale Notes <span className="text-app-text-3 font-normal normal-case">(Optional)</span></InputLabel>
              <input
                type="text"
                value={sNotes}
                onChange={e => setSNotes(e.target.value)}
                className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text"
                placeholder="e.g. Lot 14A, Grade A weaners"
              />
          </div>

          <div className="bg-earth rounded-xl p-5 text-white flex flex-col items-center justify-center mt-6 shadow-md relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-10">
              <Coins className="w-24 h-24" />
            </div>
            <span className="text-earth-lt font-bold text-[11px] tracking-widest uppercase mb-2 z-10">Calculated Total</span>
            <div className="font-mono text-3xl font-bold z-10 flex items-center justify-center w-full">
              {liveTotal > 0 ? (
                <span>{fmt(liveTotal)}</span>
              ) : (
                <span className="opacity-50 text-xl font-sans font-normal italic">Enter values above...</span>
              )}
            </div>
            {liveTotal > 0 && (
              <div className="text-xs text-earth-lt mt-3 font-mono opacity-80 z-10">
                {sHead} head × {sWt}kg × N${sPrice}
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-bold text-app-text-2 hover:bg-sand/50 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={!sDate || !sHead || !sWt || !sPrice}
              className="px-6 py-2 bg-earth text-white text-sm font-bold rounded-lg shadow-sm hover:bg-earth-mid transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Sale
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
