import React, { useState } from 'react';
import { LayoutDashboard, ArrowDownToLine, ArrowUpFromLine, Activity, PieChart, TrendingUp, Plus, Bot, Sparkles, X } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DashboardTab, TransactionTab, AllocationTab, StockInvestmentTab, NetCashFlowTab } from './components/Tabs';
import { formatCurrency } from './utils/financeMath';

const TABS = [
  { id: 'home', label: 'Home Dashboard', icon: LayoutDashboard },
  { id: 'income', label: 'Cash Inflow', icon: ArrowDownToLine },
  { id: 'expense', label: 'Cash Outflow', icon: ArrowUpFromLine },
  { id: 'netflow', label: 'Net Cash Flow', icon: Activity },
  { id: 'allocation', label: 'Asset Allocation', icon: PieChart },
  { id: 'stocks', label: 'Investment', icon: TrendingUp },
];

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showAI, setShowAI] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // States đồng bộ LocalStorage kèm Dummy Data mẫu cực kỳ chuẩn chỉnh
  const [incomes, setIncomes] = useLocalStorage('neo_incomes', []);
  const [expenses, setExpenses] = useLocalStorage('neo_expenses', []);
  const [allocation, setAllocation] = useLocalStorage('neo_allocation', { 
    Stocks: 40, BankSavings: 20, Cash: 20, Gold: 10, USDReserve: 10 
  });
  const [stocks, setStocks] = useLocalStorage('neo_stocks', [
    { ticker: 'FPT', return: 22 },
    { ticker: 'VCB', return: 16 },
    { ticker: 'MWG', return: 18 },
    { ticker: 'HPG', return: 15 },
    { ticker: 'VNM', return: 12 }
  ]);

  const totalIncome = incomes.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalExpense = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const netCashFlow = totalIncome - totalExpense;

  // State hỗ trợ form thêm nhanh giao dịch trên nút nổi (FAB)
  const [quickForm, setQuickForm] = useState({ type: 'Income', category: '', amount: '' });
  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickForm.category || !quickForm.amount) return;
    const newRecord = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      category: quickForm.category,
      amount: Number(quickForm.amount),
      note: 'Added via Quick FAB'
    };
    if (quickForm.type === 'Income') {
      setIncomes([newRecord, ...incomes]);
    } else {
      setExpenses([newRecord, ...expenses]);
    }
    setQuickForm({ type: 'Income', category: '', amount: '' });
    setShowQuickAdd(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0B0D14] text-slate-100 relative">
      
      {/* Sidebar thiết kế Kính Đen cực sang trọng */}
      <aside className="w-72 bg-[#151822] rounded-r-[2rem] shadow-[0_25px_70px_rgba(0,0,0,0.35)] flex flex-col z-20 overflow-hidden">
        <div className="px-8 py-7">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.25)]">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">Neo Wealth</h1>
              <p className="text-sm text-slate-400 mt-1">Premium fintech simulator</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-4 rounded-tr-2xl rounded-br-2xl transition-all duration-300 group ${
                  isActive
                    ? 'bg-white/10 text-[#c084fc] border-l-2 border-purple-500 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] font-semibold'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-[#c084fc]' : 'text-slate-400 group-hover:text-slate-100'} />
                <span className="text-sm tracking-wide text-left">{tab.label}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="px-8 py-6 bg-[#121827]">
          <div className="text-xs text-slate-500">Available capital</div>
          <div className="mt-2 text-2xl font-bold tracking-tight text-white">{formatCurrency(netCashFlow)}</div>
        </div>
      </aside>

      {/* Vùng Content Chính */}
      <main className="flex-1 overflow-y-auto p-10 z-10 relative">
        <header className="mb-10">
          <div className="inline-flex flex-col gap-3 bg-[#151822] rounded-[2rem] p-8 shadow-[0_25px_70px_rgba(0,0,0,0.2)]">
            <h2 className="text-3xl font-bold tracking-tight text-white">{TABS.find((t) => t.id === activeTab)?.label}</h2>
            <p className="max-w-2xl text-sm text-slate-400">A cleaner finance workspace built with modern neo-bank clarity, deep surfaces, and calm spacing.</p>
          </div>
        </header>

        <section className="space-y-10">
          {activeTab === 'home' && <DashboardTab incomes={incomes} expenses={expenses} netCashFlow={netCashFlow} />}
          {activeTab === 'income' && <TransactionTab type="Income" data={incomes} setData={setIncomes} />}
          {activeTab === 'expense' && <TransactionTab type="Expense" data={expenses} setData={setExpenses} />}
          {activeTab === 'netflow' && <NetCashFlowTab incomes={incomes} expenses={expenses} />}
          {activeTab === 'allocation' && <AllocationTab netCashFlow={netCashFlow} />}
          {activeTab === 'stocks' && <StockInvestmentTab avgNCF={netCashFlow} stocks={stocks} setStocks={setStocks} />}
        </section>
      </main>

      {/* FAB Thêm nhanh */}
      <button 
        onClick={() => setShowQuickAdd(!showQuickAdd)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-tr from-purple-600 to-cyan-500 rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(168,85,247,0.4)] hover:scale-110 active:scale-95 transition-all z-40 group"
      >
        <Plus color="white" size={28} className="group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {showQuickAdd && (
        <div className="fixed bottom-28 right-8 w-80 bg-[#151822] rounded-3xl p-6 z-50 shadow-[0_20px_70px_rgba(0,0,0,0.28)] animate-in fade-in slide-in-from-bottom-6 duration-200">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-semibold text-white flex items-center gap-2"><Sparkles size={16} className="text-purple-400" /> Quick ledger</h4>
            <button onClick={() => setShowQuickAdd(false)} className="text-slate-400 hover:text-white"><X size={16} /></button>
          </div>
          <form onSubmit={handleQuickSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 bg-[#0F1220] p-1.5 rounded-2xl">
              <button type="button" onClick={() => setQuickForm({ ...quickForm, type: 'Income' })} className={`py-2 text-xs font-semibold rounded-xl transition-all ${quickForm.type === 'Income' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-100'}`}>
                Income
              </button>
              <button type="button" onClick={() => setQuickForm({ ...quickForm, type: 'Expense' })} className={`py-2 text-xs font-semibold rounded-xl transition-all ${quickForm.type === 'Expense' ? 'bg-pink-500/20 text-pink-300' : 'text-slate-400 hover:text-slate-100'}`}>
                Expense
              </button>
            </div>
            <input type="text" placeholder="Category name" value={quickForm.category} onChange={e => setQuickForm({ ...quickForm, category: e.target.value })} className="w-full bg-[#1E2230] rounded-xl h-12 px-4 text-sm text-white placeholder:text-slate-500 focus:ring-2 focus:ring-purple-500 focus:outline-none" required />
            <input type="number" placeholder="Amount (VND)" value={quickForm.amount} onChange={e => setQuickForm({ ...quickForm, amount: e.target.value })} className="w-full bg-[#1E2230] rounded-xl h-12 px-4 text-sm text-white placeholder:text-slate-500 focus:ring-2 focus:ring-purple-500 focus:outline-none" required />
            <button type="submit" className="w-full h-12 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-semibold text-sm text-white shadow-md">Post transaction</button>
          </form>
        </div>
      )}

      {/* AI Assistant */}
      <button 
        onClick={() => setShowAI(!showAI)}
        className="fixed bottom-8 right-28 w-16 h-16 bg-[#151822] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.15)] transition-all z-40 hover:bg-white/5"
      >
        <Bot className="text-[#22d3ee]" size={26} />
      </button>

      {showAI && (
        <div className="fixed bottom-28 right-28 w-85 bg-[#151822] rounded-3xl p-5 z-50 shadow-[0_20px_70px_rgba(0,0,0,0.28)] animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
            <Bot className="text-[#22d3ee]" size={18} />
            <span className="text-sm font-semibold text-white">Neo AI Copilot v1.0</span>
          </div>
          <p className="text-sm italic text-slate-300 leading-relaxed">
            The cross-market investment analytics engine is ready. Compare growth stock returns with physical gold hedging assets in real time.
          </p>
        </div>
      )}

    </div>
  );
}

export default App;