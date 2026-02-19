import React, { useState, useMemo } from 'react';
import { 
  Ship, 
  Target, 
  Plus, 
  Trash2, 
  FileDown, 
  CheckCircle2, 
  Loader2, 
  Calculator,
  ArrowRight,
  Package,
  AlertCircle,
  TrendingUp,
  Boxes,
  X,
  Warehouse,
  Info,
  Layers,
  MapPin,
  ChevronDown,
  Scale,
  Database
} from 'lucide-react';
import { Product, PlannedItem, Transaction } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface Props {
  products: Product[];
  transactions: Transaction[];
}

const ContainerPlanner: React.FC<Props> = ({ products, transactions }) => {
  const [demandKg, setDemandKg] = useState<string>('');
  const [plannedItems, setPlannedItems] = useState<PlannedItem[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  // Form State
  const [selProductId, setSelProductId] = useState('');
  const [selVariantId, setSelVariantId] = useState('');
  const [selWeight, setSelWeight] = useState('');
  const [selCartons, setSelCartons] = useState('');
  const [selStore, setSelStore] = useState('Store 1');

  const totalPlanned = useMemo(() => {
    return plannedItems.reduce((acc, item) => acc + item.weightKg, 0);
  }, [plannedItems]);

  const target = parseFloat(demandKg) || 0;
  const remaining = target - totalPlanned;
  const isComplete = target > 0 && totalPlanned >= target;
  const progressPercent = target > 0 ? Math.min((totalPlanned / target) * 100, 100) : 0;

  const selectedProduct = products.find(p => p.id === selProductId);

  // Calculated Sandbox Availability per Warehouse
  const sandboxStockInfo = useMemo(() => {
    if (!selProductId || !selVariantId) return null;
    
    const stores: ('Store 1' | 'Store 2' | 'ABC Store')[] = ['Store 1', 'Store 2', 'ABC Store'];
    const storeBreakdown = stores.map(store => {
      const stats = transactions
        .filter(t => t.productId === selProductId && t.variantId === selVariantId && t.store === store)
        .reduce((acc, t) => {
          const w = typeof t.weightKg === 'string' ? parseFloat(t.weightKg) : t.weightKg;
          const c = typeof t.cartons === 'string' ? parseInt(t.cartons) : t.cartons;
          if (t.type === 'INWARD') { acc.w += w; acc.c += c; }
          else { acc.w -= w; acc.c -= c; }
          return acc;
        }, { w: 0, c: 0 });
      return { store, weight: stats.w, cartons: stats.c };
    }).filter(s => s.weight > 0 || s.cartons > 0);

    const totalPhysicalWeight = storeBreakdown.reduce((acc, s) => acc + s.weight, 0);
    const totalPhysicalCartons = storeBreakdown.reduce((acc, s) => acc + s.cartons, 0);
    const avgWeight = totalPhysicalCartons > 0 ? totalPhysicalWeight / totalPhysicalCartons : 0;

    // Deduct what is already in our plan simulation
    const alreadyPlannedThisVariant = plannedItems
      .filter(item => item.productId === selProductId && item.variantId === selVariantId)
      .reduce((acc, item) => ({
        w: acc.w + item.weightKg,
        c: acc.c + item.cartons
      }), { w: 0, c: 0 });

    const remainingWeight = Math.max(0, totalPhysicalWeight - alreadyPlannedThisVariant.w);
    const remainingCartons = Math.max(0, totalPhysicalCartons - alreadyPlannedThisVariant.c);

    return { 
      totalPhysicalWeight, 
      totalPhysicalCartons, 
      remainingWeight, 
      remainingCartons,
      storeBreakdown,
      alreadyPlannedThisVariant,
      avgWeight 
    };
  }, [selProductId, selVariantId, transactions, plannedItems]);

  const handleCartonInput = (val: string) => {
    setSelCartons(val);
    const cQty = parseInt(val) || 0;
    if (sandboxStockInfo && cQty > 0) {
      // Suggest weight based on average carton mass of available stock
      const autoWeight = (sandboxStockInfo.avgWeight * cQty).toFixed(2);
      setSelWeight(autoWeight);
    } else {
      setSelWeight('');
    }
  };

  const addItem = () => {
    if (!selProductId || !selVariantId || !selWeight) return;
    const prod = products.find(p => p.id === selProductId);
    const vari = prod?.variants.find(v => v.id === selVariantId);
    
    if (prod && vari) {
      const newItem: PlannedItem = {
        id: crypto.randomUUID(),
        productId: selProductId,
        productName: prod.name,
        variantId: selVariantId,
        size: vari.size,
        weightKg: parseFloat(selWeight),
        cartons: parseInt(selCartons) || 0,
        store: selStore
      };
      // Local state only, no impact on transactions/global stock
      setPlannedItems([...plannedItems, newItem]);
      setSelWeight('');
      setSelCartons('');
    }
  };

  const removeItem = (id: string) => {
    setPlannedItems(plannedItems.filter(i => i.id !== id));
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const dateStr = new Date().toLocaleDateString();

    const addHeader = () => {
      try { doc.addImage(LOGO_URL, 'PNG', 12, 10, 20, 20); } catch (e) {}
      doc.setFontSize(22); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 38, 18);
      doc.setFontSize(14); doc.setTextColor(244, 63, 94);
      doc.text("CONTAINER LOAD IDEA", 38, 25);
      doc.setDrawColor(241, 245, 249); doc.line(12, 32, 198, 32);
    };

    addHeader();

    doc.setFontSize(11); doc.setTextColor(15, 23, 42); 
    doc.text(`Container Demand: ${target.toLocaleString()} KG`, 12, 40);
    doc.text(`Total Planned Load: ${totalPlanned.toLocaleString()} KG`, 12, 46);
    doc.text(`Planning Date: ${dateStr}`, 155, 40);

    autoTable(doc, {
      startY: 52,
      head: [['#', 'Variety Name', 'Size Profile', 'Source Store', 'Cartons', 'Load Weight (KG)']],
      body: plannedItems.map((item, idx) => [
        idx + 1,
        item.productName.toUpperCase(),
        item.size,
        item.store,
        item.cartons,
        item.weightKg.toLocaleString()
      ]),
      theme: 'grid',
      headStyles: { fillColor: [244, 63, 94] },
      styles: { fontSize: 9 },
      margin: { left: 12, right: 12 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(12); doc.setTextColor(244, 63, 94); doc.setFont("helvetica", "bold");
    if (isComplete) {
      doc.text("STATUS: FULLY LOADED - DEMAND SATISFIED", 12, finalY);
    } else {
      doc.text(`STATUS: UNDER CAPACITY - REMAINING: ${remaining.toLocaleString()} KG`, 12, finalY);
    }

    doc.save(`ST_Container_Load_Idea_${dateStr.replace(/\//g, '-')}.pdf`);
    setIsExporting(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black bg-gradient-to-br from-rose-500 to-rose-700 bg-clip-text text-transparent uppercase italic tracking-tighter leading-none mb-2">Container Load Idea</h2>
          <div className="flex items-center space-x-3 text-slate-400">
             <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse"></div>
             <p className="text-[10px] font-black uppercase tracking-[0.4em]">Strategic Shipment Simulation & Calculation</p>
          </div>
        </div>
        <button 
          onClick={handleExportPDF} 
          disabled={isExporting || plannedItems.length === 0}
          className="bg-slate-900 text-white font-black px-8 py-4 rounded-2xl flex items-center space-x-3 shadow-xl hover:bg-black transition-all disabled:opacity-50"
        >
          {isExporting ? <Loader2 size={18} className="animate-spin" /> : <FileDown size={18} />}
          <span className="text-[10px] font-black uppercase tracking-widest">Download Load Idea PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Control Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border-2 border-slate-100 dark:border-slate-800 shadow-2xl">
            <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8 flex items-center gap-3">
              <Target className="text-rose-500" size={24} />
              Define Demand
            </h3>
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Total Target (KG)</label>
              <div className="relative">
                <Target className="absolute left-5 top-1/2 -translate-y-1/2 text-rose-500" size={20} />
                <input 
                  type="number" 
                  value={demandKg} 
                  onChange={e => setDemandKg(e.target.value)}
                  placeholder="e.g. 25000" 
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-3xl pl-14 pr-6 py-5 font-black text-2xl outline-none focus:border-rose-500 transition-all dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* ADD ALLOCATION CARD */}
          <div className="bg-slate-900 dark:bg-slate-950 rounded-[3.5rem] p-10 border-2 border-emerald-500/20 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-all duration-1000 group-hover:scale-110">
               <Boxes size={220} className="text-emerald-400" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                  <Plus size={20} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter leading-none">Add Allocation</h3>
                  <p className="text-emerald-400/50 text-[8px] font-black uppercase tracking-[0.4em] mt-1.5">Cargo Manifest Entry</p>
                </div>
              </div>
              
              <div className="space-y-6">
                 <div className="space-y-2.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1 flex items-center gap-2">
                     <Package size={12} className="text-emerald-500" /> Seafood Variety
                   </label>
                   <div className="relative">
                     <select 
                       value={selProductId} 
                       onChange={e => { setSelProductId(e.target.value); setSelVariantId(''); }}
                       className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-2xl pl-5 pr-10 py-4 font-black text-[13px] outline-none focus:border-emerald-500 appearance-none cursor-pointer uppercase italic"
                     >
                       <option value="" className="bg-slate-900">Select Variety...</option>
                       {products.map(p => <option key={p.id} value={p.id} className="bg-slate-900">{p.name}</option>)}
                     </select>
                     <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
                   </div>
                 </div>

                 <div className="space-y-2.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1 flex items-center gap-2">
                     <Layers size={12} className="text-emerald-500" /> Size Profile
                   </label>
                   <div className="relative">
                     <select 
                       value={selVariantId} 
                       disabled={!selProductId}
                       onChange={e => setSelVariantId(e.target.value)}
                       className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-2xl pl-5 pr-10 py-4 font-black text-[13px] outline-none focus:border-emerald-500 appearance-none cursor-pointer disabled:opacity-30 transition-all uppercase"
                     >
                       <option value="" className="bg-slate-900">Select Size...</option>
                       {selectedProduct?.variants.map(v => <option key={v.id} value={v.id} className="bg-slate-900">{v.size}</option>)}
                     </select>
                     <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
                   </div>
                 </div>

                 {/* LIVE STOCK BREAKDOWN PANEL */}
                 {sandboxStockInfo && (
                   <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                         <Database size={14} className="text-emerald-400" />
                         <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">stock in hand</span>
                      </div>
                      <div className="space-y-3">
                         {sandboxStockInfo.storeBreakdown.map((s, idx) => (
                           <div key={idx} className="flex justify-between items-center text-[11px] font-bold text-slate-400">
                              <div className="flex items-center gap-2">
                                 <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
                                 <span className="uppercase tracking-tighter">{s.store}</span>
                              </div>
                              <div className="flex items-center gap-4">
                                 <span>{s.cartons} <span className="opacity-40 font-black text-[9px]">CTN</span></span>
                                 <span className="text-slate-200">{s.weight.toLocaleString()} <span className="opacity-40 font-black text-[9px]">KG</span></span>
                              </div>
                           </div>
                         ))}
                         <div className="pt-3 border-t border-white/5 flex justify-between items-center text-emerald-400">
                            <span className="text-[10px] font-black uppercase tracking-widest">Net Available</span>
                            <span className="text-lg font-black italic">{sandboxStockInfo.remainingWeight.toLocaleString()} <span className="text-[10px] opacity-60 italic">KG</span></span>
                         </div>
                      </div>
                   </div>
                 )}

                 <div className="space-y-2.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1 flex items-center gap-2">
                     <MapPin size={12} className="text-emerald-500" /> Dispatch Source Store
                   </label>
                   <div className="relative">
                     <select 
                       value={selStore} 
                       disabled={!selVariantId}
                       onChange={e => setSelStore(e.target.value as any)}
                       className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-2xl pl-5 pr-10 py-4 font-black text-[13px] outline-none appearance-none cursor-pointer disabled:opacity-30 uppercase"
                     >
                       <option value="Store 1" className="bg-slate-900">Store 1</option>
                       <option value="Store 2" className="bg-slate-900">Store 2</option>
                       <option value="ABC Store" className="bg-slate-900">ABC Store</option>
                     </select>
                     <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
                   </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2.5">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Planned Cartons</label>
                     <input 
                       type="number" 
                       value={selCartons}
                       disabled={!selVariantId}
                       onChange={e => handleCartonInput(e.target.value)}
                       placeholder="0"
                       className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-2xl px-5 py-4 font-black text-lg outline-none focus:border-emerald-500 transition-all placeholder:text-slate-700 disabled:opacity-30"
                     />
                   </div>
                   <div className="space-y-2.5">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Calculated Mass (KG)</label>
                     <input 
                       type="number" 
                       value={selWeight}
                       disabled={!selVariantId}
                       onChange={e => setSelWeight(e.target.value)}
                       placeholder="0.00"
                       className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-2xl px-5 py-4 font-black text-lg outline-none focus:border-emerald-500 transition-all placeholder:text-slate-700 disabled:opacity-30"
                     />
                   </div>
                 </div>

                 <button 
                   onClick={addItem}
                   disabled={!selWeight || !selVariantId}
                   className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-5 rounded-2xl font-black uppercase text-[12px] tracking-[0.3em] shadow-xl transition-all transform active:scale-[0.98] disabled:opacity-30 mt-4 flex items-center justify-center gap-3"
                 >
                   <Plus size={18} />
                   Add to Plan
                 </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right List Panel */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] border-2 border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col min-h-[750px]">
            <div className="p-10 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
               <div>
                 <h3 className="text-2xl font-black uppercase italic tracking-tighter">Plan Items Registry</h3>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Simulated Load Output (No Real Inventory Deducted)</p>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
              {plannedItems.map((item) => (
                <div key={item.id} className="group bg-slate-50 dark:bg-slate-800/40 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:border-emerald-500 mb-4 transition-all shadow-sm">
                   <div className="flex items-center space-x-6">
                      <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-inner">
                         <TrendingUp className="text-emerald-500" size={24} />
                      </div>
                      <div>
                         <h4 className="text-base font-black uppercase italic tracking-tight">{item.productName}</h4>
                         <p className="text-[10px] font-black text-slate-400 uppercase">Size: {item.size} • Source: {item.store} • Units: {item.cartons}</p>
                      </div>
                   </div>
                   <div className="flex items-center space-x-12">
                      <div className="text-right">
                         <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Assigned Load</p>
                         <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">
                           {item.weightKg.toLocaleString()} <span className="text-xs opacity-40">KG</span>
                         </span>
                      </div>
                      <button onClick={() => removeItem(item.id)} className="w-12 h-12 bg-white dark:bg-slate-800 text-slate-300 hover:text-rose-500 rounded-xl flex items-center justify-center transition-all"><Trash2 size={20} /></button>
                   </div>
                </div>
              ))}
              {plannedItems.length === 0 && (
                <div className="flex flex-col items-center justify-center py-40 opacity-10 grayscale scale-125">
                   <Ship size={120} strokeWidth={1} />
                   <p className="text-sm font-black uppercase tracking-[0.5em] mt-8">Manifest Empty</p>
                </div>
              )}
            </div>

            <div className="p-10 bg-[#0f172a] text-white flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="grid grid-cols-3 gap-10 w-full">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Planned</p>
                      <p className="text-3xl font-black italic tracking-tighter tabular-nums">{totalPlanned.toLocaleString()} <span className="text-xs opacity-40">KG</span></p>
                   </div>
                   <div className="space-y-1 border-x border-white/5 px-10">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Demand</p>
                      <p className="text-3xl font-black italic tracking-tighter tabular-nums text-rose-400">{target.toLocaleString()} <span className="text-xs opacity-40">KG</span></p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Remaining</p>
                      <p className={`text-3xl font-black italic tracking-tighter tabular-nums ${remaining <= 0 ? 'text-green-400' : 'text-yellow-400'}`}>
                        {remaining <= 0 ? '0.0' : remaining.toLocaleString()} <span className="text-xs opacity-40">KG</span>
                      </p>
                   </div>
                </div>
                {plannedItems.length > 0 && (
                   <button onClick={() => setPlannedItems([])} className="shrink-0 flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 hover:text-rose-400 transition-colors">
                      <X size={14} /> Clear Workspace
                   </button>
                )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ContainerPlanner;