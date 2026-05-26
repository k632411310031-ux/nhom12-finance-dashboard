import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, AreaChart, Area, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine, LabelList } from 'recharts';
import { motion } from 'framer-motion';
import { formatCurrency, calculateMonthlyRate, calculateFutureValue, isoToDisplay, displayToIso } from '../utils/financeMath';
import { Trash2, AlertCircle, CheckCircle, TrendingUp, TrendingDown, Plus, Minus, Sparkles, ArrowRight, Zap, Target, BarChart2, Activity, ShieldAlert, Coins, TrendingUp as StockIcon, ArrowUp, ArrowDown, Clock } from 'lucide-react';

const ASSET_COLORS = {
  Stocks: '#3b82f6',      
  BankSavings: '#06b6d4', 
  Cash: '#10b981',        
  Gold: '#f59e0b',        
  USDReserve: '#8b5cf6'   
};

const ASSET_LABELS = {
  Stocks: 'Stocks',
  BankSavings: 'Bank Savings',
  Cash: 'Cash Reserve',
  Gold: 'Gold',
  USDReserve: 'USD Reserve'
};

const SUB_LABELS = {
  Cash: 'Operating Liquidity',
  BankSavings: 'Short-term Treasury',
  Stocks: 'Strategic Equity Portfolio',
  Gold: 'Inflation Hedging Asset',
  USDReserve: 'FX & Payment Reserve'
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const GOLD_SETTINGS = {
  brand: 'SJC',
  buyPrice: 162000000,
  sellPrice: 159000000,
  unitLabel: 'SJC taels'
};

const BENCHMARK = { Stocks: 50, BankSavings: 10, Cash: 20, Gold: 10, USDReserve: 10 };

const AssetJar = ({ actual, color, isError }) => {
  const safeActual = Number(actual) || 0; 
  const fillHeight = Math.max(0, Math.min(safeActual, 100)); 
  const jarColor = isError ? '#ef4444' : color; 
  return (
    <div className="flex items-center justify-center w-8">
      <svg width="24" height="36" viewBox="0 0 24 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="7" y="0" width="10" height="2" rx="1" fill="rgba(255,255,255,0.2)"/>
        <rect x="5" y="3" width="14" height="3" rx="1" stroke={isError ? "#ef4444" : "rgba(255,255,255,0.3)"} strokeWidth="1.5"/>
        <rect x="2" y="7" width="20" height="28" rx="4" stroke={isError ? "#ef4444" : "rgba(255,255,255,0.3)"} strokeWidth="1.5"/>
        <motion.rect 
          animate={{ height: 25 * fillHeight / 100, y: 33.5 - (25 * fillHeight / 100) }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          x="3.5" width="17" rx="2.5" fill={jarColor} opacity="0.9"
        />
      </svg>
    </div>
  );
};

const AnimatedCurrency = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const safeValue = Number(value) || 0;

  useEffect(() => {
    let start = displayValue;
    const end = safeValue;
    if (start === end) return;
    
    const duration = 800; 
    let startTime = null;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (end - start) * easeProgress);
      
      setDisplayValue(current);
      if (progress < 1) requestAnimationFrame(animate);
      else setDisplayValue(end);
    };
    requestAnimationFrame(animate);
  }, [safeValue]);

  return <>{formatCurrency(displayValue)}</>;
};

const CustomXAxisTick = ({ x, y, payload }) => {
  if (!payload || !payload.value) return null;
  const parts = payload.value.split('-');
  const month = parts[0] || '';
  const year = parts[1] || '';
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={14} textAnchor="middle" fill="#94a3b8" fontSize={12} fontWeight="bold">{month}</text>
      <text x={0} y={28} textAnchor="middle" fill="#64748b" fontSize={10}>{year}</text>
    </g>
  );
};

export const DashboardTab = ({ incomes, expenses, netCashFlow }) => {
  const totalIncome = incomes.reduce((sum, item) => sum + Number(item.amount), 0); const totalExpense = expenses.reduce((sum, item) => sum + Number(item.amount), 0); const pieData = [{ name: 'Income', value: totalIncome || 1 }, { name: 'Expense', value: totalExpense || 0 }];
  const monthlyFlowData = useMemo(() => {
    const allDates = [...incomes, ...expenses].map(item => item.date?.substring(0, 7)).filter(Boolean); const uniqueMonths = [...new Set(allDates)].sort();
    if (uniqueMonths.length === 0) return [ { monthStr: 'Nov-2025', Income: 10000000, Expense: 8000000 }, { monthStr: 'Dec-2025', Income: 15000000, Expense: 12000000 }, { monthStr: 'Jan-2026', Income: 12000000, Expense: 11000000 }, { monthStr: 'Feb-2026', Income: 14000000, Expense: 10000000 }, { monthStr: 'Mar-2026', Income: 11000000, Expense: 9000000 }, { monthStr: 'Apr-2026', Income: 10000000, Expense: 10500000 } ];
    return uniqueMonths.map(m => { const income = incomes.filter(i => i.date.startsWith(m)).reduce((s, x) => s + Number(x.amount), 0); const expense = expenses.filter(e => e.date.startsWith(m)).reduce((s, x) => s + Number(x.amount), 0); const [year, month] = m.split('-'); const monthNum = parseInt(month, 10); return { monthStr: `${MONTH_NAMES[monthNum - 1] || monthNum}-${year}`, Income: income, Expense: expense }; });
  }, [incomes, expenses]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8"><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="glass-card p-6 border-l-4 border-emerald-500"><h3 className="text-slate-400 text-sm">Total Income</h3><p className="text-2xl font-bold text-emerald-400">{formatCurrency(totalIncome)}</p></div><div className="glass-card p-6 border-l-4 border-pink-500"><h3 className="text-slate-400 text-sm">Total Expenses</h3><p className="text-2xl font-bold text-pink-400">{formatCurrency(totalExpense)}</p></div><div className="glass-card p-6 border-l-4 border-[#22d3ee]"><h3 className="text-slate-400 text-sm">Net Cash Flow</h3><p className={`text-2xl font-bold ${netCashFlow >= 0 ? 'neon-text-cyan' : 'text-pink-500'}`}>{formatCurrency(netCashFlow)}</p></div></div><div className="glass-card p-6 h-[350px] border border-white/5"><h3 className="text-lg font-bold text-white tracking-widest uppercase flex items-center gap-2 mb-6 border-b border-white/10 pb-3"><Activity className="neon-text-cyan" size={20} /> Income vs Expense Fluctuation</h3><div className="flex-1 h-[240px]"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={monthlyFlowData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} /><XAxis dataKey="monthStr" axisLine={false} tickLine={false} tick={<CustomXAxisTick />} /><YAxis stroke="#94a3b8" tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} /><Tooltip contentStyle={{ background: '#090d1f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} labelFormatter={(label) => label.replace('-', ' Year ')} formatter={(val) => formatCurrency(val)} /><Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} /><Bar dataKey="Income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={24} /><Line type="monotone" dataKey="Expense" name="Expense" stroke="#f97316" strokeWidth={2} dot={{ r: 4, fill: '#030b20', stroke: '#f97316', strokeWidth: 2 }} activeDot={{ r: 6 }} /></ComposedChart></ResponsiveContainer></div></div><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div className="glass-card p-6 h-80"><ResponsiveContainer><PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={4} dataKey="value"><Cell fill="#10b981" /><Cell fill="#ec4899" /></Pie><Tooltip formatter={(val) => formatCurrency(val)} contentStyle={{ background: '#090d1f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} /><Legend iconType="circle" /></PieChart></ResponsiveContainer></div><div className="glass-card p-6 flex flex-col justify-center border border-purple-500/20"><h3 className="text-lg font-semibold neon-text-purple mb-2 flex items-center gap-2"><Sparkles size={18}/> Fintech Insight</h3><p className="text-slate-300 text-sm leading-relaxed">The Neo Banking engine continuously analyzes your cash flow. Available liquidity is currently <span className="text-[#22d3ee] font-bold"> {formatCurrency(netCashFlow)}</span>. Visit Investment to rebalance and unlock compound growth potential.</p></div></div></motion.div>
  );
};

export const TransactionTab = ({ type, data, setData }) => {
  const [form, setForm] = useState({ date: '', category: '', amount: '', note: '' }); const [selectedMonth, setSelectedMonth] = useState('All');
  const onDateTextChange = (e) => { const digits = e.target.value.replace(/[^0-9]/g, ''); const day = digits.substring(0, 2); const month = digits.substring(2, 4); const year = digits.substring(4, 8); let output = day; if (month) output += '/' + month; if (year) output += '/' + year; setForm(prev => ({ ...prev, date: output })); };
  const handleAdd = (e) => { e.preventDefault(); if (!form.date || !form.category || !form.amount) return; const iso = displayToIso(form.date); if (!iso) return; setData([{ ...form, id: Date.now(), date: iso, amount: Number(form.amount) }, ...data]); setForm({ date: '', category: '', amount: '', note: '' }); };
  const handleDelete = (id) => setData(data.filter(d => d.id !== id));
  const months = useMemo(() => { const all = data.map(d => d.date ? d.date.substring(0, 7) : '').filter(Boolean); return [...new Set(all)].sort((a, b) => b.localeCompare(a)); }, [data]);
  const filtered = useMemo(() => { const base = selectedMonth === 'All' ? data : data.filter(d => d.date && d.date.startsWith(selectedMonth)); return [...base].sort((a, b) => (b.date || '').localeCompare(a.date || '')); }, [data, selectedMonth]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8"><div className="glass-card p-6 h-fit"><h3 className="text-xl font-bold mb-6 text-white"><Plus size={18} className="inline"/> Add {type}</h3><form onSubmit={handleAdd} className="space-y-4"><input type="text" placeholder="dd/mm/yyyy" value={form.date} onChange={onDateTextChange} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-blue-500" /><input type="text" placeholder="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-blue-500" /><input type="number" placeholder="Amount (VND)" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-blue-500" /><button type="submit" className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-purple-600 to-cyan-500 text-white">Post Transaction</button></form></div><div className="glass-card p-6 lg:col-span-2 overflow-x-auto"><div className="flex items-center justify-between"><h3 className="text-xl font-bold mb-6 text-slate-200">{type} Records</h3><div className="mb-4"><label className="text-slate-400 text-sm mr-2">Filter by month:</label><select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl p-2 text-white outline-none"><option value="All">All</option>{months.map(m => <option key={m} value={m}>{m}</option>)}</select></div></div><table className="w-full text-left border-collapse"><thead><tr className="border-b border-white/10 text-slate-400 text-sm"><th className="pb-3">Date</th><th className="pb-3">Category</th><th className="pb-3">Amount</th><th className="pb-3">Action</th></tr></thead><tbody className="divide-y divide-white/5 text-sm">{filtered.map(item => (<tr key={item.id} className="hover:bg-white/[0.02]"><td className="py-4">{isoToDisplay(item.date)}</td><td className="py-4 text-white">{item.category}</td><td className={`py-4 font-bold ${type === 'Income' ? 'text-emerald-400' : 'text-pink-400'}`}>{formatCurrency(item.amount)}</td><td className="py-4"><button onClick={() => handleDelete(item.id)} className="text-slate-400 hover:text-red-400"><Trash2 size={16}/></button></td></tr>))}</tbody></table></div></motion.div>
  );
};

export const NetCashFlowTab = ({ incomes, expenses }) => {
  const monthlyData = useMemo(() => {
    const allDates = [...incomes, ...expenses].map(item => item.date.substring(0, 7)); const uniqueMonths = [...new Set(allDates)].sort(); const monthsToShow = uniqueMonths.length > 0 ? uniqueMonths : ["2026-03", "2026-04", "2026-05"];
    return monthsToShow.map(m => { const inc = incomes.filter(i => i.date.startsWith(m)).reduce((s, x) => s + Number(x.amount), 0); const exp = expenses.filter(e => e.date.startsWith(m)).reduce((s, x) => s + Number(x.amount), 0); return { month: m, Income: inc, Expense: exp, Net: inc - exp }; });
  }, [incomes, expenses]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6"><div className="glass-card p-6 w-full"><h3 className="text-lg font-semibold neon-text-cyan mb-6">Monthly Net Cash Flow Analytical Ledger</h3><div style={{ width: '100%', height: '350px' }}><ResponsiveContainer><BarChart data={monthlyData} margin={{ top: 25, right: 10, left: 20, bottom: 25 }}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" /><XAxis dataKey="month" hide={true} /><YAxis stroke="#94a3b8" tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`} /><Tooltip cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} contentStyle={{ background: '#090d1f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} itemStyle={{ color: '#ffffff' }} formatter={(val) => formatCurrency(val)} /><ReferenceLine y={0} stroke="#94a3b8" strokeWidth={2} /><Legend wrapperStyle={{ paddingTop: '15px' }} iconType="circle" /><Bar dataKey="Net" name="Net Cash Flow" fill="#ffffff" radius={[6, 6, 0, 0]} barSize={30}><LabelList dataKey="month" position="top" fill="#94a3b8" fontSize={12} offset={10} />{monthlyData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.Net >= 0 ? '#14b8a6' : '#ef4444'} opacity={0.9} />))}</Bar></BarChart></ResponsiveContainer></div></div></motion.div>
  );
};

export const AllocationTab = ({ netCashFlow }) => {
  const currentNCF = Math.max(0, netCashFlow);
  const [allocAmounts, setAllocAmounts] = useState(() => { const saved = localStorage.getItem('neo_biz_allocation'); return saved ? JSON.parse(saved) : { Stocks: 0, BankSavings: 0, Gold: 0, USDReserve: 0 }; });
  
  useEffect(() => { localStorage.setItem('neo_biz_allocation', JSON.stringify(allocAmounts)); window.dispatchEvent(new Event('storage')); }, [allocAmounts]);
  
  const totalAllocated = Object.values(allocAmounts).reduce((a, b) => a + b, 0); 
  const cashAmount = currentNCF - totalAllocated; 
  const isError = cashAmount < 0;
  
  const cashValue = Math.max(0, cashAmount); 
  const totalForPct = totalAllocated + cashValue;
  
  const percentages = { Stocks: totalForPct > 0 ? (allocAmounts.Stocks / totalForPct) * 100 : 0, BankSavings: totalForPct > 0 ? (allocAmounts.BankSavings / totalForPct) * 100 : 0, Gold: totalForPct > 0 ? (allocAmounts.Gold / totalForPct) * 100 : 0, USDReserve: totalForPct > 0 ? (allocAmounts.USDReserve / totalForPct) * 100 : 0, Cash: totalForPct > 0 ? (cashValue / totalForPct) * 100 : 0 };
  
  const displayPercentages = useMemo(() => { const keys = ['Cash', 'Stocks', 'BankSavings', 'Gold', 'USDReserve']; const rounded = {}; let sum = 0; keys.forEach(k => { rounded[k] = Number((percentages[k] || 0).toFixed(2)); sum += rounded[k]; }); const delta = Number((100 - sum).toFixed(2)); rounded.Cash = Number((rounded.Cash + delta).toFixed(2)); return rounded; }, [percentages]);
  
  const [allocErrorMsg, setAllocErrorMsg] = useState('');
  const [adjustments, setAdjustments] = useState({ Stocks: '', BankSavings: '', Gold: '', USDReserve: '' });
  
  const handleAdjust = (key, type) => {
    const delta = Number(adjustments[key] || 0);
    if (delta <= 0) return;
    
    const currentVal = Number(allocAmounts[key] || 0);
    let newVal = currentVal;
    
    if (type === 'plus') {
      if (cashAmount - delta < 0) {
        setAllocErrorMsg(`Allocation failed: Cash Reserve is insufficient for an additional ${formatCurrency(delta)} to ${ASSET_LABELS[key] || key}.`);
        return;
      }
      newVal += delta;
    } else {
      newVal = Math.max(0, currentVal - delta);
    }
    
    setAllocAmounts(prev => ({ ...prev, [key]: newVal }));
    setAllocErrorMsg(''); 
    setAdjustments(prev => ({ ...prev, [key]: '' }));
  };

  const pieDataActual = [ { name: ASSET_LABELS.Cash, value: Math.max(0, cashAmount), fill: ASSET_COLORS.Cash }, { name: ASSET_LABELS.Stocks, value: allocAmounts.Stocks, fill: ASSET_COLORS.Stocks }, { name: ASSET_LABELS.BankSavings, value: allocAmounts.BankSavings, fill: ASSET_COLORS.BankSavings }, { name: ASSET_LABELS.Gold, value: allocAmounts.Gold, fill: ASSET_COLORS.Gold }, { name: ASSET_LABELS.USDReserve, value: allocAmounts.USDReserve, fill: ASSET_COLORS.USDReserve } ].filter(item => item.value > 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-10">
      {isError && (<motion.div animate={{ x: [-10, 10, -10, 10, 0] }} className="bg-red-500/10 border border-red-500 p-4 rounded-xl flex items-center gap-3 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.3)]"><ShieldAlert size={24} /><div><h4 className="font-bold">Total allocation exceeds available Net Cash Flow!</h4><p className="text-sm">Please reduce allocations to restore treasury balance.</p></div></motion.div>)}
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="glass-card p-6 bg-[#030b20] border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.05)]">
            <h3 className="text-xs font-bold text-blue-400 tracking-widest uppercase mb-6 flex items-center gap-2"><Zap size={16}/> Business Asset Allocation</h3>
            
            <motion.div animate={{ scale: isError ? 1.02 : 1 }} className={`flex items-center justify-between p-4 rounded-xl border mb-6 transition-all ${isError ? 'bg-red-500/10 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]'}`}>
              <div className="flex items-center gap-3">
                <AssetJar actual={displayPercentages.Cash} color={ASSET_COLORS.Cash} isError={isError} />
                <div>
                  <p className={`font-bold text-lg tracking-tight ${isError ? 'text-red-400' : 'text-emerald-400'}`}>CASH RESERVE</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest">{SUB_LABELS.Cash}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-xl font-black ${isError ? 'text-red-500' : 'text-white'}`}><AnimatedCurrency value={cashAmount} /></p>
                <p className={`text-sm font-bold mt-1 ${isError ? 'text-red-400' : 'text-emerald-400'}`}>{displayPercentages.Cash.toFixed(2)}%</p>
              </div>
            </motion.div>
            
            <div className="space-y-4">
              {allocErrorMsg && (
                <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded-xl text-sm font-bold flex items-center gap-2">
                  <AlertCircle size={16} /> {allocErrorMsg}
                </div>
              )}
              
              {['Stocks', 'BankSavings', 'Gold', 'USDReserve'].map((key) => (
                <div key={key} className="bg-black/40 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-colors flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AssetJar actual={displayPercentages[key]} color={ASSET_COLORS[key]} />
                      <div>
                        <p className="font-bold text-white text-sm">{ASSET_LABELS[key] || key}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">{SUB_LABELS[key]}</p>
                        <p className="text-xs text-slate-300 mt-1">Allocated: <span className="font-bold text-white tracking-wide">{formatCurrency(allocAmounts[key] || 0)}</span></p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold" style={{ color: ASSET_COLORS[key] }}>{displayPercentages[key].toFixed(2)}%</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleAdjust(key, 'minus')} className="w-12 h-10 flex items-center justify-center bg-red-500/20 text-red-500 border border-red-500/50 rounded-lg hover:bg-red-500/30 active:scale-95 transition-all">
                      <Minus size={16}/>
                    </button>
                    <input type="number" value={adjustments[key] || ''} onChange={e => setAdjustments(prev => ({...prev, [key]: e.target.value}))} className="flex-1 bg-[#0a1128]/80 border border-white/10 rounded-lg p-2.5 text-center font-bold text-sm outline-none focus:border-blue-500" style={{ color: '#ffffff' }} placeholder="Enter adjustment amount" />
                    <button onClick={() => handleAdjust(key, 'plus')} className="w-12 h-10 flex items-center justify-center bg-green-500/20 text-green-500 border border-green-500/50 rounded-lg hover:bg-green-500/30 active:scale-95 transition-all">
                      <Plus size={16}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-card p-6 bg-[#030b20] border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.05)] flex-1 flex flex-col items-center justify-center"><h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest w-full text-center mb-2">Realtime Allocation</h4><div className="w-full min-h-[220px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieDataActual} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" stroke="none" paddingAngle={2}>{pieDataActual.map((entry, index) => <Cell key={index} fill={entry.fill} />)}</Pie><Tooltip contentStyle={{ background: 'rgba(3, 11, 32, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} formatter={(val) => formatCurrency(val)} /><Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '15px' }} /></PieChart></ResponsiveContainer></div></div>
          <div className="glass-card p-6 bg-[#030b20] border border-blue-500/20"><h3 className="text-xs font-bold text-slate-400 mb-4 tracking-widest uppercase">Rebalancing Suggestions</h3><div className="space-y-3 h-48 overflow-y-auto pr-2 custom-scrollbar">{['Stocks', 'BankSavings', 'Gold', 'USDReserve', 'Cash'].map((key) => { const diffPct = displayPercentages[key] - BENCHMARK[key]; if (Math.abs(diffPct) < 0.5) return null; const currentValue = key === 'Cash' ? Math.max(0, cashAmount) : (allocAmounts[key] || 0); const targetValue = (BENCHMARK[key] / 100) * totalForPct; const adjustmentValue = targetValue - currentValue; return (<div key={key} className="bg-black/30 p-3 rounded-lg border border-white/5 flex items-start gap-3"><div className={`p-2 rounded-full ${adjustmentValue > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>{adjustmentValue > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}</div><div className="flex-1"><div className="flex items-center justify-between"><p className="text-xs font-bold text-white">{ASSET_LABELS[key] || key}</p><p className={`text-[11px] font-semibold ${adjustmentValue > 0 ? 'text-emerald-300' : 'text-red-300'}`}>{adjustmentValue > 0 ? 'Increase' : 'Decrease'} {Math.abs(diffPct).toFixed(2)}%</p></div><div className="mt-2 text-[11px] text-slate-300 grid grid-cols-3 gap-3"><div><div className="text-slate-400 text-[10px]">Current</div><div className="font-bold">{formatCurrency(currentValue)}</div></div><div><div className="text-slate-400 text-[10px]">Target</div><div className="font-bold">{formatCurrency(targetValue)}</div></div><div><div className="text-slate-400 text-[10px]">Adjust</div><div className={`font-bold ${adjustmentValue > 0 ? 'text-emerald-300' : 'text-red-300'}`}>{formatCurrency(Math.abs(adjustmentValue))}</div></div></div></div></div>); })}</div></div>
        </div>
      </div>
    </motion.div>
  );
};

export const StockInvestmentTab = (props) => <InvestmentTab {...props} />;

export const InvestmentTab = ({ avgNCF }) => {
  const [subModule, setSubModule] = useState('stocks'); 

  // ==========================================
  // SHARED: BUDGET SYNC
  // ==========================================
  const [baseGoldAllocation, setBaseGoldAllocation] = useState(0); 
  const [baseStockAllocation, setBaseStockAllocation] = useState(0); 
  
  const syncBudgets = () => {
    const saved = localStorage.getItem('neo_biz_allocation');
    if (saved) {
      const amounts = JSON.parse(saved);
      setBaseGoldAllocation(amounts.Gold || 0);
      setBaseStockAllocation(amounts.Stocks || 0);
    }
  };
  useEffect(() => {
    syncBudgets();
    window.addEventListener('storage', syncBudgets);
    return () => window.removeEventListener('storage', syncBudgets);
  }, []);

  // ==========================================
  // MODULE: STOCKS (MARK-TO-MARKET VALUATION)
  // ==========================================
  const [stockTx, setStockTx] = useState(() => {
    const saved = localStorage.getItem('neo_stock_tx');
    return saved ? JSON.parse(saved) : [];
  });
  useEffect(() => { localStorage.setItem('neo_stock_tx', JSON.stringify(stockTx)); }, [stockTx]);

  const [stockInputType, setStockInputType] = useState('Buy');
  const [stockInputTicker, setStockInputTicker] = useState('');
  const [stockInputDate, setStockInputDate] = useState(new Date().toISOString().split('T')[0]);
  const [stockInputVol, setStockInputVol] = useState('');
  const [stockInputPrice, setStockInputPrice] = useState('');

  const [isLongTerm, setIsLongTerm] = useState(false);
  const [localNCF, setLocalNCF] = useState(() => {
    const saved = localStorage.getItem('neo_stock_ncf');
    return saved ? JSON.parse(saved) : (Math.max(0, avgNCF) || 637380);
  });
  const [stockRatio, setStockRatio] = useState(() => {
    const saved = localStorage.getItem('neo_stock_ratio');
    return saved ? JSON.parse(saved) : 40;
  });
  const [forecastReturn, setForecastReturn] = useState(() => {
    const saved = localStorage.getItem('neo_stock_ret');
    return saved ? JSON.parse(saved) : 15;
  });

  useEffect(() => { localStorage.setItem('neo_stock_ncf', JSON.stringify(localNCF)); }, [localNCF]);
  useEffect(() => { localStorage.setItem('neo_stock_ratio', JSON.stringify(stockRatio)); }, [stockRatio]);
  useEffect(() => { localStorage.setItem('neo_stock_ret', JSON.stringify(forecastReturn)); }, [forecastReturn]);

  // LIVE MARKET FETCH MOCK (MARK-TO-MARKET)
  const [stockMarket, setStockMarket] = useState({});
  const [isStockMarketLoading, setIsStockMarketLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      const basePrices = { FPT: 135500, VCB: 92400, MWG: 54300, HPG: 29150, VNM: 68200 };
      const savedTx = JSON.parse(localStorage.getItem('neo_stock_tx') || '[]');
      savedTx.forEach(t => {
        if (!basePrices[t.ticker]) {
          basePrices[t.ticker] = t.price * (1 + (Math.random() * 0.04 - 0.01)); 
        }
      });
      setStockMarket(basePrices);
      setIsStockMarketLoading(false);
    }, 600);
  }, [stockTx.length]); 

  // PORTFOLIO CALCULATION (ACCOUNTING STANDARD)
  const stockPortfolio = useMemo(() => {
    let fiatSpent = 0;
    let fiatReceived = 0;
    let holdings = {}; 

    const sortedTx = [...stockTx].sort((a, b) => a.id - b.id);

    sortedTx.forEach(t => {
      if (!holdings[t.ticker]) holdings[t.ticker] = { volume: 0, totalCap: 0, lastPrice: t.price };
      const h = holdings[t.ticker];
      h.lastPrice = t.price;

      if (t.type === 'Buy') {
        h.volume += t.volume;
        h.totalCap += t.amount;
        fiatSpent += t.amount;
      } else if (t.type === 'Sell') {
        const avgPrice = h.volume > 0 ? h.totalCap / h.volume : 0;
        const costOfGoodsSold = t.volume * avgPrice;
        h.volume -= t.volume;
        h.totalCap -= costOfGoodsSold;
        fiatReceived += t.amount;
      }
    });

    let totalInvestedCap = 0;
    let totalMarketValue = 0;

    Object.keys(holdings).forEach(k => {
      const h = holdings[k];
      h.volume = Math.max(0, h.volume);
      h.totalCap = Math.max(0, h.totalCap);
      h.avgPrice = h.volume > 0 ? h.totalCap / h.volume : 0;
      
      h.currentPrice = stockMarket[k] || h.lastPrice; 
      h.marketValue = h.volume * h.currentPrice;
      h.unrealizedGain = h.marketValue - h.totalCap;
      h.roi = h.totalCap > 0 ? (h.unrealizedGain / h.totalCap) * 100 : 0;
      
      totalInvestedCap += h.totalCap;
      totalMarketValue += h.marketValue;
    });

    const netFiatInvested = fiatSpent - fiatReceived;
    const totalUnrealizedGain = totalMarketValue - totalInvestedCap;
    const totalROI = totalInvestedCap > 0 ? (totalUnrealizedGain / totalInvestedCap) * 100 : 0;

    return { holdings, netFiatInvested, totalInvestedCap, totalMarketValue, totalUnrealizedGain, totalROI };
  }, [stockTx, stockMarket]);

  const availableStockBudget = baseStockAllocation - stockPortfolio.netFiatInvested;

  const currentTickerVol = stockPortfolio.holdings[stockInputTicker.toUpperCase()]?.volume || 0;
  const stockCostEstimate = Number(stockInputVol) * Number(stockInputPrice);
  const isStockBuyDisabled = !stockInputTicker || !stockInputVol || !stockInputPrice || (stockCostEstimate > availableStockBudget) || (stockCostEstimate <= 0);
  const isStockSellDisabled = !stockInputTicker || !stockInputVol || !stockInputPrice || (Number(stockInputVol) > currentTickerVol) || (Number(stockInputVol) <= 0);

  const handleAddStockTx = (e) => {
    e.preventDefault();
    const vol = Number(stockInputVol);
    const price = Number(stockInputPrice);
    const amount = vol * price;
    const ticker = stockInputTicker.toUpperCase();

    if (stockInputType === 'Buy' && isStockBuyDisabled) return;
    if (stockInputType === 'Sell' && isStockSellDisabled) return;

    const newTx = {
      id: Date.now(), date: stockInputDate, datetime: new Date().toISOString(),
      type: stockInputType, ticker: ticker, price: price, amount: amount, volume: vol
    };

    setStockTx([newTx, ...stockTx]);
    setStockInputTicker('');
    setStockInputVol('');
    setStockInputPrice('');
  };

  const handleDeleteStockTx = (id) => {
    const txToDelete = stockTx.find(t => t.id === id);
    if (txToDelete && txToDelete.type === 'Buy') {
      const remainingTx = stockTx.filter(t => t.id !== id).sort((a, b) => a.id - b.id);
      let tempVol = 0;
      let isNegative = false;
      for (let t of remainingTx) {
        if (t.ticker === txToDelete.ticker) {
          if (t.type === 'Buy') tempVol += t.volume;
          else {
            tempVol -= t.volume;
            if (tempVol < -0.0001) { isNegative = true; break; }
          }
        }
      }
      if (isNegative) {
        alert(`Accounting error: deleting this Buy order would create a negative position for ${txToDelete.ticker}. Please remove related Sell orders first.`);
        return; 
      }
    }
    setStockTx(stockTx.filter(t => t.id !== id));
  };

  // FORECAST LOGIC (MIXED CASH FLOWS & REAL ASSET BASE)
  const PV = availableStockBudget + stockPortfolio.totalMarketValue; 
  const PMT = (Math.max(0, localNCF) * stockRatio) / 100;
  
  const { stockForecastData, stockForecastMilestones } = useMemo(() => {
    const r = (forecastReturn / 100) / 12;
    const chart = []; 
    const miles = {};
    const timeline = isLongTerm ? [10, 20, 30] : [1, 3, 5];
    const maxYear = timeline[2];

    chart.push({ year: 'Y0', Principal: PV, Projected: PV });

    for (let y = 1; y <= maxYear; y++) {
      const n = y * 12;
      const principal = PV + (PMT * n);
      const factor = Math.pow(1 + r, n);
      const fv = PV * factor + (r > 0 ? PMT * ((factor - 1) / r) : PMT * n);
      
      chart.push({ year: `Y${y}`, Principal: principal, Projected: fv });
      if (timeline.includes(y)) miles[y] = { principal, projected: fv, netGain: fv - principal };
    }
    return { stockForecastData: chart, stockForecastMilestones: miles };
  }, [PV, PMT, forecastReturn, isLongTerm]);


  // ==========================================
  // MODULE: GOLD 
  // ==========================================
  const [timeframeGold, setTimeframeGold] = useState('1M');
  const [sjcMarket, setSjcMarket] = useState({ buyPrice: GOLD_SETTINGS.buyPrice, sellPrice: GOLD_SETTINGS.sellPrice, buyChange: 0, sellChange: 0, isLoading: true });

  useEffect(() => {
    setTimeout(() => { setSjcMarket({ buyPrice: GOLD_SETTINGS.buyPrice, sellPrice: GOLD_SETTINGS.sellPrice, buyChange: 0, sellChange: 0, isLoading: false }); }, 500);
  }, []);

  const [goldTx, setGoldTx] = useState(() => { const saved = localStorage.getItem('neo_gold_tx'); return saved ? JSON.parse(saved) : []; });
  useEffect(() => { localStorage.setItem('neo_gold_tx', JSON.stringify(goldTx)); }, [goldTx]);

  const [goldInputType, setGoldInputType] = useState('Buy');
  const [goldInputDate, setGoldInputDate] = useState(new Date().toISOString().split('T')[0]);
  const [goldInputVND, setGoldInputVND] = useState('');
  const [goldInputVol, setGoldInputVol] = useState('');

  const goldPortfolio = useMemo(() => {
    let totalVol = 0; let totalCap = 0; let realizedGain = 0; let fiatSpent = 0; let fiatReceived = 0;  
    const sortedTx = [...goldTx].sort((a, b) => a.id - b.id);
    sortedTx.forEach(t => {
      if (t.type === 'Buy') { totalVol += t.volume; totalCap += t.amount; fiatSpent += t.amount; } 
      else if (t.type === 'Sell') {
        const avgPrice = totalVol > 0 ? totalCap / totalVol : 0; const costOfGoodsSold = t.volume * avgPrice;
        totalVol -= t.volume; totalCap -= costOfGoodsSold; realizedGain += (t.amount - costOfGoodsSold); fiatReceived += t.amount;
      }
    });
    totalVol = Math.max(0, totalVol); totalCap = Math.max(0, totalCap);
    const netFiatInvested = fiatSpent - fiatReceived; 
    const currentValue = totalVol * sjcMarket.buyPrice;
    const unrealizedGain = currentValue - totalCap;
    const netGain = realizedGain + unrealizedGain;
    const roi = totalCap > 0 ? (netGain / totalCap) * 100 : 0;
    const avgPrice = totalVol > 0 ? totalCap / totalVol : 0;
    return { totalVolume: totalVol, totalCapital: totalCap, currentValue, netGain, roi, avgPrice, netFiatInvested };
  }, [goldTx, sjcMarket.buyPrice]);

  const availableGoldBudget = baseGoldAllocation - goldPortfolio.netFiatInvested;
  const goldLivePrice = goldInputType === 'Buy' ? sjcMarket.buyPrice : sjcMarket.sellPrice;
  const isBuyDisabledGold = !goldInputVND || Number(goldInputVND) <= 0 || Number(goldInputVND) > availableGoldBudget;
  const isSellDisabledGold = !goldInputVol || Number(goldInputVol) <= 0 || Number(goldInputVol) > goldPortfolio.totalVolume;

  const handleAddGoldTx = (e) => {
    e.preventDefault();
    const currentPrice = goldInputType === 'Buy' ? sjcMarket.buyPrice : sjcMarket.sellPrice;
    if (goldInputType === 'Buy') {
      const amtVND = Number(goldInputVND); if (isBuyDisabledGold) return;
      const vol = amtVND / currentPrice;
      const newTx = { id: Date.now(), date: goldInputDate, datetime: new Date().toISOString(), type: 'Buy', brand: GOLD_SETTINGS.brand, price: currentPrice, amount: amtVND, volume: vol };
      setGoldTx([newTx, ...goldTx]); setGoldInputVND('');
    } else {
      const vol = Number(goldInputVol); if (isSellDisabledGold) return;
      const amtVND = vol * currentPrice;
      const newTx = { id: Date.now(), date: goldInputDate, datetime: new Date().toISOString(), type: 'Sell', brand: GOLD_SETTINGS.brand, price: currentPrice, amount: amtVND, volume: vol };
      setGoldTx([newTx, ...goldTx]); setGoldInputVol('');
    }
  };

  const handleDeleteGoldTx = (id) => {
    const txToDelete = goldTx.find(t => t.id === id);
    if (txToDelete && txToDelete.type === 'Buy') {
      const remainingTx = goldTx.filter(t => t.id !== id).sort((a, b) => a.id - b.id);
      let tempVol = 0; let isNegative = false;
      for (let t of remainingTx) {
        if (t.type === 'Buy') tempVol += t.volume;
        else if (t.type === 'Sell') { tempVol -= t.volume; if (tempVol < -0.0001) { isNegative = true; break; } }
      }
      if (isNegative) { alert('Accounting error: deleting this Buy order would create negative gold holdings. Please remove related Sell orders first.'); return; }
    }
    setGoldTx(goldTx.filter(t => t.id !== id)); 
  };

  const goldChartData = useMemo(() => {
    const basePrice = sjcMarket.sellPrice; const points = timeframeGold === '1D' ? 12 : timeframeGold === '7D' ? 7 : timeframeGold === '1M' ? 30 : 12;
    const data = [];
    for (let i = points; i >= 0; i--) {
      const variant = Math.sin(i * 0.5) * 600000 + (Math.cos(i) * 300000);
      data.push({ name: timeframeGold === '1D' ? `${12 - i}h` : timeframeGold === '7D' ? `Day ${7 - i}` : timeframeGold === '1M' ? `Day ${30 - i}` : `Month ${12 - i}`, Price: basePrice - variant });
    }
    return data;
  }, [timeframeGold, sjcMarket.sellPrice]);

  // ==========================================
  // OVERVIEW 
  // ==========================================
  const stockPortfolioCurrentValue = stockPortfolio.totalMarketValue; 
  const totalInvestmentValue = stockPortfolioCurrentValue + goldPortfolio.currentValue;
  
  const pieDataOverview = [
    { name: 'Stock Assets', value: stockPortfolioCurrentValue, fill: '#3b82f6' },
    { name: 'Gold Portfolio', value: goldPortfolio.currentValue, fill: '#f59e0b' }
  ].filter(i => i.value > 0);


  return (
    <div className="space-y-8 pb-12">
      
      {/* TỔNG QUAN ĐẦU TƯ LIÊN THỊ TRƯỜNG */}
      <div className="glass-card p-6 bg-[#030b20] border border-white/5 shadow-xl">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Investment Portfolio Overview</h3>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 flex-1 w-full">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Total Portfolio Valuation</p>
              <p className="text-2xl font-black text-white mt-1"><AnimatedCurrency value={totalInvestmentValue} /></p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Stock Asset Valuation</p>
              <p className="text-lg font-bold text-blue-400 mt-1"><AnimatedCurrency value={stockPortfolioCurrentValue} /></p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Gold Asset Valuation</p>
              <p className="text-lg font-bold text-amber-500 mt-1"><AnimatedCurrency value={goldPortfolio.currentValue} /></p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Gold ROI</p>
              <p className={`text-lg font-bold mt-1 ${goldPortfolio.netGain >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                 {goldPortfolio.netGain >= 0 ? '+' : ''}{goldPortfolio.roi.toFixed(2)}%
              </p>
            </div>
          </div>

          <div className="w-full lg:w-56 h-44 flex flex-col items-center justify-center bg-black/20 rounded-2xl p-2 border border-white/5">
            {pieDataOverview.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieDataOverview} cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value" stroke="none" paddingAngle={2}>
                    {pieDataOverview.map((e, idx) => <Cell key={idx} fill={e.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#090d1f', border: '1px solid rgba(255,255,255,0.1)', fontSize: '11px' }} formatter={(val) => formatCurrency(val)} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-xs text-slate-500 italic">No asset values injected</p>}
          </div>
        </div>
      </div>

      <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 w-fit">
        <button onClick={() => setSubModule('stocks')} className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${subModule === 'stocks' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
          <StockIcon size={14} /> Stock Investment
        </button>
        <button onClick={() => setSubModule('gold')} className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${subModule === 'gold' ? 'bg-gradient-to-r from-amber-600 to-yellow-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
          <Coins size={14} /> Gold Investment
        </button>
      </div>

      {/* SUB-MODULE 1: STOCKS */}
      {subModule === 'stocks' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card p-5 bg-[#030b20] border-l-4 border-blue-500 flex flex-col justify-center">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Available Stock Budget</p>
              <p className="text-2xl font-black text-blue-400 mt-2"><AnimatedCurrency value={availableStockBudget} /></p>
              <p className="text-[10px] text-slate-500 mt-1">Real-time synchronized with Asset Allocation hub</p>
            </div>
            <div className="glass-card p-5 bg-[#030b20] border border-white/10 flex flex-col justify-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Market Value Valuation</p>
              <p className="text-2xl font-black text-white mt-1"><AnimatedCurrency value={stockPortfolio.totalMarketValue} /></p>
              <p className="text-[10px] text-slate-500 mt-1">Invested Cap: {formatCurrency(stockPortfolio.totalInvestedCap)}</p>
            </div>
            <div className="glass-card p-5 bg-[#030b20] border border-white/10 flex flex-col justify-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unrealized P/L</p>
              <p className={`text-2xl font-black mt-1 ${stockPortfolio.totalUnrealizedGain >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {stockPortfolio.totalUnrealizedGain >= 0 ? '+' : ''}<AnimatedCurrency value={stockPortfolio.totalUnrealizedGain} />
              </p>
              <p className="text-[10px] text-slate-500 mt-1">ROI: {stockPortfolio.totalROI.toFixed(2)}%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="flex flex-col gap-6">
              <div className="glass-card p-6 bg-[#030b20] border border-blue-500/20 shadow-lg relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-1 ${stockInputType === 'Buy' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Plus size={14} className="text-blue-500" /> Equity Ledger Terminal</h4>
                
                <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 mb-5">
                  <button onClick={() => setStockInputType('Buy')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${stockInputType === 'Buy' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-500 hover:text-white'}`}>BUY STOCK</button>
                  <button onClick={() => setStockInputType('Sell')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${stockInputType === 'Sell' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'text-slate-500 hover:text-white'}`}>SELL STOCK</button>
                </div>

                <form onSubmit={handleAddStockTx} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Ticker</label>
                      <input type="text" value={stockInputTicker} onChange={e => setStockInputTicker(e.target.value.toUpperCase())} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-bold text-sm outline-none focus:border-blue-500 uppercase" placeholder="e.g. FPT" required />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Execution Date</label>
                      <input type="date" value={stockInputDate} onChange={e => setStockInputDate(e.target.value)} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-medium text-sm outline-none" required />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="text-[10px] font-bold text-slate-400">Volume</label>
                        {stockInputType === 'Sell' && <span className="text-[9px] text-blue-500 cursor-pointer" onClick={() => setStockInputVol(currentTickerVol.toString())}>MAX</span>}
                      </div>
                      <input type="number" min="0" value={stockInputVol} onChange={e => setStockInputVol(e.target.value)} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-bold text-sm outline-none focus:border-blue-500" placeholder="Share quantity" required />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Price per Share</label>
                      <input type="number" min="0" value={stockInputPrice} onChange={e => setStockInputPrice(e.target.value)} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-bold text-sm outline-none focus:border-blue-500" placeholder="Execution price" required />
                    </div>
                  </div>
                  
                  <div className="p-3 bg-black/40 border border-white/10 rounded-xl font-bold text-sm text-white flex justify-between items-center mt-2">
                    <span className="text-slate-400 text-xs">{stockInputType === 'Buy' ? 'Total Cost Required' : 'Total Cash Received'}</span>
                    <span className="text-cyan-400">{formatCurrency(stockCostEstimate)}</span>
                  </div>

                  <button type="submit" disabled={stockInputType === 'Buy' ? isStockBuyDisabled : isStockSellDisabled} className={`w-full py-3 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all ${(stockInputType === 'Buy' ? isStockBuyDisabled : isStockSellDisabled) ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : stockInputType === 'Buy' ? 'bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-lg shadow-emerald-500/20' : 'bg-gradient-to-r from-red-600 to-red-400 shadow-lg shadow-red-500/20'}`}>
                    Execute {stockInputType} Order
                  </button>
                </form>
              </div>
            </div>

            <div className="glass-card p-6 bg-[#030b20] border border-white/5 overflow-x-auto flex flex-col h-full">
              <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase flex items-center gap-2 mb-6 border-b border-white/10 pb-3"><Target className="text-blue-500" size={16} /> Portfolio Holdings</h3>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-500 border-b border-white/10">
                    <th className="pb-2">Ticker</th>
                    <th className="pb-2 text-right">Volume</th>
                    <th className="pb-2 text-right">Avg Price</th>
                    <th className="pb-2 text-right">Live Price</th>
                    <th className="pb-2 text-right">Market Value</th>
                    <th className="pb-2 text-right">P/L (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {Object.entries(stockPortfolio.holdings).filter(([_, h]) => h.volume > 0).map(([ticker, h]) => (
                    <tr key={ticker} className="hover:bg-white/[0.01]">
                      <td className="py-3 font-bold text-blue-400">{ticker}</td>
                      <td className="py-3 text-right text-white font-medium">{h.volume.toLocaleString()}</td>
                      <td className="py-3 text-right text-slate-300">{formatCurrency(h.avgPrice)}</td>
                      <td className="py-3 text-right text-slate-300">{isStockMarketLoading ? '...' : formatCurrency(h.currentPrice)}</td>
                      <td className="py-3 text-right text-white font-bold">{formatCurrency(h.marketValue)}</td>
                      <td className="py-3 text-right">
                        <span className={`font-bold ${h.unrealizedGain >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {h.unrealizedGain >= 0 ? '+' : ''}{formatCurrency(h.unrealizedGain)}
                        </span>
                        <span className="block text-[10px] text-slate-500 mt-0.5">{h.roi.toFixed(2)}%</span>
                      </td>
                    </tr>
                  ))}
                  {Object.values(stockPortfolio.holdings).filter(h => h.volume > 0).length === 0 && <tr><td colSpan="6" className="py-6 text-center text-slate-500 italic">No open positions</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card p-6 bg-[#030b20] border border-white/5 overflow-x-auto">
            <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase flex items-center gap-2 mb-6 border-b border-white/10 pb-3"><BarChart2 className="text-blue-500" size={16} /> Equity Ledger Book</h3>
            <div className="max-h-60 overflow-y-auto custom-scrollbar pr-2">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-[#030b20] z-10">
                  <tr className="text-slate-500 border-b border-white/10">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Ticker</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2 text-right">Volume</th>
                    <th className="pb-2 text-right">Exec Price</th>
                    <th className="pb-2 text-right">Value Settled</th>
                    <th className="pb-2 text-center">Act</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {stockTx.map((t) => (
                    <tr key={t.id} className="hover:bg-white/[0.01]">
                      <td className="py-2.5 text-slate-300">{isoToDisplay(t.date)}</td>
                      <td className="py-2.5 text-white font-bold">{t.ticker}</td>
                      <td className={`py-2.5 font-bold ${t.type === 'Buy' ? 'text-emerald-400' : 'text-red-400'}`}>{t.type}</td>
                      <td className="py-2.5 text-right text-white font-medium">{t.volume.toLocaleString()}</td>
                      <td className="py-2.5 text-right text-slate-300">{formatCurrency(t.price)}</td>
                      <td className="py-2.5 text-right text-slate-300 font-bold">{formatCurrency(t.amount)}</td>
                      <td className="py-2.5 text-center"><button onClick={() => handleDeleteStockTx(t.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={14}/></button></td>
                    </tr>
                  ))}
                  {stockTx.length === 0 && <tr><td colSpan="7" className="py-4 text-center text-slate-500 italic">No transactions recorded</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card p-6 bg-[#030b20] border border-cyan-500/20 shadow-[0_0_20px_rgba(34,211,238,0.05)]">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-white/10 pb-4 mb-6 gap-4">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2"><Activity size={16} /> Strategic Equity Projection</h3>
              <button onClick={() => setIsLongTerm(!isLongTerm)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${isLongTerm ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30 shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'}`}>
                <Clock size={14} /> {isLongTerm ? 'Long-term Horizon (10-30Y)' : 'Short-term Horizon (1-5Y)'}
              </button>
            </div>
            
            <div className="flex flex-col lg:flex-row w-full gap-8">
              <div className="w-full lg:w-1/3 flex flex-col gap-6">
                <div className="bg-black/40 p-5 rounded-xl border border-white/5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Avg Net Cash Flow (Monthly)</label>
                  <input type="number" value={localNCF} onChange={(e) => setLocalNCF(Number(e.target.value))} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-bold text-sm outline-none" />
                  
                  <div className="mt-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Investment Ratio</label>
                      <span className="text-xs font-bold text-cyan-400">{stockRatio}%</span>
                    </div>
                    <input type="range" min="10" max="100" step="5" value={stockRatio} onChange={e => setStockRatio(Number(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-lg accent-cyan-500" />
                    <p className="text-[10px] text-slate-500 mt-2 text-right">PMT: {formatCurrency(PMT)} / month</p>
                  </div>
                  
                  <div className="mt-6 border-t border-white/5 pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expected Annual Return</label>
                      <span className="text-xs font-bold text-emerald-400">{forecastReturn}%</span>
                    </div>
                    <input type="range" min="5" max="30" step="1" value={forecastReturn} onChange={e => setForecastReturn(Number(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-lg accent-emerald-500" />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {(isLongTerm ? [10, 20, 30] : [1, 3, 5]).map(year => {
                    const d = stockForecastMilestones[year];
                    return (
                      <div key={year} className="bg-black/40 p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500/50 group-hover:bg-cyan-400 transition-colors"></div>
                        <div className="flex justify-between items-center mb-2 pl-2">
                          <h4 className="text-sm font-black text-white">Year {year}</h4>
                          <span className="text-[10px] text-slate-400">Total Net Gain: <span className="text-emerald-400 font-bold">+{formatCurrency(d?.netGain)}</span></span>
                        </div>
                        <div className="pl-2 flex justify-between items-end">
                          <div>
                            <p className="text-[9px] text-slate-500 uppercase tracking-widest">Principal</p>
                            <p className="text-xs font-bold text-slate-300">{formatCurrency(d?.principal)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[9px] text-cyan-500 font-bold uppercase tracking-widest mb-0.5">Projected Value</p>
                            <p className="text-lg font-black text-white"><AnimatedCurrency value={d?.projected} /></p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="w-full lg:w-2/3 bg-black/20 rounded-xl border border-white/5 p-5 flex flex-col">
                <div style={{ width: '100%', height: '380px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stockForecastData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.5}/>
                          <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`} />
                      <Tooltip contentStyle={{ background: '#090d1f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }} itemStyle={{ color: '#fff' }} formatter={(val) => formatCurrency(val)} />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="Projected" name="Projected Value" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorProjected)" />
                      <Area type="monotone" dataKey="Principal" name="Total Principal" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorPrincipal)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* SUB-MODULE 2: GOLD INVESTMENT */}
      {subModule === 'gold' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card p-5 bg-[#030b20] border-l-4 border-amber-500 flex flex-col justify-center">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Available Gold Budget</p>
              <p className="text-2xl font-black text-amber-400 mt-2"><AnimatedCurrency value={availableGoldBudget} /></p>
              <p className="text-[10px] text-slate-500 mt-1">Real-time synchronized with Asset Allocation hub</p>
            </div>
            <div className="glass-card p-5 bg-[#030b20] border border-white/10 flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Gold Vendor</p>
                <div className="w-full p-3 rounded-xl bg-[#0a1128] border border-white/10 text-white font-semibold text-sm text-center">{GOLD_SETTINGS.brand}</div>
              </div>
              <div className="mt-8 space-y-3">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Current Gold Price</p>
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-center justify-between text-sm text-white/90">
                    <span>Selling Price</span>
                    <span className="font-black">{formatCurrency(GOLD_SETTINGS.sellPrice)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-white/90">
                    <span>Buying Price</span>
                    <span className="font-black">{formatCurrency(GOLD_SETTINGS.buyPrice)}</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-300 mt-2">Live price will update automatically by transaction type.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="flex flex-col gap-6">
              <div className="glass-card p-6 bg-[#030b20] border border-amber-500/20 shadow-lg relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-1 ${goldInputType === 'Buy' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Plus size={14} className="text-amber-500" /> Execute Gold Acquisition</h4>
                <form onSubmit={handleAddGoldTx} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Vendor</label>
                      <div className="p-2.5 bg-black/40 border border-white/10 rounded-lg font-black text-sm text-amber-400 text-center">{GOLD_SETTINGS.brand}</div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Live Price Applied</label>
                      <div className="p-2.5 bg-black/40 border border-white/10 rounded-lg font-bold text-xs text-white text-right">{formatCurrency(goldLivePrice)}</div>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Investment Amount (VND)</label>
                    <input type="number" min="0" max={availableGoldBudget} value={goldInputVND} onChange={e => setGoldInputVND(e.target.value)} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-bold text-sm outline-none focus:border-amber-500" placeholder="Enter investment amount in VND" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Acquisition Date</label>
                    <input type="date" value={goldInputDate} onChange={e => setGoldInputDate(e.target.value)} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-medium text-sm outline-none" required />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Transaction Type</label>
                    <select value={goldInputType} onChange={e => setGoldInputType(e.target.value)} style={{ color: '#ffffff' }} className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white font-medium text-sm outline-none">
                      <option value="Buy">Buy</option>
                      <option value="Sell">Sell</option>
                    </select>
                  </div>
                  <button type="submit" disabled={goldInputType === 'Buy' ? isBuyDisabledGold : isSellDisabledGold} className={`w-full py-3 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all ${(goldInputType === 'Buy' ? isBuyDisabledGold : isSellDisabledGold) ? 'bg-slate-700/80 text-slate-400 cursor-not-allowed border border-slate-600' : 'bg-gradient-to-r from-amber-600 to-yellow-500 hover:shadow-[0_0_15px_rgba(245,158,11,0.4)]'}`}>
                    Execute Gold Order
                  </button>
                </form>
              </div>

              <div className="glass-card p-5 bg-[#030b20] border border-white/5 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Estimated Gold Quantity</p>
                  <p className="text-xs text-slate-500 mt-0.5">Based on current live trade price</p>
                </div>
                <p className="text-xl font-black text-cyan-400">{(goldInputType === 'Buy' ? (goldInputVND ? Number(goldInputVND) / goldLivePrice : 0) : Number(goldInputVol || 0)).toFixed(4)} <span className="text-xs text-slate-400">{GOLD_SETTINGS.unitLabel}</span></p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="glass-card p-5 bg-[#030b20] border border-white/5 flex justify-between items-center group">
                <div className="absolute -inset-1 bg-amber-500/5 opacity-0 group-hover:opacity-100 blur rounded-2xl transition-opacity"></div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Total Vaulted Quantity</p>
                  <p className="text-2xl font-black text-white mt-1">{goldPortfolio.totalVolume.toFixed(4)} <span className="text-xs text-slate-400">{GOLD_SETTINGS.unitLabel}</span></p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Average Purchase Price</p>
                  <p className="text-sm font-bold text-slate-300 mt-1">{formatCurrency(goldPortfolio.avgPrice)} / {GOLD_SETTINGS.unitLabel}</p>
                </div>
              </div>

              <div className="glass-card p-5 bg-[#030b20] border border-white/5 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Current Assets Valuation</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]"><AnimatedCurrency value={goldPortfolio.currentValue} /></p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Active Spot Feed</p>
                  <p className="text-sm font-bold text-slate-300 mt-1">{formatCurrency(sjcMarket.buyPrice)}</p>
                </div>
              </div>

              <div className="glass-card p-5 bg-[#030b20] border border-white/5 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Total Profit Margin</p>
                  <p className={`text-xl font-black ${goldPortfolio.netGain >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{goldPortfolio.netGain >= 0 ? '+' : ''}<AnimatedCurrency value={goldPortfolio.netGain} /></p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">ROI Performance</p>
                  <p className={`text-sm font-black px-2 py-0.5 rounded mt-1 inline-block ${goldPortfolio.netGain >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>{goldPortfolio.roi.toFixed(2)}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 glass-card p-6 bg-[#030b20] border border-white/5 flex flex-col">
              <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-6">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2"><Activity className="text-amber-500" size={16} /> Portfolio Gold Growth</h3>
                <div className="flex gap-1.5 bg-black/40 p-1 rounded-lg border border-white/5">
                  {['1D', '7D', '1M', '1Y'].map(t => (
                    <button key={t} onClick={() => setTimeframeGold(t)} className={`px-2.5 py-1 text-[10px] font-black rounded ${timeframeGold === t ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'text-slate-500 hover:text-slate-300'}`}>{t}</button>
                  ))}
                </div>
              </div>
              <div className="flex-1 min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={goldChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 10 }} hide />
                    <Tooltip contentStyle={{ background: '#090d1f', border: '1px solid rgba(245,158,11,0.2)', color: '#fff', borderRadius: '12px' }} formatter={(val) => formatCurrency(val)} />
                    <Line type="monotone" dataKey="Price" name="Spot Price" stroke="#f59e0b" strokeWidth={3} dot={false} style={{ filter: 'drop-shadow(0 0 6px rgba(245,158,11,0.5))' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 glass-card p-6 bg-[#030b20] border border-white/5 overflow-x-auto">
              <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase flex items-center gap-2 mb-6 border-b border-white/10 pb-3"><BarChart2 className="text-amber-500" size={16} /> Gold Ledger Book</h3>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-500 border-b border-white/10">
                    <th className="pb-2">Date &amp; Time</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Brand</th>
                    <th className="pb-2 text-right">Quantity</th>
                    <th className="pb-2 text-right">Unit Price</th>
                    <th className="pb-2 text-right">Total</th>
                    <th className="pb-2 text-center">Act</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {goldTx.map((t) => (
                    <tr key={t.id} className="hover:bg-white/[0.01]">
                      <td className="py-2.5 text-slate-300">{isoToDisplay(t.date)} {t.datetime ? new Date(t.datetime).toLocaleTimeString() : ''}</td>
                      <td className={`py-2.5 font-bold ${t.type === 'Buy' ? 'text-emerald-400' : 'text-red-400'}`}>{t.type}</td>
                      <td className="py-2.5 text-amber-400 font-bold">{t.brand}</td>
                      <td className="py-2.5 text-right text-white font-medium">{(t.volume || 0).toFixed(4)}</td>
                      <td className="py-2.5 text-right text-slate-300">{formatCurrency(t.price)}</td>
                      <td className="py-2.5 text-right text-slate-300 font-bold">{formatCurrency(t.amount)}</td>
                      <td className="py-2.5 text-center"><button onClick={() => handleDeleteGoldTx(t.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={14}/></button></td>
                    </tr>
                  ))}
                  {goldTx.length === 0 && <tr><td colSpan="7" className="py-4 text-center text-slate-500 italic">No transactions recorded</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};