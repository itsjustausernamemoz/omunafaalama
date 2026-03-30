import React, { useState, useMemo } from 'react';
import { useFarm } from '../context/FarmContext';
import StatCard from '../components/ui/StatCard';
import { fmt } from '../lib/formatters';
import { clsx } from 'clsx';
import { AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Cashflow() {
  const { farm } = useFarm();
  const [activeMonth, setActiveMonth] = useState('Jan');

  // Calculate annual data by mapping months and aggregating farm state
  const annualData = useMemo(() => {
    return MONTHS.map((monthName, mIdx) => {
      // 1. Receipts: Pull from farm.sales for this month
      const monthSales = farm.sales.filter(s => {
        const d = new Date(s.date);
        return d.getMonth() === mIdx;
      });
      
      const receipts = {
        sheep: monthSales.filter(s => s.enterprise === 'sheep').reduce((a, b) => a + (b.totalAmount || 0), 0),
        goat: monthSales.filter(s => s.enterprise === 'goat').reduce((a, b) => a + (b.totalAmount || 0), 0),
        cattle: monthSales.filter(s => s.enterprise === 'cattle').reduce((a, b) => a + (b.totalAmount || 0), 0),
        other: 0 
      };

      // 2. Payments: Distribute annual costs evenly across 12 months
      const getMonthlyCost = (ent, field) => (farm.livestock[ent]?.costs[field] || 0) / 12;
      
      const totalMonthlyFeed = ['sheep', 'goat', 'cattle'].reduce((a, e) => a + getMonthlyCost(e, 'feed'), 0);
      const totalMonthlyHealth = ['sheep', 'goat', 'cattle'].reduce((a, e) => a + getMonthlyCost(e, 'vet'), 0) + 
                               ['sheep', 'goat', 'cattle'].reduce((a, e) => a + getMonthlyCost(e, 'dipping'), 0);
      const totalMonthlyLabour = ['sheep', 'goat', 'cattle'].reduce((a, e) => a + getMonthlyCost(e, 'labour'), 0);
      const totalMonthlyFixed = (farm.sharedCosts.insurance + farm.sharedCosts.land + farm.sharedCosts.admin) / 12;
      const totalMonthlyOps = (farm.sharedCosts.vehicle) / 12;

      const payments = {
        feed: totalMonthlyFeed,
        health: totalMonthlyHealth,
        labour: totalMonthlyLabour,
        fixed: totalMonthlyFixed,
        operations: totalMonthlyOps,
        capital: 0
      };

      const rTotal = Object.values(receipts).reduce((a, b) => a + b, 0);
      const pTotal = Object.values(payments).reduce((a, b) => a + b, 0);
      const net = rTotal - pTotal;

      return { 
        month: monthName, 
        receipts, 
        payments, 
        rTotal, 
        pTotal, 
        net 
      };
    });
  }, [farm]);

  // Calculate running balances
  const dataWithBalance = useMemo(() => {
    let balance = 0;
    return annualData.map(m => {
      balance += m.net;
      return { ...m, balance };
    });
  }, [annualData]);

  const activeData = dataWithBalance.find(d => d.month === activeMonth) || dataWithBalance[0];
  const totalReceipts = dataWithBalance.reduce((a, b) => a + b.rTotal, 0);
  const totalPayments = dataWithBalance.reduce((a, b) => a + b.pTotal, 0);
  const deficitCount = dataWithBalance.filter(d => d.balance < 0).length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Annual Receipts" value={fmt(totalReceipts)} variant="green" />
        <StatCard title="Total Annual Payments" value={fmt(totalPayments)} variant="rust" />
        <StatCard 
          title="Projected Year-End Net" 
          value={fmt(totalReceipts - totalPayments)} 
          variant={totalReceipts - totalPayments >= 0 ? 'blue' : 'rust'} 
        />
        <StatCard 
          title="Risk Indicators" 
          value={deficitCount.toString()} 
          variant={deficitCount > 0 ? 'rust' : 'green'} 
          subtitle="Months with negative balance"
        />
      </div>

      {/* Month Selector */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm p-4 flex gap-2 overflow-x-auto no-scrollbar">
        {dataWithBalance.map(d => (
          <button
            key={d.month}
            onClick={() => setActiveMonth(d.month)}
            className={clsx(
              "flex-1 min-w-[70px] py-3 px-2 rounded-lg font-bold text-sm transition-all duration-200 border-2 relative flex flex-col items-center justify-center gap-1",
              activeMonth === d.month 
                ? "bg-earth text-white border-earth shadow-md" 
                : d.balance < 0 
                  ? "bg-white text-rust border-rust-lt hover:border-rust"
                  : "bg-sand/30 text-app-text-2 border-transparent hover:border-earth-lt"
            )}
          >
            {d.month}
            {d.balance < 0 && <AlertTriangle className="w-3.5 h-3.5" />}
          </button>
        ))}
      </div>

      {/* Active Month Read-Only Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Receipts */}
        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden flex flex-col border-l-4 border-l-[#2E7D32]">
          <div className="bg-sand/20 p-5 border-b border-app-border">
            <h3 className="font-playfair text-lg font-bold text-earth flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#2E7D32]" /> Monthly Receipts (Actual)
            </h3>
            <p className="text-[10px] text-app-text-3 uppercase mt-1">Aggregated from Sales Register</p>
          </div>
          <div className="p-6 flex-1 bg-sand/5 space-y-4">
            {Object.entries(activeData.receipts).map(([cat, val]) => (
              <div key={cat} className="flex justify-between items-center py-2 border-b border-app-border/50">
                <span className="text-sm font-bold text-app-text-2 capitalize">{cat} Sales</span>
                <span className="font-mono text-sm text-app-text">{fmt(val)}</span>
              </div>
            ))}
          </div>
          <div className="bg-[#2E7D32] p-5 flex justify-between items-center text-white">
            <span className="font-bold uppercase tracking-widest text-sm text-[#A5D6A7]">Total Cash In</span>
            <span className="font-mono font-bold text-2xl">{fmt(activeData.rTotal)}</span>
          </div>
        </div>

        {/* Payments */}
        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden flex flex-col border-l-4 border-l-rust">
          <div className="bg-sand/20 p-5 border-b border-app-border">
            <h3 className="font-playfair text-lg font-bold text-earth flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rust" /> Monthly Payments (Proj.)
            </h3>
            <p className="text-[10px] text-app-text-3 uppercase mt-1">Allocated from Annual Expenses</p>
          </div>
          <div className="p-6 flex-1 bg-sand/5 space-y-4">
            {Object.entries(activeData.payments).map(([cat, val]) => (
              <div key={cat} className="flex justify-between items-center py-2 border-b border-app-border/50">
                <span className="text-sm font-bold text-app-text-2 capitalize">{cat}</span>
                <span className="font-mono text-sm text-app-text">{fmt(val)}</span>
              </div>
            ))}
          </div>
          <div className="bg-rust p-5 flex justify-between items-center text-white">
            <span className="font-bold uppercase tracking-widest text-sm text-rust-lt">Total Cash Out</span>
            <span className="font-mono font-bold text-2xl">{fmt(activeData.pTotal)}</span>
          </div>
        </div>
      </div>

      {/* Monthly Position Alert */}
      <div className={clsx(
        "rounded-xl border p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm",
        activeData.balance >= 0 ? "bg-earth-lt/10 border-earth-lt" : "bg-rust-lt border-rust"
      )}>
        <div className="flex items-center gap-4">
          <div className={clsx(
            "w-12 h-12 rounded-full flex items-center justify-center",
            activeData.balance >= 0 ? "bg-earth-lt text-white" : "bg-rust text-white"
          )}>
            {activeData.balance >= 0 ? <TrendingUp className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="font-playfair text-xl font-bold text-app-text mb-1">
              End of {activeMonth} Position
            </h4>
            <p className={clsx("text-sm font-medium", activeData.balance >= 0 ? "text-earth-mid" : "text-rust")}>
              {activeData.balance >= 0 
                ? "Cashflow is positive based on projected expenses and actual sales." 
                : "Deficit warning. Sales for this month do not cover allocated monthly expenses."}
            </p>
          </div>
        </div>
        
        <div className="flex gap-4 lg:gap-8 text-right bg-white p-3 lg:p-4 rounded-lg shadow-sm w-full lg:w-auto overflow-x-auto no-scrollbar">
          <div className="flex-1 lg:flex-none">
            <div className="text-[10px] lg:text-[11px] font-bold text-app-text-3 uppercase tracking-wider mb-1 whitespace-nowrap">Net Flow</div>
            <div className={clsx("font-mono text-base lg:text-lg font-bold", activeData.net >= 0 ? "text-earth" : "text-rust")}>
              {fmt(activeData.net)}
            </div>
          </div>
          <div className="pl-4 lg:pl-8 border-l border-app-border flex-1 lg:flex-none">
            <div className="text-[10px] lg:text-[11px] font-bold text-app-text-3 uppercase tracking-wider mb-1 whitespace-nowrap">Closing Balance</div>
            <div className={clsx("font-mono text-xl lg:text-2xl font-black", activeData.balance >= 0 ? "text-blue-600" : "text-rust")}>
              {fmt(activeData.balance)}
            </div>
          </div>
        </div>
      </div>

      {/* Annual Summary Table */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden mt-8">
        <div className="bg-sand/30 p-5 border-b border-app-border">
          <h3 className="font-playfair text-lg font-bold text-earth">Annual Cashflow Summary</h3>
        </div>
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[700px]">
            <thead>
              <tr className="border-b border-app-border bg-sand/10">
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider">Month</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Receipts</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Payments</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Net Flow</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Closing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border text-xs lg:text-sm">
              {dataWithBalance.map(d => (
                <tr 
                  key={d.month} 
                  className={clsx(
                    "transition-colors",
                    activeMonth === d.month ? "bg-earth/5" : "hover:bg-sand/5",
                    d.balance < 0 ? "bg-rust-lt/30" : ""
                  )}
                  onClick={() => setActiveMonth(d.month)}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="px-4 lg:px-6 py-4 font-bold text-app-text flex items-center gap-2">
                    {d.month}
                    {d.balance < 0 && <AlertTriangle className="w-4 h-4 text-rust" />}
                  </td>
                  <td className="px-4 lg:px-6 py-4 text-right font-mono text-[#2E7D32]">{fmt(d.rTotal)}</td>
                  <td className="px-4 lg:px-6 py-4 text-right font-mono text-rust">{fmt(d.pTotal)}</td>
                  <td className={`px-4 lg:px-6 py-4 text-right font-mono font-bold ${d.net >= 0 ? 'text-earth' : 'text-rust'}`}>
                    {fmt(d.net)}
                  </td>
                  <td className={`px-4 lg:px-6 py-4 text-right font-mono font-bold ${d.balance >= 0 ? 'text-blue-600' : 'text-rust'}`}>
                    {fmt(d.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gold-pale/40 border-t-[2px] border-gold">
              <tr>
                <td className="px-4 lg:px-6 py-4 font-bold text-app-text tracking-widest text-[10px] lg:text-xs">TOTAL</td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-[#2E7D32]">{fmt(totalReceipts)}</td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-rust">{fmt(totalPayments)}</td>
                <td className={`px-4 lg:px-6 py-4 text-right font-mono font-black ${totalReceipts - totalPayments >= 0 ? 'text-earth' : 'text-rust'}`}>
                  {fmt(totalReceipts - totalPayments)}
                </td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold opacity-30 text-xs">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
