import React, { useState } from 'react';
import { useFarm } from '../context/FarmContext';
import Badge from '../components/ui/Badge';
import { fmt, fmtNum } from '../lib/formatters';
import { Trash2, Plus, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import Modal from '../components/ui/Modal';
import PageHelp from '../components/ui/PageHelp';

const InputField = ({ label, value, onChange, type = "number", hint, prefix, suffix, min, max, step }) => (
  <div className="flex flex-col mb-4">
    <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">{label}</label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3 text-sm">{prefix}</span>}
      <input
        type={type}
        value={value ?? ''}
        onChange={onChange}
        min={min}
        max={max}
        step={step}
        inputMode={type === 'number' ? 'decimal' : undefined}
        className={clsx(
          "w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text",
          prefix && "pl-10",
          suffix && "pr-10",
          type === 'number' && "font-mono"
        )}
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-app-text-3 font-mono text-sm">{suffix}</span>}
    </div>
    {hint && <span className="text-[10px] lg:text-[11px] text-app-text-3 mt-1.5 leading-tight">{hint}</span>}
  </div>
);

export default function Livestock() {
  const { farm, setFarm, computed } = useFarm();
  const [activeEnt, setActiveEnt] = useState('sheep');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const livestockHelpSteps = [
    { title: "Select Enterprise", content: "Switch between Sheep, Goat, and Cattle using the tabs at the top." },
    { title: "Set Direct Costs", content: "Input your annual estimates for feed, vet, and labour to calculate your margins." },
    { title: "Secondary Income", content: "Add products like wool, mohair, or milk to track total enterprise revenue." }
  ];
  
  // Modal State
  const [newProdName, setNewProdName] = useState('');
  const [newProdUnit, setNewProdUnit] = useState('kg');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdQty, setNewProdQty] = useState('');

  // Purchase Modal State
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [purchaseDesc, setPurchaseDesc] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [purchaseCount, setPurchaseCount] = useState('');
  const [purchaseValue, setPurchaseValue] = useState('');

  const activeData = farm.livestock[activeEnt] || {};
  const computedData = computed[activeEnt] || {};

  const handleEntChange = (ent) => {
    setActiveEnt(ent);
  };

  const updateCost = (field, value) => {
    const newVal = value === '' ? '' : Number(value);
    setFarm(prev => {
      if (!prev.livestock[activeEnt]?.costs) return prev;
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEnt]: {
            ...prev.livestock[activeEnt],
            costs: {
              ...prev.livestock[activeEnt].costs,
              [field]: newVal
            }
          }
        }
      };
    });
  };

  const saveProduct = () => {
    if (!newProdName || !newProdPrice || !newProdQty) return;
    
    setFarm(prev => {
      if (!prev.livestock[activeEnt]) return prev;
      const products = [...(prev.livestock[activeEnt].additionalProducts || [])];
      products.push({
        id: crypto.randomUUID(),
        name: newProdName,
        unit: newProdUnit,
        unitPrice: Number(newProdPrice),
        quantity: Number(newProdQty)
      });

      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEnt]: {
            ...prev.livestock[activeEnt],
            additionalProducts: products
          }
        }
      };
    });
    
    setIsModalOpen(false);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdQty('');
  };

  const removeProduct = (id) => {
    setFarm(prev => {
      if (!prev.livestock[activeEnt]?.additionalProducts) return prev;
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEnt]: {
            ...prev.livestock[activeEnt],
            additionalProducts: prev.livestock[activeEnt].additionalProducts.filter(p => p.id !== id)
          }
        }
      };
    });
  };

  const savePurchase = () => {
    if (!purchaseDesc || !purchaseCount || !purchaseValue) return;
    setFarm(prev => {
      if (!prev.livestock[activeEnt]) return prev;
      const purchases = [...(prev.livestock[activeEnt].purchases || [])];
      purchases.push({
        id: crypto.randomUUID(),
        date: purchaseDate,
        description: purchaseDesc,
        count: Number(purchaseCount),
        totalValue: Number(purchaseValue)
      });

      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEnt]: {
            ...prev.livestock[activeEnt],
            purchases
          }
        }
      };
    });
    setIsPurchaseModalOpen(false);
    setPurchaseDesc('');
    setPurchaseCount('');
    setPurchaseValue('');
  };

  const removePurchase = (id) => {
    setFarm(prev => {
      if (!prev.livestock[activeEnt]?.purchases) return prev;
      return {
        ...prev,
        livestock: {
          ...prev.livestock,
          [activeEnt]: {
            ...prev.livestock[activeEnt],
            purchases: prev.livestock[activeEnt].purchases.filter(p => p.id !== id)
          }
        }
      };
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <PageHelp 
        title="Livestock Setup" 
        description="Configure your enterprise-specific costs, purchases, and secondary products."
        steps={livestockHelpSteps}
      />
      {/* Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        {['sheep', 'goat', 'cattle'].map(ent => (
          <button
            key={ent}
            onClick={() => handleEntChange(ent)}
            className={clsx(
              "py-3 lg:py-4 px-4 rounded-xl border-2 transition-all duration-200 font-bold capitalize text-base lg:text-lg flex items-center justify-center gap-3",
              activeEnt === ent 
                ? ent === 'sheep' ? 'bg-[#1565C0] text-white border-[#1565C0]' :
                  ent === 'goat'  ? 'bg-[#6A1B9A] text-white border-[#6A1B9A]' :
                                    'bg-[#BF360C] text-white border-[#BF360C]'
                : "bg-white text-app-text-2 border-app-border hover:border-earth-lt"
            )}
          >
            <span className="text-xl lg:text-2xl">{ent === 'sheep' ? '🐑' : ent === 'goat' ? '🐐' : '🐄'}</span>
            <span className="truncate">{ent}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Purchases */}
        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden flex flex-col">
          <div className="bg-sand/30 p-5 border-b border-app-border flex justify-between items-center">
            <div>
              <h3 className="font-playfair text-lg font-bold text-earth">Livestock Purchases</h3>
              <p className="text-sm text-app-text-3 mt-1">Record new animals bought this season.</p>
            </div>
            <button 
              onClick={() => setIsPurchaseModalOpen(true)}
              className="px-3 py-1.5 bg-earth text-white text-sm font-bold rounded shadow-sm hover:bg-earth-mid transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Record Purchase
            </button>
          </div>
          <div className="flex-1 overflow-x-auto min-h-[200px]">
            {(!activeData.purchases || activeData.purchases.length === 0) ? (
              <div className="p-10 text-center text-app-text-3">
                <p>No purchases recorded.</p>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-sand/10 border-b border-app-border text-xs uppercase tracking-wider text-app-text-3">
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3 text-right">Head</th>
                    <th className="px-6 py-3 text-right">Value</th>
                    <th className="px-6 py-3 w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-app-border text-sm">
                  {activeData.purchases.map(p => (
                    <tr key={p.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{p.date}</td>
                      <td className="px-6 py-4">{p.description}</td>
                      <td className="px-6 py-4 text-right font-mono">{p.count}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-rust">{fmt(p.totalValue)}</td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => removePurchase(p.id)} className="text-rust hover:text-rust/70"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Direct Costs */}
        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden flex flex-col">
          <div className="bg-sand/30 p-5 border-b border-app-border">
            <h3 className="font-playfair text-lg font-bold text-earth">Direct Enterprise Costs</h3>
            <p className="text-sm text-app-text-3 mt-1">Estimates for the year.</p>
          </div>
          <div className="p-6 flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
              <InputField 
                label="Feed & Licks" 
                value={activeData.costs.feed} 
                onChange={e => updateCost('feed', e.target.value)}
                prefix="N$"
              />
              <InputField 
                label="Vet & Health" 
                value={activeData.costs.vet} 
                onChange={e => updateCost('vet', e.target.value)}
                prefix="N$"
              />
              <InputField 
                label="Shearing / Clipping" 
                value={activeData.costs.shearing} 
                onChange={e => updateCost('shearing', e.target.value)}
                prefix="N$"
              />
              <InputField 
                label="Specific Labour" 
                value={activeData.costs.labour} 
                onChange={e => updateCost('labour', e.target.value)}
                prefix="N$"
              />
              <InputField 
                label="Dipping & Dosing" 
                value={activeData.costs.dipping} 
                onChange={e => updateCost('dipping', e.target.value)}
                prefix="N$"
              />
              <InputField 
                label="Other" 
                value={activeData.costs.other} 
                onChange={e => updateCost('other', e.target.value)}
                prefix="N$"
              />
            </div>
          </div>
          
          <div className="bg-gold-pale/30 border-t-2 border-gold p-6 flex justify-between items-center">
            <span className="font-bold text-app-text uppercase tracking-widest text-sm">Total Direct Costs</span>
            <span className="font-mono font-bold text-rust text-2xl">{fmt(computedData.directCosts)}</span>
          </div>
        </div>
      </div>

      {/* Additional Products */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
        <div className="bg-sand/30 p-5 border-b border-app-border flex justify-between items-center">
          <div>
            <h3 className="font-playfair text-lg font-bold text-earth">Additional Products</h3>
            <p className="text-sm text-app-text-3 mt-1">Secondary income like wool, mohair, or milk.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-3 py-1.5 border-2 border-earth text-earth bg-white text-sm font-bold rounded shadow-sm hover:bg-earth/5 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
        
        {(!activeData.additionalProducts || activeData.additionalProducts.length === 0) ? (
          <div className="p-12 text-center text-app-text-3 flex flex-col items-center">
            <AlertCircle className="w-8 h-8 text-app-border mb-3" />
            <p className="font-medium text-app-text-2">Primary income is from meat sales.</p>
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left min-w-[600px]">
              <thead>
                <tr className="bg-sand/10 border-b border-app-border text-[10px] lg:text-xs uppercase tracking-wider text-app-text-3">
                  <th className="px-4 lg:px-6 py-3 font-bold">Product</th>
                  <th className="px-4 lg:px-6 py-3 font-bold text-right">Price</th>
                  <th className="px-4 lg:px-6 py-3 font-bold text-right">Qty</th>
                  <th className="px-4 lg:px-6 py-3 font-bold text-right">Revenue</th>
                  <th className="px-4 lg:px-6 py-3 font-bold text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border text-xs lg:text-sm">
                {activeData.additionalProducts.map(prod => (
                  <tr key={prod.id} className="hover:bg-sand/5">
                    <td className="px-4 lg:px-6 py-4 font-bold text-app-text">{prod.name}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono">{fmt(prod.unitPrice)}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono">{fmtNum(prod.quantity)}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-earth">{fmt(prod.unitPrice * prod.quantity)}</td>
                    <td className="px-4 lg:px-6 py-4 text-center">
                      <button onClick={() => removeProduct(prod.id)} className="p-2 text-rust hover:bg-rust-lt rounded-lg transition-colors inline-flex"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Product">
        <div className="space-y-4">
          <InputField label="Name" value={newProdName} onChange={e => setNewProdName(e.target.value)} type="text" />
          <div className="flex flex-col mb-4">
            <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">Unit</label>
            <select value={newProdUnit} onChange={e => setNewProdUnit(e.target.value)} className="w-full bg-sand/30 border border-app-border rounded-lg px-3 py-2 text-sm text-app-text">
              <option value="kg">kg</option>
              <option value="head">head</option>
              <option value="litre">litres</option>
              <option value="unit">units</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Price" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} prefix="N$" />
            <InputField label="Qty" value={newProdQty} onChange={e => setNewProdQty(e.target.value)} />
          </div>
          <div className="mt-8 flex justify-end gap-3">
            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-app-text-2">Cancel</button>
            <button onClick={saveProduct} className="px-6 py-2 bg-earth text-white text-sm font-bold rounded-lg shadow-sm">Save Product</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isPurchaseModalOpen} onClose={() => setIsPurchaseModalOpen(false)} title="Record Purchase">
        <div className="space-y-4">
          <InputField label="Date" type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} />
          <InputField label="Description" type="text" value={purchaseDesc} onChange={e => setPurchaseDesc(e.target.value)} />
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Head" type="number" value={purchaseCount} onChange={e => setPurchaseCount(e.target.value)} />
            <InputField label="Value" type="number" prefix="N$" value={purchaseValue} onChange={e => setPurchaseValue(e.target.value)} />
          </div>
          <div className="mt-8 flex justify-end gap-3">
            <button onClick={() => setIsPurchaseModalOpen(false)} className="px-4 py-2 text-sm font-bold text-app-text-2">Cancel</button>
            <button onClick={savePurchase} className="px-6 py-2 bg-earth text-white text-sm font-bold rounded-lg shadow-sm">Save Purchase</button>
          </div>
        </div>
      </Modal>

    </div>
  );
}

