import React from 'react';
import { useFarm } from '../context/FarmContext';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import CustomTooltip from '../components/ui/CustomTooltip';
import { fmt, fmtShort, fmtNum, pct, ENTERPRISE_COLORS } from '../lib/formatters';
import {
  ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, Line
} from 'recharts';

export default function Dashboard() {
  const { farm, computed } = useFarm();
  const cFarm = computed.farm;

  const revPerHead = cFarm.totalAnimals ? cFarm.totalRevenue / cFarm.totalAnimals : 0;
  
  // Chart 1: Revenue vs Costs vs Profit prep
  const enterpriseData = ['sheep', 'goat', 'cattle']
    .filter(e => farm.livestock[e]?.enabled)
    .map(e => ({
      name: e,
      revenue: computed[e].totalRevenue,
      costs: computed[e].directCosts,
      profit: computed[e].netProfit
    }));

  // Chart 2: Revenue Contribution Pie
  const pieData = ['sheep', 'goat', 'cattle']
    .filter(e => farm.livestock[e]?.enabled && computed[e].totalRevenue > 0)
    .map(e => ({
      name: e,
      value: computed[e].totalRevenue,
      color: ENTERPRISE_COLORS[e]
    }));

  // Chart 3: Cost Structure Stacked
  const costData = ['sheep', 'goat', 'cattle']
    .filter(e => farm.livestock[e]?.enabled)
    .map(e => {
      const costs = farm.livestock[e].costs;
      return {
        name: e,
        feed: Number(costs.feed) || 0,
        vet: Number(costs.vet) || 0,
        labour: Number(costs.labour) || 0,
        other: (Number(costs.shearing) || 0) + (Number(costs.dipping) || 0) + (Number(costs.other) || 0)
      };
    });

  // Chart 4: Margins
  const marginData = ['sheep', 'goat', 'cattle']
    .filter(e => farm.livestock[e]?.enabled)
    .map(e => ({
      name: e,
      gross: computed[e].grossMarginPct * 100,
      net: computed[e].netMarginPct * 100
    }));

  // Chart 5: Cashflow
  const cashflowData = farm.cashflow.map(m => {
    const receipts = Object.values(m.receipts || {}).reduce((a, b) => a + Number(b), 0);
    const payments = Object.values(m.payments || {}).reduce((a, b) => a + Number(b), 0);
    return {
      month: m.month,
      receipts,
      payments,
      net: receipts - payments
    };
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard 
          title="Total Revenue" 
          value={fmt(cFarm.totalRevenue)} 
          variant="green" 
          tooltip="Gross income from all livestock sales and secondary products."
        />
        <StatCard 
          title="Total Costs" 
          value={fmt(cFarm.totalCosts)} 
          variant="gold" 
          tooltip="Combined direct livestock costs and allocated fixed expenses."
        />
        <StatCard 
          title="Net Farm Profit" 
          value={fmt(cFarm.totalProfit)} 
          variant={cFarm.totalProfit >= 0 ? 'blue' : 'rust'} 
          tooltip="Final profit after all expenses. Blue indicates profit, red indicates loss."
        />
        <StatCard 
          title="Animals Sold" 
          value={fmtNum(cFarm.totalAnimals)} 
          variant="purple" 
          subtitle="Head count" 
          tooltip="Total number of animals sold across all enabled enterprises."
        />
        <StatCard 
          title="Revenue / Head" 
          value={fmt(revPerHead)} 
          variant="gold" 
          tooltip="Average revenue generated per animal sold. Higher is generally better."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1 */}
        <div className="bg-white p-6 rounded-xl border border-app-border shadow-sm">
          <h3 className="font-playfair text-lg font-bold text-earth mb-6">Enterprise Performance</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enterpriseData} margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE8DC" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontFamily: "'DM Sans'", textTransform: 'capitalize' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontFamily: "'DM Mono'" }} tickFormatter={fmtShort} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, fontFamily: "'DM Sans'", paddingTop: 20 }} />
                <Bar dataKey="revenue" name="Revenue" fill="#2E7D32" radius={[4, 4, 0, 0]} />
                <Bar dataKey="costs" name="Direct Costs" fill="#E53935" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Net Profit" fill="#F9A825" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Revenue Contribution Pie */}
        <div className="bg-white p-6 rounded-xl border border-app-border shadow-sm flex flex-col">
          <h3 className="font-playfair text-lg font-bold text-earth mb-2">Revenue Contribution</h3>
          <div className="h-[260px] flex-1 relative">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name.charAt(0).toUpperCase() + name.slice(1)} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-app-text-3 font-medium">No Revenue Recorded</div>
            )}
            {pieData.length > 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[11px] text-app-text-3 font-bold uppercase tracking-widest">Total</span>
                <span className="font-mono text-earth font-bold text-lg">{fmtShort(cFarm.totalRevenue)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Chart 3: Cost Structure */}
        <div className="bg-white p-6 rounded-xl border border-app-border shadow-sm">
          <h3 className="font-playfair text-lg font-bold text-earth mb-6">Direct Cost Breakdown</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costData} margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE8DC" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontFamily: "'DM Sans'", textTransform: 'capitalize' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontFamily: "'DM Mono'" }} tickFormatter={fmtShort} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, fontFamily: "'DM Sans'", paddingTop: 20 }} />
                <Bar dataKey="feed" stackId="a" name="Feed" fill="#66BB6A" />
                <Bar dataKey="vet" stackId="a" name="Vet" fill="#42A5F5" />
                <Bar dataKey="labour" stackId="a" name="Labour" fill="#FFA726" />
                <Bar dataKey="other" stackId="a" name="Other" fill="#AB47BC" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Margins */}
        <div className="bg-white p-6 rounded-xl border border-app-border shadow-sm">
          <h3 className="font-playfair text-lg font-bold text-earth mb-6">Profit Margins (%)</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marginData} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE8DC" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontFamily: "'DM Mono'" }} tickFormatter={(val) => `${val}%`} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontFamily: "'DM Sans'", textTransform: 'capitalize' }} />
                <Tooltip 
                  content={<CustomTooltip formatter={(val) => `${val.toFixed(1)}%`} />} 
                  cursor={{ fill: 'transparent' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, fontFamily: "'DM Sans'", paddingTop: 20 }} />
                <Bar dataKey="gross" name="Gross Margin %" fill="#81C784" radius={[0, 4, 4, 0]} barSize={20} />
                <Bar dataKey="net" name="Net Margin %" fill="#1E88E5" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Chart 5: Cashflow Area Chart */}
      <div className="bg-white p-6 rounded-xl border border-app-border shadow-sm">
        <h3 className="font-playfair text-lg font-bold text-earth mb-6">Annual Cashflow Projection</h3>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cashflowData} margin={{ left: 10, right: 10 }}>
              <defs>
                <linearGradient id="colorReceipts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#2E7D32" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPayments" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C62828" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#C62828" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEE8DC" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontFamily: "'DM Sans'" }} dy={10} minTickGap={15} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontFamily: "'DM Mono'" }} tickFormatter={fmtShort} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, fontFamily: "'DM Sans'", paddingTop: 20 }} />
              <Area type="monotone" dataKey="receipts" name="Receipts" stroke="#2E7D32" strokeWidth={2} fillOpacity={1} fill="url(#colorReceipts)" />
              <Area type="monotone" dataKey="payments" name="Payments" stroke="#C62828" strokeWidth={2} fillOpacity={1} fill="url(#colorPayments)" />
              <Line type="monotone" dataKey="net" name="Net Flow" stroke="#C8960C" strokeWidth={3} dot={{ r: 3, fill: '#C8960C' }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Table */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden mt-8">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-sand/40 border-b border-app-border">
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider">Enterprise</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Head</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Revenue</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Direct Costs</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Fixed (Alloc.)</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Net Profit</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right">Margin</th>
                <th className="px-4 lg:px-6 py-4 font-bold text-[10px] lg:text-xs text-app-text-3 uppercase tracking-wider text-right whitespace-nowrap">B-Even /kg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border text-xs lg:text-sm">
              {['sheep', 'goat', 'cattle'].map(e => {
                if (!farm.livestock[e]?.enabled) return null;
                const data = computed[e];
                return (
                  <tr key={e} className="hover:bg-sand/1 transition-colors">
                    <td className="px-4 lg:px-6 py-4"><Badge enterprise={e} /></td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text">{fmtNum(data.animalsSold)}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text">{fmt(data.totalRevenue)}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-rust">{fmt(data.directCosts)}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text-2">{fmt(data.allocatedFixed)}</td>
                    <td className={`px-4 lg:px-6 py-4 text-right font-mono font-bold ${data.netProfit >= 0 ? 'text-earth' : 'text-rust'}`}>
                      {fmt(data.netProfit)}
                    </td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text">{pct(data.netMarginPct)}</td>
                    <td className="px-4 lg:px-6 py-4 text-right font-mono text-app-text">{fmt(data.breakEvenPricePerKg)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-gold-pale/40 border-t-[2px] border-gold">
              <tr>
                <td className="px-4 lg:px-6 py-4 font-bold text-app-text tracking-widest text-[10px] lg:text-xs">TOTAL</td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-app-text">{fmtNum(cFarm.totalAnimals)}</td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-app-text">{fmt(cFarm.totalRevenue)}</td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-rust">{fmt(cFarm.totalCosts)}</td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-app-text-2">-</td>
                <td className={`px-4 lg:px-6 py-4 text-right font-mono font-black ${cFarm.totalProfit >= 0 ? 'text-earth' : 'text-rust'}`}>
                  {fmt(cFarm.totalProfit)}
                </td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-app-text">-</td>
                <td className="px-4 lg:px-6 py-4 text-right font-mono font-bold text-app-text">-</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
