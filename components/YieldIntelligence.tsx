import React, { useState, useMemo } from 'react';
import { 
  Zap, 
  Calendar, 
  ArrowRight, 
  FileDown, 
  Loader2, 
  TrendingUp, 
  TrendingDown, 
  Scale, 
  Package, 
  Activity,
  History,
  Target,
  ChevronRight,
  ClipboardCheck,
  SearchCheck,
  Building,
  Layers,
  ShoppingCart,
  Box,
  Tag
} from 'lucide-react';
import { Product, SeafoodPurchase, Transaction } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface VariantBreakdown {
  size: string;
  weight: number;
  cartons: number;
}

interface YieldRow {
  productId: string;
  name: string;
  rawWeight: number;
  expectedInward: number; // Raw + 5%
  actualInward: number;
  totalCartons: number;
  variance: number;
  efficiency: number;
  variantDetails: VariantBreakdown[];
}

const YieldIntelligence: React.FC<{ 
  products: Product[]; 
  purchases: SeafoodPurchase[]; 
  transactions: Transaction[]; 
}> = ({ products, purchases, transactions }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [selProductId, setSelProductId] = useState('All');
  
  const today = new Date().toISOString().split('T')[0];
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  
  // Separate Ranges for Purchase and Inward
  const [purchaseRange, setPurchaseRange] = useState({ from: firstOfMonth, to: today });
  const [inwardRange, setInwardRange] = useState({ from: firstOfMonth, to: today });

  const analysisData = useMemo(() => {
    const list: YieldRow[] = [];
    
    products.forEach(p => {
      if (selProductId !== 'All' && selProductId !== p.id) return;

      // 1. Raw Purchases Weight (Using Purchase Range)
      const raw = purchases
        .filter(buy => 
          buy.productId === p.id && 
          buy.date >= purchaseRange.from && 
          buy.date <= purchaseRange.to
        )
        .reduce((acc, buy) => acc + buy.weightKg, 0);

      // 2. Actual Frozen Inward Data (Using Inward Range)
      const inwardTransactions = transactions.filter(t => 
        t.productId === p.id && 
        t.type === 'INWARD' && 
        t.date >= inwardRange.from && 
        t.date <= inwardRange.to
      );

      const inwardWeight = inwardTransactions.reduce((acc, t) => acc + (typeof t.weightKg === 'string' ? parseFloat(t.weightKg) : t.weightKg), 0);
      const inwardCartons = inwardTransactions.reduce((acc, t) => acc + (typeof t.cartons === 'string' ? parseInt(t.cartons) : t.cartons), 0);

      // 3. Size/Variant Breakdown
      const variantMap: Record<string, { weight: number, cartons: number }> = {};
      inwardTransactions.forEach(t => {
        const variant = p.variants.find(v => v.id === t.variantId);
        const sizeName = variant?.size || 'Unknown';
        if (!variantMap[sizeName]) variantMap[sizeName] = { weight: 0, cartons: 0 };
        
        variantMap[sizeName].weight += (typeof t.weightKg === 'string' ? parseFloat(t.weightKg) : t.weightKg);
        variantMap[sizeName].cartons += (typeof t.cartons === 'string' ? parseInt(t.cartons) : t.cartons);
      });

      const variantDetails: VariantBreakdown[] = Object.entries(variantMap).map(([size, data]) => ({
        size,
        weight: data.weight,
        cartons: data.cartons
      })).sort((a, b) => b.weight - a.weight);

      if (raw > 0 || inwardWeight > 0) {
        const expected = raw * 1.05; // 5% expected glazing increase
        const variance = inwardWeight - expected;
        const efficiency = raw > 0 ? (inwardWeight / expected) * 100 : 0;

        list.push({
          productId: p.id,
          name: p.name,
          rawWeight: raw,
          expectedInward: expected,
          actualInward: inwardWeight,
          totalCartons: inwardCartons,
          variance,
          efficiency,
          variantDetails
        });
      }
    });

    return list.sort((a, b) => b.rawWeight - a.rawWeight);
  }, [products, purchases, transactions, purchaseRange, inwardRange, selProductId]);

  const stats = useMemo(() => {
    const rawTotal = analysisData.reduce((a, b) => a + b.rawWeight, 0);
    const actualTotal = analysisData.reduce((a, b) => a + b.actualInward, 0);
    const expectedTotal = analysisData.reduce((a, b) => a + b.expectedInward, 0);
    const cartonsTotal = analysisData.reduce((a, b) => a + b.totalCartons, 0);
    return { rawTotal, actualTotal, expectedTotal, cartonsTotal, variance: actualTotal - expectedTotal };
  }, [analysisData]);

  const generatePDF = async () => {
    setIsExporting(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const dateStr = new Date().toLocaleDateString();

    const addHeader = () => {
      try { doc.addImage(LOGO_URL, 'PNG', 12, 10, 20, 20); } catch (e) {}
      doc.setFontSize(22); doc.setTextColor(30, 41, 59); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 35, 18);
      doc.setFontSize(14); doc.setTextColor(37, 99, 235);
      doc.text("YIELD PRODUCTION EFFICIENCY REPORT", 35, 25);
      doc.setDrawColor(241, 245, 249); doc.line(12, 32, 198, 32);
    };

    addHeader();
    doc.setFontSize(9); doc.setTextColor(100, 116, 139);
    doc.text(`Procurement Timeline: ${purchaseRange.from} to ${purchaseRange.to}`, 12, 40);
    doc.text(`Production Timeline: ${inwardRange.from} to ${inwardRange.to}`, 12, 45);
    doc.text(`Reference ID: ST/YIELD/${Date.now()}`, 150, 40);

    // Yield logic description
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(12, 50, 186, 15, 2, 2, 'F');
    doc.setFontSize(8); doc.setTextColor(100);
    doc.text("Efficiency Logic: Expected Inward = Raw Weight + 5% (Glazing/Processing Target).", 16, 56);
    doc.text("Variance shows the delta between Actual Inward and Expected (Positive means higher yield).", 16, 60);

    autoTable(doc, {
      startY: 70,
      head: [['Variety Identity', 'Raw Load', 'Expected (5%+)', 'Actual Frozen', 'Composition (Size x Qty)', 'Efficiency %']],
      body: analysisData.map(r => [
        r.name.toUpperCase(),
        r.rawWeight.toLocaleString(),
        r.expectedInward.toLocaleString(),
        `${r.actualInward.toLocaleString()} KG\n(${r.totalCartons} CTN)`,
        r.variantDetails.map(vd => `${vd.size}: ${vd.weight}kg`).join('\n'),
        `${r.efficiency.toFixed(1)}%`
      ]),
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 7 },
      margin: { left: 12, right: 12 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 25;
    doc.setDrawColor(200); doc.line(15, finalY, 70, finalY); doc.line(130, finalY, 185, finalY);
    doc.setFontSize(10); doc.setTextColor(71, 85, 105);
    doc.text("Prepared By Operations", 25, finalY + 6);
    doc.text("Management Verification", 140, finalY + 6);

    doc.save(`ST_YieldAnalysis_Detailed_${dateStr.replace(/\//g, '-')}.pdf`);
    setIsExporting(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-3 bg-blue-500/10 px-4 py-1.5 rounded-full w-fit mb-4 border border-blue-500/20 shadow-sm animate-pulse">
             <Zap size={14} className="text-blue-600" />
             <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Yield Intelligence Protocol</span>
          </div>
          <h2 className="text-5xl font-black bg-gradient-to-br from-blue-600 to-blue-900 bg-clip-text text-transparent uppercase italic tracking-tighter leading-none">Production Efficiency</h2>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.4em] mt-3">Raw Procurement vs Detailed Frozen Output Matrix</p>
        </div>
        <button 
          onClick={generatePDF} 
          disabled={isExporting || analysisData.length === 0}
          className="bg-slate-900 text-white font-black px-10 py-5 rounded-[1.8rem] flex items-center space-x-3 shadow-2xl hover:bg-black transition-all disabled:opacity-50 active:scale-95"
        >
          {isExporting ? <Loader2 size={20} className="animate-spin" /> : <FileDown size={20} />}
          <span className="text-[11px] font-black uppercase tracking-[0.2em]">Detailed Ledger PDF</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 border border-slate-100 dark:border-slate-800 shadow-2xl space-y-8">
        <div className="flex flex-col xl:flex-row gap-8 items-center">
            {/* Purchase Range */}
            <div className="relative flex-1 w-full space-y-3">
              <div className="flex items-center gap-2 px-1">
                 <ShoppingCart size={14} className="text-[#4F46E5]" />
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Raw Procurement Date Range</label>
              </div>
              <div className="flex items-center bg-slate-50 dark:bg-slate-800 rounded-3xl pl-16 pr-8 py-5 border-2 border-transparent focus-within:border-[#4F46E5]/20 transition-all relative">
                 <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-[#4F46E5]" size={20} />
                 <input type="date" value={purchaseRange.from} onChange={e => setPurchaseRange({...purchaseRange, from: e.target.value})} className="bg-transparent font-black text-slate-900 dark:text-white outline-none w-full" />
                 <ArrowRight size={16} className="mx-6 text-slate-300" />
                 <input type="date" value={purchaseRange.to} onChange={e => setPurchaseRange({...purchaseRange, to: e.target.value})} className="bg-transparent font-black text-slate-900 dark:text-white outline-none w-full" />
              </div>
            </div>

            {/* Inward Range */}
            <div className="relative flex-1 w-full space-y-3">
              <div className="flex items-center gap-2 px-1">
                 <Layers size={14} className="text-blue-600" />
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Production Inward Date Range</label>
              </div>
              <div className="flex items-center bg-slate-50 dark:bg-slate-800 rounded-3xl pl-16 pr-8 py-5 border-2 border-transparent focus-within:border-blue-500/20 transition-all relative">
                 <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
                 <input type="date" value={inwardRange.from} onChange={e => setInwardRange({...inwardRange, from: e.target.value})} className="bg-transparent font-black text-slate-900 dark:text-white outline-none w-full" />
                 <ArrowRight size={16} className="mx-6 text-slate-300" />
                 <input type="date" value={inwardRange.to} onChange={e => setInwardRange({...inwardRange, to: e.target.value})} className="bg-transparent font-black text-slate-900 dark:text-white outline-none w-full" />
              </div>
            </div>
        </div>

        <div className="flex justify-center border-t border-slate-50 dark:border-white/5 pt-8">
            <div className="relative w-full max-w-xl">
              <SearchCheck className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <select 
                value={selProductId} 
                onChange={e => setSelProductId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-3xl pl-16 pr-10 py-6 font-black text-xs uppercase italic outline-none focus:border-blue-500/20 appearance-none cursor-pointer"
              >
                 <option value="All">All Varieties (Global View)</option>
                 {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
         <div className="bg-[#0f172a] rounded-[3rem] p-10 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><Activity size={120} /></div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Selected Raw Load</p>
            <h4 className="text-4xl font-black italic tracking-tighter tabular-nums">{stats.rawTotal.toLocaleString()} <span className="text-sm opacity-40">KG</span></h4>
         </div>
         <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden group">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Expected (+5%)</p>
            <h4 className="text-4xl font-black italic tracking-tighter tabular-nums text-blue-600">{stats.expectedTotal.toLocaleString()} <span className="text-sm opacity-40">KG</span></h4>
         </div>
         <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden group">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Inward Frozen</p>
            <h4 className="text-4xl font-black italic tracking-tighter tabular-nums text-slate-900 dark:text-white">{stats.actualTotal.toLocaleString()} <span className="text-sm opacity-40">KG</span></h4>
            <div className="mt-2 flex items-center gap-2 text-blue-600">
               <Box size={14} />
               <span className="text-xs font-black uppercase tracking-widest">{stats.cartonsTotal.toLocaleString()} Cartons</span>
            </div>
         </div>
         <div className={`rounded-[3rem] p-10 border-b-[8px] shadow-2xl relative overflow-hidden group transition-colors ${stats.variance >= 0 ? 'bg-emerald-600 border-emerald-800 text-white' : 'bg-rose-600 border-rose-800 text-white'}`}>
            <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-2">Yield Variance</p>
            <h4 className="text-4xl font-black italic tracking-tighter tabular-nums flex items-center gap-3">
               {stats.variance >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
               {stats.variance.toLocaleString()} <span className="text-sm opacity-40">KG</span>
            </h4>
         </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[4rem] border border-slate-100 dark:border-slate-800 shadow-3xl overflow-hidden">
        <div className="grid grid-cols-12 bg-slate-900 text-white font-black text-[11px] uppercase tracking-widest">
           <div className="col-span-3 px-12 py-8 italic">Variety Identity</div>
           <div className="col-span-2 px-4 py-8 text-center border-l border-white/5">Raw Mass</div>
           <div className="col-span-2 px-4 py-8 text-center border-l border-white/5">Expected (+5%)</div>
           <div className="col-span-3 px-4 py-8 text-center border-l border-white/5">Actual Frozen & Composition</div>
           <div className="col-span-2 px-12 py-8 text-right border-l border-white/5">Efficiency</div>
        </div>

        <div className="divide-y divide-slate-50 dark:divide-slate-800">
           {analysisData.map((row, idx) => (
             <div key={idx} className="grid grid-cols-12 items-start hover:bg-blue-50/30 dark:hover:bg-white/5 transition-all">
                <div className="col-span-3 px-12 py-10">
                   <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-inner">
                         <Package size={24} className="text-slate-400" />
                      </div>
                      <div>
                         <h5 className="font-black text-[16px] text-slate-900 dark:text-white uppercase italic tracking-tight">{row.name}</h5>
                         <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Efficiency Node: {(row.efficiency).toFixed(1)}%</p>
                      </div>
                   </div>
                </div>
                <div className="col-span-2 px-4 py-10 text-center">
                   <span className="text-lg font-black text-slate-600 dark:text-slate-400 tabular-nums">{row.rawWeight.toLocaleString()} <span className="text-[9px] opacity-40">KG</span></span>
                </div>
                <div className="col-span-2 px-4 py-10 text-center">
                   <span className="text-lg font-black text-blue-500 tabular-nums">{row.expectedInward.toLocaleString()} <span className="text-[9px] opacity-40">KG</span></span>
                </div>
                <div className="col-span-3 px-4 py-10">
                   <div className="flex flex-col items-center gap-4">
                      <div className="text-center">
                         <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter italic">{row.actualInward.toLocaleString()} <span className="text-[10px] opacity-40">KG</span></span>
                         <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-1">{row.totalCartons.toLocaleString()} Total Units</p>
                      </div>
                      
                      {/* BREAKDOWN SUB-SECTION */}
                      {row.variantDetails.length > 0 && (
                        <div className="w-full max-w-[240px] bg-slate-50 dark:bg-white/5 rounded-2xl p-4 border border-slate-100 dark:border-white/5 space-y-3 shadow-inner">
                           <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
                              <Layers size={12} className="text-slate-400" />
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">Size Composition</span>
                           </div>
                           <div className="space-y-2">
                              {row.variantDetails.map((vd, vIdx) => (
                                <div key={vIdx} className="flex justify-between items-center text-[10px] font-bold">
                                   <div className="flex items-center gap-2">
                                      <Tag size={10} className="text-blue-500" />
                                      <span className="text-slate-900 dark:text-slate-200 italic">{vd.size}</span>
                                   </div>
                                   <div className="flex items-center gap-3 text-slate-500">
                                      <span>{vd.weight.toLocaleString()}kg</span>
                                      <span className="text-[8px] bg-white dark:bg-slate-800 px-1.5 rounded-md border border-slate-100 dark:border-white/5 font-black">{vd.cartons}ctn</span>
                                   </div>
                                </div>
                              ))}
                           </div>
                        </div>
                      )}
                   </div>
                </div>
                <div className="col-span-2 px-12 py-10 text-right">
                   <div className={`inline-flex flex-col items-end px-8 py-4 rounded-[2rem] border-2 shadow-xl ${row.variance >= 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-rose-50 border-rose-200 text-rose-600'}`}>
                      <span className="text-3xl font-black tracking-tighter italic tabular-nums">{(row.variance >= 0 ? '+' : '')}{row.variance.toFixed(1)}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest -mt-1">{row.variance >= 0 ? 'Yield Gain' : 'Yield Loss'}</span>
                   </div>
                </div>
             </div>
           ))}
           {analysisData.length === 0 && (
             <div className="py-40 flex flex-col items-center justify-center opacity-10 grayscale scale-125">
                <Target size={120} strokeWidth={1} className="animate-pulse" />
                <p className="text-xl font-black uppercase italic tracking-[0.5em] mt-10">Intelligence Gap Found</p>
             </div>
           )}
        </div>
      </div>
      
      <p className="text-center text-[10px] font-black text-slate-300 uppercase tracking-[0.6em] pt-10">all production metrics validated by Singularity traders • aijaz ejaz system</p>
    </div>
  );
};

export default YieldIntelligence;