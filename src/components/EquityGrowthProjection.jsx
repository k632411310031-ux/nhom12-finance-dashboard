import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Target, Clock, Activity, Edit3 } from 'lucide-react';
// Giả định bạn có hàm formatCurrency trong utils, nếu import sai đường dẫn hãy chỉnh lại cho khớp với dự án của bạn
import { formatCurrency } from '../utils/financeMath'; 

export const EquityGrowthProjection = ({ avgNCF }) => {
  // 1. State: Inputs điều khiển
  const [ratio, setRatio] = useState(40); // Tỷ lệ trích lập: 10% - 100%
  const [returnRate, setReturnRate] = useState(15); // Lãi suất kỳ vọng: 5% - 30%
  
  // State: Tickers (5 mã cổ phiếu theo yêu cầu)
  const [tickers, setTickers] = useState([
    { id: 1, symbol: 'FPT', growth: 22 },
    { id: 2, symbol: 'VCB', growth: 16 },
    { id: 3, symbol: 'MWG', growth: 18 },
    { id: 4, symbol: 'HPG', growth: 15 },
    { id: 5, symbol: 'VNM', growth: 12 }
  ]);

  // 2. Logic tính toán dòng tiền
  const safeNCF = Math.max(0, avgNCF || 0);
  const pmt = (safeNCF * ratio) / 100;
  const pmtPerTicker = pmt / 5;

  // 3. Logic Toán học Tài chính (Financial Math) sử dụng useMemo để tối ưu hiệu suất
  const { chartData, milestones } = useMemo(() => {
    // r = Lãi suất tháng
    const r = (returnRate / 100) / 12;
    const PV = 0; // Vốn khởi điểm theo Specs là 0
    
    const data = [];
    const points = [0, 10, 20, 30]; // Các mốc năm trục X
    const calculatedMilestones = {};

    points.forEach(year => {
      const n = year * 12; // Số tháng
      
      // Công thức: FV = PV*(1+r)^n + PMT*(((1+r)^n - 1)/r)
      let FV = 0;
      let principal = PV + (pmt * n);

      if (year === 0) {
        FV = PV;
      } else {
        const compoundFactor = Math.pow(1 + r, n);
        FV = PV * compoundFactor + pmt * ((compoundFactor - 1) / r);
      }

      data.push({
        year: `${year}Y`,
        Principal: principal,
        Projected: FV
      });

      if (year > 0) {
        calculatedMilestones[year] = {
          principal,
          projected: FV,
          netGain: FV - principal
        };
      }
    });

    return { chartData: data, milestones: calculatedMilestones };
  }, [pmt, returnRate]);

  // Hàm hỗ trợ cập nhật Ticker (Mã chứng khoán & % Tăng trưởng)
  const handleTickerChange = (id, field, value) => {
    setTickers(prev => prev.map(t => 
      t.id === id 
        ? { ...t, [field]: field === 'growth' ? Number(value) : value.toUpperCase() } 
        : t
    ));
  };

  // 4. UI Rendering (Tuân thủ thiết kế Glassmorphism & Neon)
  return (
    <div className="glass-card p-6 bg-[#030b20] border border-cyan-500/20 shadow-[0_0_20px_rgba(34,211,238,0.05)] rounded-2xl w-full">
      {/* Tiêu đề & Badge */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-white/10 pb-4 mb-6 gap-4">
        <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
          <Activity size={18} /> Equity Growth Projection
        </h3>
        <div className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold flex items-center gap-2 shadow-[0_0_10px_rgba(34,211,238,0.1)]">
          <Clock size={14} /> 30-Year Horizon Active
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 mb-8">
        {/* Cột Trái: Controllers & Tickers */}
        <div className="w-full lg:w-1/3 flex flex-col gap-6">
          {/* Controllers */}
          <div className="bg-black/40 p-5 rounded-xl border border-white/5 shadow-inner">
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Investment Ratio</label>
                <span className="text-xs font-black text-cyan-400">{ratio}%</span>
              </div>
              <input type="range" min="10" max="100" step="5" value={ratio} onChange={e => setRatio(Number(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-lg accent-cyan-500 cursor-pointer" />
              <div className="mt-3 flex justify-between items-center p-2 bg-white/5 rounded-lg border border-white/5">
                <span className="text-[10px] text-slate-400 uppercase">Monthly Contribution (PMT)</span>
                <span className="text-xs font-bold text-white">{formatCurrency(pmt)}</span>
              </div>
            </div>
            
            <div className="border-t border-white/5 pt-5">
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expected Annual Return</label>
                <span className="text-xs font-black text-emerald-400">{returnRate}%</span>
              </div>
              <input type="range" min="5" max="30" step="1" value={returnRate} onChange={e => setReturnRate(Number(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-lg accent-emerald-500 cursor-pointer" />
            </div>
          </div>

          {/* 5 Tickers */}
          <div className="bg-black/40 p-5 rounded-xl border border-white/5 shadow-inner">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Target size={12} /> Strategic Portfolio (5 Tickers)
            </h4>
            <div className="space-y-2">
              {tickers.map((t) => (
                <div key={t.id} className="flex items-center gap-2 bg-[#0a1128] p-2 rounded-lg border border-white/5 group transition-colors hover:border-white/20">
                  <Edit3 size={12} className="text-slate-500 group-hover:text-cyan-400 transition-colors" />
                  <input type="text" value={t.symbol} onChange={(e) => handleTickerChange(t.id, 'symbol', e.target.value)} className="w-16 bg-transparent text-xs font-bold text-white outline-none uppercase" />
                  <div className="flex-1 text-[10px] text-slate-500">Vol: {formatCurrency(pmtPerTicker)}</div>
                  <div className="flex items-center gap-1">
                    <input type="number" value={t.growth} onChange={(e) => handleTickerChange(t.id, 'growth', e.target.value)} className="w-8 bg-transparent text-xs font-bold text-emerald-400 outline-none text-right" />
                    <span className="text-[10px] text-emerald-500/50">%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cột Phải: Biểu đồ AreaChart */}
        <div className="w-full lg:w-2/3 bg-black/20 rounded-xl border border-white/5 p-5 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <TrendingUp size={120} className="text-cyan-500" />
          </div>
          <div style={{ width: '100%', height: '360px' }} className="z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 11, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(val) => `${(val / 1000000000).toFixed(1)}B`} />
                <Tooltip contentStyle={{ background: '#090d1f', border: '1px solid rgba(34,211,238,0.2)', borderRadius: '12px', fontSize: '12px' }} itemStyle={{ color: '#fff' }} formatter={(val) => formatCurrency(val)} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="Projected" name="Projected Wealth" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorProjected)" activeDot={{ r: 6, fill: '#22d3ee', stroke: '#fff' }} />
                <Area type="monotone" dataKey="Principal" name="Total Principal NCF" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorPrincipal)" activeDot={{ r: 6, fill: '#a855f7', stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3 Cột Mốc Thời Gian (Milestones 10Y - 20Y - 30Y) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[10, 20, 30].map(year => {
          const d = milestones[year];
          return (
            <div key={year} className="bg-[#0a1128]/80 p-5 rounded-xl border border-white/10 relative overflow-hidden group hover:border-cyan-500/50 transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-cyan-500 to-purple-600 opacity-50 group-hover:opacity-100 transition-opacity"></div>
              <div className="flex justify-between items-center mb-3 pl-2">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Target size={14} className="text-cyan-400" /> Year {year}
                </h4>
              </div>
              <div className="pl-2 space-y-3">
                <div className="flex justify-between items-end border-b border-white/5 pb-2">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">Total Principal</p>
                  <p className="text-sm font-bold text-purple-400">{formatCurrency(d?.principal)}</p>
                </div>
                <div className="flex justify-between items-end border-b border-white/5 pb-2">
                  <p className="text-[10px] text-cyan-500 font-bold uppercase tracking-widest">Projected Value</p>
                  <p className="text-lg font-black text-white drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">{formatCurrency(d?.projected)}</p>
                </div>
                <div className="flex justify-between items-end">
                  <p className="text-[10px] text-emerald-500 uppercase tracking-widest">Net Gain</p>
                  <p className="text-sm font-bold text-emerald-400">+{formatCurrency(d?.netGain)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EquityGrowthProjection;