
import React, { useMemo, useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  CartesianGrid, 
  LabelList 
} from 'recharts';
import { Product, Transaction, StockSummary, ProcessEntry, SeafoodPurchase, PackingTransaction, PackingProduct } from '../types.ts';
import { 
  Activity, 
  Box, 
  History, 
  Clock, 
  Snowflake, 
  Truck, 
  Zap, 
  ArrowRight, 
  ArrowRightLeft, 
  Wind, 
  Waves, 
  FileDown, 
  Loader2, 
  Database, 
  ThermometerSnowflake, 
  Layers, 
  Archive, 
  Cpu, 
  Package, 
  Settings, 
  Scale, 
  ShoppingBag, 
  Ship, 
  Anchor, 
  Droplets as BubbleIcon, 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle2, 
  Navigation, 
  MoveRight, 
  Globe, 
  MapPin, 
  TrendingUp, 
  X, 
  Warehouse, 
  ChevronRight, 
  Flame, 
  Boxes, 
  Trophy, 
  Medal, 
  Crown, 
  Sparkles, 
  ZapOff, 
  FastForward, 
  Filter, 
  ClipboardCheck, 
  TrendingDown, 
  Target, 
  AlertCircle, 
  Maximize2, 
  ShieldCheck, 
  Fish, 
  Droplets, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ExternalLink, 
  TableProperties, 
  User, 
  ShoppingCart, 
  Anchor as Boat 
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface DashboardProps {
  products: Product[];
  transactions: Transaction[];
  stock: StockSummary[];
  processEntries?: ProcessEntry[];
  seafoodPurchases?: SeafoodPurchase[];
  packingTransactions?: PackingTransaction[];
  packingProducts?: PackingProduct[];
  onNavigate: (tab: any) => void;
}

type TimeFilter = 'today' | 'lifetime';

const AnimatedNumber = ({ value, duration = 1500, suffix = "", refreshTrigger = 0 }: { value: number, duration?: number, suffix?: string, refreshTrigger?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const endValue = Math.round(value);
    const startValue = 0;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4); 
      const currentCount = Math.floor(easeProgress * (endValue - startValue) + startValue);
      setCount(currentCount);
      if (progress < 1) window.requestAnimationFrame(step);
    };

    const animationFrame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [value, duration, refreshTrigger]);

  return (
    <span>
      {count.toLocaleString()}
      <span className="text-sm ml-1 opacity-60 font-medium tracking-normal font-sans">{suffix}</span>
    </span>
  );
};

const CinematicShippingVisual: React.FC<{ cartonCount: number }> = ({ cartonCount }) => {
  return (
    <div className="absolute inset-0 bg-[#0a0202] overflow-hidden pointer-events-none rounded-[3.8rem]">
      {/* Top Section: Global Transit Map Animation */}
      <div className="absolute top-0 inset-x-0 h-1/2 opacity-20">
         <div className="absolute inset-0 flex items-center justify-center">
            <Globe size={300} strokeWidth={0.5} className="text-rose-500 animate-spin-slow opacity-20" />
         </div>
         {/* KHI Hub Pulse */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
               <div className="w-3 h-3 bg-rose-500 rounded-full shadow-[0_0_15px_rgba(225,29,72,1)]"></div>
               <div className="absolute inset-0 w-3 h-3 bg-rose-500 rounded-full animate-ping opacity-75"></div>
               <div className="absolute -top-6 -left-4 text-[8px] font-black text-rose-400 uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded">Origin: KHI</div>
            </div>
         </div>
         {/* Transit Lines Arcs */}
         <svg className="absolute inset-0 w-full h-full opacity-40">
            <path d="M160,100 Q200,40 300,80" fill="none" stroke="currentColor" strokeWidth="1" className="text-rose-400 animate-dash" style={{ strokeDasharray: '4,4' }} />
            <path d="M160,100 Q100,40 40,90" fill="none" stroke="currentColor" strokeWidth="1" className="text-rose-400 animate-dash" style={{ strokeDasharray: '4,4' }} />
            <path d="M160,100 Q160,160 220,180" fill="none" stroke="currentColor" strokeWidth="1" className="text-rose-400 animate-dash" style={{ strokeDasharray: '4,4' }} />
         </svg>
      </div>

      {/* Bottom Section: Road and Truck (Positioned next to carton count) */}
      <div className="absolute bottom-6 right-8 w-48 h-24 flex flex-col items-end">
        {/* The Road */}
        <div className="absolute bottom-0 right-0 w-full h-4 bg-slate-900 rounded-full border-t border-white/5 shadow-2xl skew-x-[-20deg]">
           <div className="w-full h-px bg-white/10 mt-2 flex justify-around">
              {[...Array(4)].map((_, i) => <div key={i} className="w-4 h-full bg-white/20"></div>)}
           </div>
        </div>

        {/* The Container Truck */}
        <div className="relative z-10 w-40 transform translate-y-[-4px] translate-x-[-10px] group-hover:scale-105 transition-transform duration-1000">
          <div className="flex items-end">
            {/* Cabin */}
            <div className="w-8 h-10 bg-rose-700 rounded-l-md border-r border-black/20 shadow-lg relative">
               <div className="absolute top-2 left-2 w-4 h-3 bg-cyan-900/60 rounded-sm border border-cyan-400/20"></div>
            </div>
            {/* Container */}
            <div className="flex-1 h-14 bg-gradient-to-br from-rose-600 to-rose-900 rounded-r-md border-l-2 border-rose-950 shadow-2xl relative overflow-hidden flex items-center justify-center">
               <div className="w-10 h-10 bg-white rounded-lg p-1 shadow-xl border border-rose-500 opacity-90">
                  <img src={LOGO_URL} alt="ST" className="w-full h-full object-contain" />
               </div>
               {/* Tiny Branding */}
               <div className="absolute bottom-1 right-2 scale-[0.4] origin-bottom-right">
                  <span className="text-[10px] font-black text-rose-100 uppercase tracking-widest whitespace-nowrap">Singularity Traders</span>
               </div>
            </div>
          </div>
          {/* Wheels */}
          <div className="flex justify-around px-4 mt-[-4px]">
             {[...Array(3)].map((_, i) => (
               <div key={i} className="w-4 h-4 bg-black rounded-full border-2 border-slate-800 shadow-inner animate-spin" style={{ animationDuration: '0.4s' }}></div>
             ))}
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: -20; }
        }
        .animate-dash {
          animation: dash 5s linear infinite;
        }
      `}</style>
    </div>
  );
};

const SeafoodVaultEmerald = () => {
  const renderStack = (count: number, xPos: string, rotation: string) => (
    <div className={`absolute bottom-6 ${xPos} flex flex-col-reverse items-center gap-1.5 ${rotation}`}>
      {[...Array(count)].map((_, i) => {
        const isSpecial = (i + count) % 3 === 0;
        return (
          <div key={i} className="w-16 h-12 bg-gradient-to-b from-amber-400 to-amber-600 rounded-lg border-b-4 border-amber-800 shadow-2xl flex items-center justify-center relative group/box overflow-hidden transform hover:-translate-y-1 transition-transform">
             <div className="absolute inset-0 opacity-10 bg-white group-hover/box:opacity-20"></div>
             {isSpecial ? (
               i % 2 === 0 ? <Fish size={14} className="text-amber-950/40" /> : <Droplets size={14} className="text-amber-950/40" />
             ) : (
               <span className="text-amber-950 font-black text-[12px] italic tracking-tighter">ST</span>
             )}
             <div className="absolute top-0 right-0 w-4 h-full bg-black/10"></div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[3.8rem]">
      <div className="absolute inset-0 bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#047857]"></div>
      <div className="absolute inset-0 opacity-20 mix-blend-screen animate-pulse" style={{
        backgroundImage: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.4) 0%, transparent 50%)',
        backgroundSize: '150% 150%',
      }}></div>
      <div className="absolute top-20 right-20 opacity-5 animate-bounce" style={{ animationDuration: '10s' }}>
        <Fish size={220} strokeWidth={0.3} className="text-white rotate-45" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-48 opacity-90">
        {renderStack(4, "left-6", "-rotate-2")}
        {renderStack(5, "left-24", "rotate-1")}
        {renderStack(3, "left-[10.5rem]", "-rotate-1")}
        {renderStack(6, "right-24", "rotate-2")}
        {renderStack(4, "right-6", "-rotate-3")}
      </div>
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-[200%] animate-holographic-sweep"></div>
      <style>{`
        @keyframes holographic-sweep {
          0% { transform: translateX(-150%) skewX(-25deg); }
          50% { transform: translateX(150%) skewX(-25deg); }
          100% { transform: translateX(150%) skewX(-25deg); }
        }
        .animate-holographic-sweep {
          animation: holographic-sweep 12s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
};

const RealisticSnowfall = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-[#081121] via-[#0b1c3a] to-[#040914] opacity-100"></div>
    <div className="absolute inset-0 opacity-40 animate-snow-layer-1" style={{ backgroundImage: 'radial-gradient(circle, #fff 1.5px, transparent 0)', backgroundSize: '40px 40px' }}></div>
    <div className="absolute inset-0 opacity-20 animate-snow-layer-2" style={{ backgroundImage: 'radial-gradient(circle, #fff 2px, transparent 0)', backgroundSize: '70px 70px' }}></div>
    <div className="absolute inset-0 opacity-30 animate-snow-layer-3" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 0)', backgroundSize: '100px 100px' }}></div>
    <style>{`
      @keyframes snow-down {
        from { transform: translateY(-100%); }
        to { transform: translateY(100%); }
      }
      .animate-snow-layer-1 { animation: snow-down 5s linear infinite; }
      .animate-snow-layer-2 { animation: snow-down 8s linear infinite; }
      .animate-snow-layer-3 { animation: snow-down 12s linear infinite; }
    `}</style>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ products, transactions, stock, processEntries = [], seafoodPurchases = [], packingTransactions = [], packingProducts = [], onNavigate }) => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('today');
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingModal, setIsExportingModal] = useState(false);
  const [showWarehouseModal, setShowWarehouseModal] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const interval = setInterval(() => setRefreshTrigger(prev => prev + 1), 15000);
    return () => clearInterval(interval);
  }, []);

  const COLORS = ['#0AC4E0', '#3b82f6', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#f97316'];

  const todayPurchases = useMemo(() => {
    return seafoodPurchases.filter(p => p.date === todayStr);
  }, [seafoodPurchases, todayStr]);

  const totalTodayPurchaseWeight = useMemo(() => {
    return todayPurchases.reduce((acc, p) => acc + p.weightKg, 0);
  }, [todayPurchases]);

  const activeProcessEntries = useMemo(() => processEntries.filter(e => e.status === 'PROCESSING'), [processEntries]);
  const totalInProcessWeight = useMemo(() => activeProcessEntries.reduce((acc, e) => acc + (typeof e.weightKg === 'string' ? parseFloat(e.weightKg) : e.weightKg), 0), [activeProcessEntries]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }, [transactions]);

  // Combined Last Entry Registry for the UI
  const lastEntries = useMemo(() => {
    const combined: any[] = [];
    
    // 1. Seafood Transactions
    transactions.forEach((t, index) => {
      const prod = products.find(p => p.id === t.productId);
      const vari = prod?.variants.find(v => v.id === t.variantId);
      combined.push({
        date: t.date,
        originalIndex: index,
        category: 'STOCK',
        type: t.type,
        title: `${prod?.name || 'Seafood'} (${vari?.size || 'N/A'})`,
        detail: `${t.type === 'INWARD' ? 'Received at' : 'Shipped from'} ${t.store} | Party: ${t.partyName}`,
        amount: `${t.weightKg.toLocaleString()} KG / ${t.cartons} CTN`,
        sortKey: new Date(t.date).getTime()
      });
    });

    // 2. Packing Material Transactions
    packingTransactions.forEach((t, index) => {
      const prod = packingProducts.find(p => p.id === t.productId);
      combined.push({
        date: t.date,
        originalIndex: index,
        category: 'PACKING',
        type: t.type,
        title: prod?.name || 'Packing Material',
        detail: `${t.type === 'INWARD' ? 'Purchased for' : 'Used at'} ${t.store} | Source: ${t.source}`,
        amount: `${t.qty.toLocaleString()} Units`,
        sortKey: new Date(t.date).getTime()
      });
    });

    // 3. Raw Purchases
    seafoodPurchases.forEach((p, index) => {
      const prod = products.find(prod => prod.id === p.productId);
      const variant = prod?.variants.find(v => v.id === p.variantId);
      const sizeStr = variant?.size ? ` (${variant.size})` : '';
      
      combined.push({
        date: p.date,
        originalIndex: index,
        category: 'PURCHASE',
        type: 'INWARD',
        title: `Raw ${prod?.name || 'Seafood'}${sizeStr}`,
        detail: `Procured from Supplier: ${p.supplierName}`,
        amount: `${p.weightKg.toLocaleString()} KG`,
        sortKey: new Date(p.date).getTime()
      });
    });

    return combined
      .sort((a, b) => b.sortKey - a.sortKey || b.originalIndex - a.originalIndex)
      .slice(0, 5);
  }, [transactions, packingTransactions, seafoodPurchases, products, packingProducts]);

  const stats = useMemo(() => {
    const onHandWeight = stock.reduce((acc, curr) => acc + curr.totalWeight, 0);
    const onHandCartons = stock.reduce((acc, curr) => acc + curr.totalCartons, 0);
    const getTotals = (type: string, filterDate?: string) => {
      const txs = transactions.filter(t => t.type === type && (!filterDate || t.date === filterDate));
      return txs.reduce((acc, t) => ({
        weight: acc.weight + (typeof t.weightKg === 'string' ? parseFloat(t.weightKg) : t.weightKg),
        cartons: acc.cartons + (typeof t.cartons === 'string' ? parseInt(t.cartons) : t.cartons)
      }), { weight: 0, cartons: 0 });
    };
    return {
      onHand: { weight: onHandWeight, cartons: onHandCartons },
      today: { frozen: getTotals('INWARD', todayStr), shipped: getTotals('OUTWARD', todayStr) },
      lifetime: { frozen: getTotals('INWARD'), shipped: getTotals('OUTWARD') }
    };
  }, [stock, transactions, todayStr]);

  const storeSummaries = useMemo(() => {
    const stores = ['Store 1', 'Store 2', 'ABC Store'];
    const totalWeight = stock.reduce((acc, curr) => acc + curr.totalWeight, 0) || 1;
    return stores.map(storeName => {
      const storeStock = stock.filter(s => s.store === storeName);
      const weight = storeStock.reduce((acc, curr) => acc + curr.totalWeight, 0);
      const cartons = storeStock.reduce((acc, curr) => acc + curr.totalCartons, 0);
      
      const varietyData: Record<string, { weight: number, cartons: number }> = {};
      storeStock.forEach(s => {
        if (!varietyData[s.productName]) varietyData[s.productName] = { weight: 0, cartons: 0 };
        varietyData[s.productName].weight += s.totalWeight;
        varietyData[s.productName].cartons += s.totalCartons;
      });

      return { 
        name: storeName, 
        weight, 
        cartons, 
        percentage: (weight / totalWeight) * 100,
        varieties: Object.entries(varietyData)
          .map(([name, d]) => ({ name, ...d }))
          .filter(v => v.weight > 0 || v.cartons > 0)
          .sort((a,b) => b.weight - a.weight)
      };
    });
  }, [stock]);

  const grandTotals = useMemo(() => {
    return storeSummaries.reduce((acc, s) => ({
      weight: acc.weight + s.weight,
      cartons: acc.cartons + s.cartons
    }), { weight: 0, cartons: 0 });
  }, [storeSummaries]);

  const aggregatedStock = useMemo(() => {
    const map: Record<string, { totalWeight: number; totalCartons: number; details: StockSummary[] }> = {};
    stock.forEach(s => {
      if (!map[s.productId]) map[s.productId] = { totalWeight: 0, totalCartons: 0, details: [] };
      map[s.productId].totalWeight += s.totalWeight;
      map[s.productId].totalCartons += s.totalCartons;
      if (s.totalWeight > 0 || s.totalCartons > 0) {
        map[s.productId].details.push(s);
      }
    });
    return map;
  }, [stock]);

  const readyToLoadProducts = useMemo(() => {
    return (Object.entries(aggregatedStock) as [string, { totalWeight: number; totalCartons: number; details: StockSummary[] }][])
      .filter(([id, data]) => data.totalWeight >= 15000)
      .map(([id, data]) => ({
        id,
        name: products.find(p => p.id === id)?.name || 'Unknown',
        weight: data.totalWeight,
        cartons: data.totalCartons,
        details: data.details
      }))
      .sort((a, b) => b.weight - a.weight);
  }, [aggregatedStock, products]);

  const top5Available = useMemo(() => {
    return (Object.entries(aggregatedStock) as [string, { totalWeight: number; totalCartons: number; details: StockSummary[] }][])
      .map(([id, data]) => ({
        id,
        name: products.find(p => p.id === id)?.name || '?',
        weight: data.totalWeight,
        cartons: data.totalCartons
      }))
      .filter(p => p.weight > 0 || p.cartons > 0)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 5);
  }, [aggregatedStock, products]);

  const top5Sold = useMemo(() => {
    const map: Record<string, { weight: number, cartons: number }> = {};
    transactions.filter(t => t.type === 'OUTWARD').forEach(t => {
      if (!map[t.productId]) map[t.productId] = { weight: 0, cartons: 0 };
      map[t.productId].weight += (typeof t.weightKg === 'string' ? parseFloat(t.weightKg) : t.weightKg);
      map[t.productId].cartons += (typeof t.cartons === 'string' ? parseInt(t.cartons) : t.cartons);
    });
    return Object.entries(map)
      .map(([id, data]) => ({
        id,
        name: products.find(p => p.id === id)?.name || '?',
        weight: data.weight,
        cartons: data.weight
      }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 5);
  }, [transactions, products]);

  const handleDownloadDashboardPDF = async () => {
    setIsExporting(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const dateStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString();

    const addHeader = (doc: jsPDF) => {
      try { doc.addImage(LOGO_URL, 'PNG', 12, 8, 18, 18); } catch (e) {}
      doc.setFontSize(22); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 35, 18);
      doc.setFontSize(10); doc.setTextColor(100, 116, 139); doc.setFont("helvetica", "normal");
      doc.text("EXECUTIVE ONE-PAGE MASTER OPS REPORT", 35, 24);
      doc.setFontSize(8); doc.setTextColor(150, 150, 150);
      doc.text(`Generated: ${dateStr} @ ${timeStr}`, 140, 18);
      doc.setDrawColor(241, 245, 249); doc.line(12, 30, 198, 30);
    };

    const addFooter = (doc: jsPDF) => {
      const pageHeight = doc.internal.pageSize.height;
      doc.setDrawColor(226, 232, 240);
      doc.line(15, pageHeight - 12, 70, pageHeight - 12);
      doc.setFontSize(8); doc.setTextColor(100, 116, 139);
      doc.text("Ops Manager Signature", 28, pageHeight - 8);
    };

    addHeader(doc);

    doc.setFontSize(11); doc.setTextColor(10, 196, 224); doc.setFont("helvetica", "bold");
    doc.text("1. CORE OPERATIONS SUMMARY", 12, 38);
    autoTable(doc, {
      startY: 40,
      head: [['Metric Profile', 'WEIGHT (KG)', 'CTN COUNT (CTN)']],
      body: [
        ['LIVE ON-HAND STOCK', stats.onHand.weight.toLocaleString(undefined, {minimumFractionDigits: 1}), stats.onHand.cartons.toLocaleString()],
        [`INWARD (${timeFilter.toUpperCase()})`, (timeFilter === 'today' ? stats.today.frozen.weight : stats.lifetime.frozen.weight).toLocaleString(), (timeFilter === 'today' ? stats.today.frozen.cartons : stats.lifetime.frozen.cartons).toLocaleString()],
        [`OUTWARD SHIPMENT (${timeFilter.toUpperCase()})`, (timeFilter === 'today' ? stats.today.shipped.weight : stats.lifetime.shipped.weight).toLocaleString(), (timeFilter === 'today' ? stats.today.shipped.cartons : stats.lifetime.shipped.cartons).toLocaleString()]
      ],
      theme: 'grid',
      headStyles: { fillColor: [10, 196, 224], fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 2.5 },
      margin: { left: 12, right: 12 }
    });

    let currentY = (doc as any).lastAutoTable.finalY + 8;
    doc.setFontSize(11); doc.setTextColor(79, 70, 229); doc.text("2. TODAY'S SEAFOOD PURCHASE", 12, currentY);
    autoTable(doc, {
      startY: currentY + 2,
      head: [['Supplier / Boat', 'Variety Name', 'Size', 'Raw WEIGHT (KG)']],
      body: todayPurchases.length > 0 
        ? todayPurchases.map(p => {
            const product = products.find(prod => prod.id === p.productId);
            const variant = product?.variants.find(v => v.id === p.variantId);
            return [
              p.supplierName.toUpperCase(),
              product?.name.toUpperCase() || '?', 
              variant?.size || '?',
              p.weightKg.toLocaleString()
            ];
          }) 
        : [['No Procurement Recorded Today', '-', '-', '-']],
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229], fontSize: 8 },
      styles: { fontSize: 7.5, cellPadding: 2 },
      margin: { left: 12, right: 12 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 8;
    doc.setFontSize(11); doc.setTextColor(30, 41, 59); doc.text("3. ACTIVE PRODUCTION TUNNEL", 12, currentY);
    autoTable(doc, {
      startY: currentY + 2,
      head: [['Variety Identity', 'Processing WEIGHT', 'Status', 'Log Date']],
      body: activeProcessEntries.length > 0 
        ? activeProcessEntries.slice(0, 4).map(e => [
            products.find(p => p.id === e.productId)?.name.toUpperCase() || '?', 
            `${e.weightKg.toLocaleString()} KG`, 
            e.status, 
            e.date
          ]) 
        : [['No Active Production Streams Found', '-', '-', '-']],
      theme: 'striped',
      headStyles: { fillColor: [71, 85, 105], fontSize: 8 },
      styles: { fontSize: 7.5, cellPadding: 2 },
      margin: { left: 12, right: 12 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 8;
    doc.setFontSize(11); doc.setTextColor(16, 185, 129); doc.text("4. TOP 5 AVAILABLE STOCK", 12, currentY);
    autoTable(doc, {
      startY: currentY + 2,
      head: [['#', 'Variety', 'WEIGHT (KG)']],
      body: top5Available.map((p, i) => [i + 1, p.name.toUpperCase(), p.weight.toLocaleString()]),
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], fontSize: 8 },
      styles: { fontSize: 7, cellPadding: 2 },
      margin: { left: 12, right: 12 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 8;
    doc.setTextColor(6, 182, 212); doc.text("5. TOP 5 SHIPPED (DEMAND)", 12, currentY);
    autoTable(doc, {
      startY: currentY + 2,
      head: [['#', 'Variety', 'TOTAL WEIGHT (KG)']],
      body: top5Sold.map((p, i) => [i + 1, p.name.toUpperCase(), p.weight.toLocaleString()]),
      theme: 'grid',
      headStyles: { fillColor: [6, 182, 212], fontSize: 8 },
      styles: { fontSize: 7, cellPadding: 2 },
      margin: { left: 12, right: 12 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 8;
    doc.setFontSize(11); doc.setTextColor(30, 41, 59);
    doc.text("6. COLD STORAGE INFRASTRUCTURE MATRIX", 12, currentY);
    autoTable(doc, {
      startY: currentY + 2,
      head: [['Zone Name', 'Total WEIGHT (KG)', 'CTN COUNT (CTN)', 'Saturation (%)']],
      body: storeSummaries.map(s => [s.name, s.weight.toLocaleString(), s.cartons.toLocaleString(), `${s.percentage.toFixed(1)}%`]),
      theme: 'striped',
      headStyles: { fillColor: [30, 41, 59], fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 3 },
      margin: { left: 12, right: 12 }
    });

    // Today's shipped summary in PDF
    currentY = (doc as any).lastAutoTable.finalY + 8;
    if (currentY > 240) { doc.addPage(); addHeader(doc); currentY = 40; }
    doc.setFontSize(11); doc.setTextColor(225, 29, 72); 
    doc.text("7. TODAY'S SEAFOOD SHIPPED SUMMARY", 12, currentY);
    
    const todayOutward = transactions.filter(t => t.date === todayStr && t.type === 'OUTWARD');
    autoTable(doc, {
      startY: currentY + 2,
      head: [['Client / Party', 'Variety Name', 'Size Profile', 'Store', 'Weight (KG)', 'Cartons']],
      body: todayOutward.length > 0 
        ? todayOutward.map(t => [
            t.partyName.toUpperCase(),
            products.find(p => p.id === t.productId)?.name.toUpperCase() || '?', 
            products.find(p => p.id === t.productId)?.variants.find(v => v.id === t.variantId)?.size || '?',
            t.store,
            Number(t.weightKg).toLocaleString(),
            t.cartons
          ]) 
        : [['No Shipment Recorded Today', '-', '-', '-', '-', '-']],
      theme: 'striped',
      headStyles: { fillColor: [225, 29, 72], fontSize: 8 },
      styles: { fontSize: 7, cellPadding: 2 },
      margin: { left: 12, right: 12 },
      didDrawPage: (data) => { addFooter(doc); }
    });

    currentY = (doc as any).lastAutoTable.finalY + 8;
    if (currentY > 240) { doc.addPage(); addHeader(doc); currentY = 40; }
    doc.setFontSize(11); doc.setTextColor(79, 70, 229);
    doc.text("8. RECENT HISTORY REGISTRY", 12, currentY);
    autoTable(doc, {
      startY: currentY + 2,
      head: [['Date', 'Title', 'Detail', 'Magnitude']],
      body: lastEntries.map(e => [
        e.date,
        e.title.toUpperCase(),
        e.detail,
        e.amount
      ]),
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], fontSize: 8 },
      styles: { fontSize: 7, cellPadding: 2 },
      margin: { left: 12, right: 12 }
    });

    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Page ${i} of ${totalPages}`, 180, doc.internal.pageSize.height - 12);
    }

    doc.save(`ST_Master_Dashboard_A4_${todayStr}.pdf`);
    setIsExporting(false);
  };

  const handleDownloadWarehouseSummaryPDF = () => {
    setIsExportingModal(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const dateStr = new Date().toISOString().split('T')[0];
    
    const addHeader = (doc: jsPDF, title: string) => {
      try { doc.addImage(LOGO_URL, 'PNG', 12, 8, 15, 15); } catch (e) {}
      doc.setFontSize(18); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 30, 15);
      doc.setFontSize(10); doc.setTextColor(10, 196, 224);
      doc.text(title, 30, 20);
      doc.setFontSize(7); doc.setTextColor(150);
      doc.text(`Generated: ${dateStr}`, 160, 15);
      doc.line(12, 25, 198, 25);
    };

    addHeader(doc, "WAREHOUSE COMPARISON INVENTORY AUDIT");

    const store1 = storeSummaries.find(s => s.name === 'Store 1');
    const store2 = storeSummaries.find(s => s.name === 'Store 2');
    const abcStore = storeSummaries.find(s => s.name === 'ABC Store');

    doc.setFontSize(11); doc.setTextColor(30, 41, 59);
    doc.text("STORE 1 & STORE 2 COMPARISON", 12, 35);
    
    const allVars = Array.from(new Set([
      ...(store1?.varieties.map(v => v.name) || []),
      ...(store2?.varieties.map(v => v.name) || [])
    ])).sort();

    autoTable(doc, {
      startY: 38,
      head: [['Variety Name', 'Store 1 WEIGHT', 'Store 1 CTN', 'Store 2 WEIGHT', 'Store 2 CTN']],
      body: allVars.map(vName => {
        const s1 = store1?.varieties.find(v => v.name === vName);
        const s2 = store2?.varieties.find(v => v.name === vName);
        return [
          vName.toUpperCase(),
          (s1?.weight || 0).toLocaleString(),
          (s1?.cartons || 0).toLocaleString(),
          (s2?.weight || 0).toLocaleString(),
          (s2?.cartons || 0).toLocaleString(),
        ];
      }),
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], fontSize: 8 },
      styles: { fontSize: 7, cellPadding: 2 }
    });

    const nextY = (doc as any).lastAutoTable.finalY + 12;
    doc.text("ABC STORE INVENTORY", 12, nextY);
    autoTable(doc, {
      startY: nextY + 3,
      head: [['Variety Name', 'Total WEIGHT (KG)', 'CTN COUNT (CTN)']],
      body: abcStore?.varieties.map(v => [
        v.name.toUpperCase(),
        v.weight.toLocaleString(),
        v.cartons.toLocaleString()
      ]) || [],
      theme: 'grid',
      headStyles: { fillColor: [10, 196, 224], fontSize: 8 },
      styles: { fontSize: 7, cellPadding: 2 }
    });

    const totalY = (doc as any).lastAutoTable.finalY + 12;
    doc.setFillColor(241, 245, 249);
    doc.rect(12, totalY, 186, 20, 'F');
    doc.setFontSize(10); doc.setTextColor(15, 23, 42);
    doc.text(`OVERALL TOTAL WEIGHT: ${grandTotals.weight.toLocaleString()} KG`, 16, totalY + 8);
    doc.text(`OVERALL TOTAL CTN: ${grandTotals.cartons.toLocaleString()} CTN`, 16, totalY + 15);

    doc.save(`ST_Warehouse_Comparison_${dateStr}.pdf`);
    setIsExportingModal(false);
  };

  const currentShipped = timeFilter === 'today' ? stats.today.shipped : stats.lifetime.shipped;

  return (
    <div className="space-y-12 pb-16 w-full max-w-full overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 px-4">
        <div>
          <h2 className="text-4xl lg:text-5xl font-black bg-gradient-to-br from-[#0AC4E0] to-blue-600 bg-clip-text text-transparent uppercase italic tracking-tighter leading-none mb-2">Operations Intelligence</h2>
          <div className="flex items-center space-x-3 text-slate-400">
             <div className="w-2 h-2 bg-[#0AC4E0] rounded-full animate-pulse"></div>
             <p className="text-[10px] font-black uppercase tracking-[0.4em]">Real Time Stock Monitoring System</p>
          </div>
        </div>
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-3xl p-2 rounded-[2.5rem] border-2 border-slate-100 dark:border-slate-800 shadow-xl flex items-center space-x-1 shrink-0">
          <button onClick={handleDownloadDashboardPDF} disabled={isExporting} className="px-6 py-4 rounded-[1.8rem] bg-slate-900 dark:bg-slate-700 text-white flex items-center space-x-2 hover:bg-black transition-all shadow-md active:scale-95 disabled:opacity-50">
            {isExporting ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
            <span className="text-[10px] font-black uppercase tracking-widest">Download Full Report</span>
          </button>
          <button onClick={() => setTimeFilter('today')} className={`px-8 py-4 rounded-[1.8rem] text-[11px] font-black uppercase tracking-widest transition-all flex items-center space-x-3 ${timeFilter === 'today' ? 'bg-[#0AC4E0] text-white shadow-lg scale-105' : 'text-slate-400 hover:text-slate-600'}`}>
            <Clock size={14} /><span>Today</span>
          </button>
          <button onClick={() => setTimeFilter('lifetime')} className={`px-8 py-4 rounded-[1.8rem] text-[11px] font-black uppercase tracking-widest transition-all flex items-center space-x-3 ${timeFilter === 'lifetime' ? 'bg-[#0AC4E0] text-white shadow-lg scale-105' : 'text-slate-400 hover:text-slate-600'}`}>
            <History size={14} /><span>Lifetime</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 px-4 w-full">
        <div onClick={() => onNavigate('reports')} className="aspect-square group rounded-[4rem] p-8 relative overflow-hidden shadow-2xl border-[5px] border-white/20 dark:border-emerald-800/50 flex flex-col justify-end transition-all duration-700 hover:-translate-y-4 cursor-pointer active:scale-95">
          <SeafoodVaultEmerald />
          
          <div className="relative z-30 text-white">
            <div className="bg-emerald-950/40 backdrop-blur-xl rounded-[2.5rem] p-4 mb-8 inline-block border border-white/10 shadow-[0_15px_35px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between gap-6">
                <div className="w-16 h-16 bg-emerald-500 rounded-[2rem] flex items-center justify-center text-white shadow-[0_10px_25px_rgba(16,185,129,0.4)] transform -rotate-6 group-hover:rotate-0 transition-transform duration-500">
                  <Archive size={32} />
                </div>
                <div className="flex flex-col space-y-1.5 pr-4">
                  <div className="flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-full">
                    <Zap size={10} className="text-emerald-300" />
                    <span className="text-[8px] font-black uppercase tracking-[0.2em] text-emerald-50">Operational Live</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200 opacity-60">Inventory Secured</span>
                </div>
              </div>
            </div>

            <h3 className="text-[12px] font-black uppercase tracking-[0.5em] mb-3 opacity-80 italic text-emerald-50">Available On Hand</h3>
            
            <div className="text-5xl xl:text-7xl font-black tracking-tighter mb-8 leading-none drop-shadow-2xl">
              <AnimatedNumber value={stats.onHand.weight} suffix="KG" refreshTrigger={refreshTrigger} />
            </div>

            <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-3xl p-6 rounded-[2.8rem] border-2 border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.2)] w-fit group-hover:scale-105 transition-transform duration-500">
              <div className="w-12 h-12 bg-[#fbbf24] rounded-2xl flex items-center justify-center text-amber-950 shadow-xl border border-amber-400 font-black italic">
                ST
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-emerald-100 uppercase tracking-widest mb-0.5">Total Master Units</span>
                <div className="text-3xl xl:text-4xl font-black text-white tabular-nums">
                  <AnimatedNumber value={stats.onHand.cartons} suffix="CTN" refreshTrigger={refreshTrigger} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent opacity-30"></div>
        </div>

        <div className="aspect-square group rounded-[4rem] p-8 relative overflow-hidden shadow-2xl border-[4px] border-blue-900/40 flex flex-col justify-end transition-all duration-700 hover:-translate-y-4">
          <RealisticSnowfall />
          <div className="relative z-30 text-white">
            <div className="flex items-center space-x-4 mb-6 bg-black/40 backdrop-blur-md rounded-[2.5rem] p-3 w-fit border border-white/10">
               <div className="w-16 h-16 bg-[#0AC4E0] rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(10,196,224,0.6)]"><ThermometerSnowflake size={32} /></div>
               <div className="pr-4 border-l-2 border-white/10 pl-4 flex flex-col"><span className="text-2xl font-black text-cyan-200 drop-shadow-[0_0_12px_rgba(10,196,224,1)] leading-none">-18°C</span><span className="text-[8px] font-black uppercase tracking-widest text-cyan-100 mt-1 opacity-70">Arctic Deep</span></div>
            </div>
            <h3 className="text-[14px] font-black uppercase tracking-[0.4em] mb-2 opacity-100 italic drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">{timeFilter === 'today' ? 'Today' : 'Lifetime'} Master Frozen</h3>
            <div className="text-4xl xl:text-6xl font-black tracking-tighter mb-6 leading-none drop-shadow-[0_8px_30px_rgba(0,0,0,0.9)]"><AnimatedNumber value={timeFilter === 'today' ? stats.today.frozen.weight : stats.lifetime.frozen.weight} suffix="KG" refreshTrigger={refreshTrigger} /></div>
            <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-3xl p-5 rounded-[2.5rem] border-2 border-white/20 w-fit shadow-2xl"><Box size={24} /><div className="text-2xl xl:text-4xl font-black"><AnimatedNumber value={timeFilter === 'today' ? stats.today.frozen.cartons : stats.lifetime.frozen.cartons} suffix="CTN" refreshTrigger={refreshTrigger} /></div></div>
          </div>
        </div>

        <div className="aspect-square group rounded-[4rem] p-8 relative overflow-hidden shadow-2xl border-[4px] border-rose-600/60 flex flex-col justify-end transition-all duration-700 hover:-translate-y-4">
          <CinematicShippingVisual cartonCount={currentShipped.cartons} />
          <div className="relative z-30 text-white">
            <div className="flex items-center justify-between mb-6 bg-rose-950/90 backdrop-blur-md rounded-[2.5rem] p-3 w-fit border border-rose-400/30 shadow-2xl">
              <div className="w-14 h-14 bg-rose-600 rounded-[1.8rem] flex items-center justify-center text-white shadow-[0_0_30px_rgba(225,29,72,0.6)]"><Truck size={28} className="animate-pulse" /></div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-rose-400/20 backdrop-blur-2xl border-2 border-rose-400/30 rounded-full ml-4"><MoveRight size={12} className="text-rose-100" /><span className="text-[9px] font-black uppercase tracking-widest text-white">Consignment Out</span></div>
            </div>
            <h3 className="text-rose-100 text-[14px] font-black uppercase tracking-[0.4em] mb-1 italic drop-shadow-xl flex items-center gap-2 font-black uppercase"><Zap size={14} className="text-rose-400" />{timeFilter === 'today' ? 'Today' : 'Lifetime'} Shipped</h3>
            <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-3 leading-none italic">Khi To Worldwide</p>
            <div className="text-4xl xl:text-6xl font-black tracking-tighter mb-6 leading-none drop-shadow-[0_8px_30px_rgba(0,0,0,1)] text-white"><AnimatedNumber value={currentShipped.weight} suffix="KG" refreshTrigger={refreshTrigger} /></div>
            <div className="flex items-center space-x-4 bg-rose-600/95 backdrop-blur-3xl p-5 rounded-[2.5rem] border-2 border-rose-400 w-fit shadow-[0_15px_40px_rgba(225,29,72,0.4)]">
              <div className="relative"><Box size={24} className="text-white" /><div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping"></div></div>
              <div className="flex flex-col"><span className="text-[8px] font-black text-rose-100 uppercase tracking-widest leading-none mb-1 opacity-70">Total Carton Export</span><div className="text-2xl xl:text-3xl font-black"><AnimatedNumber value={currentShipped.cartons} suffix="CTN" refreshTrigger={refreshTrigger} /></div></div>
            </div>
          </div>
        </div>
      </div>

      {/* TODAY'S SEAFOOD PURCHASE */}
      <div className="px-4">
        <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-slate-900 dark:to-[#1e1b4b] rounded-[4rem] p-12 border-4 border-indigo-500/20 shadow-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
            <Truck size={300} className="text-indigo-600" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
            <div>
              <div className="flex items-center space-x-4 mb-3">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                  <Truck size={24} />
                </div>
                <h3 className="text-4xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Today's Seafood Purchase</h3>
              </div>
              <p className="text-[11px] text-indigo-600 font-black uppercase tracking-[0.5em] italic">Real-Time Seafood Arrivals • {todayStr}</p>
            </div>
            <div className="bg-white/50 dark:bg-black/20 backdrop-blur-xl px-10 py-6 rounded-[2.5rem] border border-white/20 shadow-xl">
               <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Seafood Unload Today</span>
                  <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter"><AnimatedNumber value={totalTodayPurchaseWeight} suffix="KG" refreshTrigger={refreshTrigger} /></span>
               </div>
            </div>
          </div>
          
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {todayPurchases.length > 0 ? todayPurchases.map(p => {
               const product = products.find(prod => prod.id === p.productId);
               const variant = product?.variants.find(v => v.id === p.variantId);
               return (
                 <div key={p.id} className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border-2 border-indigo-50 dark:border-indigo-900/30 shadow-lg hover:shadow-2xl transition-all group/card relative overflow-hidden">
                    <div className="flex justify-between items-start mb-6">
                       <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/50 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                          <Package size={24} />
                       </div>
                       <div className="text-right">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Weight</span>
                          <p className="text-xl font-black text-indigo-600 italic">{p.weightKg.toLocaleString()} <span className="text-[10px] opacity-40">KG</span></p>
                       </div>
                    </div>
                    <div className="space-y-1">
                       <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-tight line-clamp-1">{product?.name || 'Unknown'}</h4>
                       <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 rounded-md text-[9px] font-black text-indigo-500 uppercase tracking-wider italic">
                          <Layers size={10} /> {variant?.size || 'N/A'}
                       </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-700 flex items-center gap-3">
                       <User size={12} className="text-slate-300" />
                       <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">{p.supplierName}</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500 transform scale-x-0 group-hover/card:scale-x-100 transition-transform origin-left duration-500"></div>
                 </div>
               );
            }) : (
              <div className="col-span-full py-20 flex flex-col items-center justify-center space-y-4 opacity-30">
                 <ShoppingCart size={48} strokeWidth={1} />
                 <p className="text-sm font-black uppercase tracking-[0.4em] italic">No procurement recorded today</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {readyToLoadProducts.length > 0 && (
        <div className="px-4 animate-in fade-in slide-in-from-top-12 duration-1000">
           <div className="bg-gradient-to-br from-yellow-50 to-white dark:from-yellow-950/10 dark:to-slate-900 rounded-[4rem] p-10 border-4 border-yellow-500/20 shadow-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
                 <Ship size={300} className="text-yellow-600" />
              </div>
              <div className="relative z-10 flex items-center gap-6 mb-10">
                 <div className="w-16 h-16 bg-yellow-500 rounded-[2rem] flex items-center justify-center text-white shadow-xl shadow-yellow-500/20 animate-pulse">
                    <AlertCircle size={32} />
                 </div>
                 <div>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Container Readiness Monitor</h3>
                    <p className="text-[10px] font-black text-yellow-600 uppercase tracking-[0.4em] mt-2 italic">Priority Load Warning: Ready for Consignment (>15k KG)</p>
                 </div>
              </div>
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                 {readyToLoadProducts.map(p => (
                   <div 
                      key={p.id} 
                      className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border-2 border-yellow-100 dark:border-yellow-950/30 shadow-lg hover:shadow-2xl hover:border-yellow-500 transition-all cursor-pointer group/card relative overflow-hidden"
                   >
                      <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-500/5 rounded-bl-[3rem] group-hover/card:bg-yellow-500/10 transition-colors"></div>
                      <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tight mb-6 line-clamp-2">{p.name}</h4>
                      <div className="space-y-4">
                         <div className="flex justify-between items-end border-b border-slate-50 dark:border-white/5 pb-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Payload</span>
                            <span className="text-2xl font-black text-yellow-600 italic tabular-nums">{p.weight.toLocaleString()} <span className="text-[10px] opacity-40">KG</span></span>
                         </div>
                         <div className="flex justify-between items-end">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Unit COUNT</span>
                            <span className="text-lg font-black text-slate-600 dark:text-slate-300 italic tabular-nums">{p.cartons.toLocaleString()} <span className="text-[10px] opacity-40">CTN</span></span>
                         </div>
                      </div>
                      <div className="mt-8 flex items-center justify-between">
                         <div className="px-4 py-1.5 bg-yellow-500/10 text-yellow-600 rounded-full text-[8px] font-black uppercase tracking-widest border border-yellow-500/20">Ready to load</div>
                         <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-300 group-hover/card:bg-yellow-500 group-hover/card:text-white transition-all"><ChevronRight size={18} /></div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      <div className="px-4">
        <div className="bg-[#0f172a] rounded-[4rem] p-12 border-4 border-[#0AC4E0]/20 shadow-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
            <Cpu size={300} className="animate-spin-slow text-[#0AC4E0]" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
            <div>
              <div className="flex items-center space-x-4 mb-3">
                <div className="w-12 h-12 bg-[#0AC4E0]/10 rounded-2xl flex items-center justify-center border border-[#0AC4E0]/30 shadow-[0_0_20px_rgba(10,196,224,0.2)]">
                  <Wind size={24} className="text-[#0AC4E0] animate-pulse" />
                </div>
                <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">Tunnel / IN Process</h3>
              </div>
              <p className="text-[11px] text-slate-500 font-black uppercase tracking-[0.5em]">Live Production Stream • Quality Control Active</p>
            </div>
            <div className="flex items-center space-x-8 bg-white/5 backdrop-blur-3xl px-10 py-6 rounded-[2.5rem] border border-white/10 shadow-2xl">
              <div className="flex flex-col"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Batch Load</span><span className="text-4xl font-black text-white tracking-tighter"><AnimatedNumber value={totalInProcessWeight} suffix="KG" refreshTrigger={refreshTrigger} /></span></div>
              <div className="w-[1px] h-12 bg-white/10"></div>
              <div className="flex flex-col"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Unit Stream</span><span className="text-4xl font-black text-[#0AC4E0] tracking-tighter">{activeProcessEntries.length}</span></div>
            </div>
          </div>
          <div className="relative z-10 space-y-6">
            {activeProcessEntries.map(e => (
              <div key={e.id} className="relative p-[2px] rounded-[2.3rem] overflow-hidden group transition-all duration-500 hover:scale-[1.01]">
                <div className="absolute inset-0 bg-[#0AC4E0]/40 group-hover:bg-[#0AC4E0] transition-colors duration-500"></div>
                <div className="relative bg-[#1e293b] rounded-[2.2rem] p-8 flex flex-col lg:flex-row items-center justify-between gap-8 border border-white/5 shadow-2xl backdrop-blur-xl">
                   <div className="flex items-center gap-6 w-full lg:w-1/3">
                      <div className="w-20 h-20 bg-[#0f172a] rounded-[1.8rem] flex items-center justify-center border border-[#0AC4E0]/20 shadow-xl group-hover:rotate-6 transition-transform">
                         <Package className="text-[#0AC4E0]" size={32} />
                      </div>
                      <div>
                         <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter leading-none mb-2">{products.find(p => p.id === e.productId)?.name || 'Unknown'}</h4>
                         <div className="flex items-center gap-3">
                            <span className="text-[9px] font-black text-[#0AC4E0] uppercase tracking-widest bg-[#0AC4E0]/10 px-3 py-1 rounded-full border border-[#0AC4E0]/20 shadow-sm animate-pulse">Active Stream</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tabular-nums">{e.date}</span>
                         </div>
                      </div>
                   </div>
                   <div className="flex-1 flex flex-col items-center gap-4">
                      <div className="flex items-center justify-center gap-6 md:gap-12 bg-black/20 px-10 py-6 rounded-[2rem] border border-white/5 shadow-inner w-full">
                         <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-[#0AC4E0]/10 flex items-center justify-center border border-[#0AC4E0]/20 text-[#0AC4E0] animate-pulse shadow-sm"><Waves size={20} /></div>
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Cleaning</span>
                         </div>
                         <ArrowRight size={14} className="text-[#0AC4E0]/20" />
                         <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-[#0AC4E0]/10 flex items-center justify-center border border-[#0AC4E0]/20 text-[#0AC4E0] shadow-sm"><ClipboardCheck size={20} /></div>
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Grading</span>
                         </div>
                         <ArrowRight size={14} className="text-[#0AC4E0]/20" />
                         <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-[#0AC4E0]/10 flex items-center justify-center border border-[#0AC4E0]/20 text-[#0AC4E0] shadow-sm"><Snowflake size={20} /></div>
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Tunnel</span>
                         </div>
                      </div>
                      
                      {e.remarks && (
                        <div className="bg-white rounded-xl px-4 py-2 border border-[#0AC4E0]/30 shadow-lg animate-in fade-in slide-in-from-top-2">
                           <p className="text-[10px] font-black text-black uppercase italic tracking-tight flex items-center gap-2">
                              <MessageSquare size={12} className="text-[#0AC4E0]" />
                              {e.remarks}
                           </p>
                        </div>
                      )}
                   </div>
                   <div className="flex items-center gap-10 w-full lg:w-1/4 justify-end">
                      <div className="text-right">
                         <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 opacity-70">Processing WEIGHT</p>
                         <span className="text-4xl font-black text-[#0AC4E0] tracking-tighter italic drop-shadow-[0_0_10px_rgba(10,196,224,0.3)]">
                           {Number(e.weightKg).toLocaleString()} <span className="text-sm opacity-60">KG</span>
                         </span>
                      </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 shadow-2xl border-4 border-emerald-500/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform">
               <Trophy size={180} className="text-emerald-500" />
            </div>
            <div className="relative z-10 flex items-center gap-4 mb-8">
               <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 text-emerald-500 shadow-sm shadow-emerald-500/20">
                  <Archive size={24} />
               </div>
               <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Top 5 Available Frozen</h3>
                  <p className="text-[9px] font-black text-emerald-600 uppercase tracking-[0.4em] mt-1.5 italic">Real-Time Asset Inventory</p>
               </div>
            </div>
            <div className="relative z-10 space-y-4">
               {top5Available.length > 0 ? top5Available.map((item, idx) => (
                 <div key={item.id} className="flex items-center justify-between bg-slate-50 dark:bg-white/5 p-5 rounded-2xl border border-slate-100 dark:border-white/5 transition-all hover:bg-emerald-50 dark:hover:bg-emerald-500/10">
                    <div className="flex items-center gap-4">
                       <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-xs italic shadow-md">#{idx + 1}</div>
                       <div className="flex flex-col">
                          <span className="font-black text-slate-800 dark:text-slate-200 uppercase text-sm italic tracking-tight">{item.name}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.cartons.toLocaleString()} Master Cartons</span>
                       </div>
                    </div>
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums italic">{item.weight.toLocaleString()} <span className="text-[10px] opacity-60">KG</span></span>
                 </div>
               )) : (
                 <div className="py-12 text-center text-slate-300 italic font-black uppercase text-xs tracking-widest opacity-30">No available stock data</div>
               )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 shadow-2xl border-4 border-cyan-500/20 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform">
                <Target size={180} className="text-cyan-500" />
             </div>
             <div className="relative z-10 flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center border border-cyan-500/20 text-cyan-500 shadow-sm shadow-cyan-500/20">
                   <TrendingUp size={24} />
                </div>
                <div>
                   <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">High Demand Selling</h3>
                   <p className="text-[9px] font-black text-cyan-600 uppercase tracking-[0.4em] mt-1.5 italic">Consignment Velocity Monitor</p>
                </div>
             </div>
             <div className="relative z-10 space-y-4">
                {top5Sold.length > 0 ? top5Sold.map((item, idx) => (
                  <div key={item.id} className="flex items-center justify-between bg-slate-50 dark:bg-white/5 p-5 rounded-2xl border border-slate-100 dark:border-white/5 transition-all hover:bg-cyan-50 dark:hover:bg-cyan-500/10">
                     <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center font-black text-xs italic shadow-md">#{idx + 1}</div>
                        <div className="flex flex-col">
                           <span className="font-black text-slate-800 dark:text-slate-200 uppercase text-sm italic tracking-tight">{item.name}</span>
                           <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.cartons.toLocaleString()} Units Shipped</span>
                        </div>
                     </div>
                     <span className="text-xl font-black text-cyan-600 dark:text-cyan-400 tabular-nums italic">{item.weight.toLocaleString()} <span className="text-[10px] opacity-60">KG</span></span>
                  </div>
                )) : (
                  <div className="py-12 text-center text-slate-300 italic font-black uppercase text-xs tracking-widest opacity-30">No outward sales data found</div>
                )}
             </div>
          </div>
        </div>
      </div>

      <div className="px-4">
        <div className="bg-slate-900 rounded-[4rem] p-10 border-4 border-[#0AC4E0]/20 shadow-3xl relative overflow-hidden group">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
            <div>
              <div className="flex items-center space-x-4 mb-2">
                <div className="w-10 h-10 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                  <Snowflake size={20} className="text-cyan-400 animate-spin-slow" />
                </div>
                <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Cold Storage Matrix</h3>
              </div>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.5em]">Real-Time Arctic Zone Monitor</p>
            </div>
            <button 
              onClick={() => setShowWarehouseModal(true)}
              className="flex items-center gap-3 px-8 py-4 bg-[#0AC4E0] text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 transition-all active:scale-95"
            >
               <TableProperties size={16} />
               <span>View Detailed Comparison</span>
            </button>
          </div>
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {storeSummaries.map((s, idx) => (
              <div 
                key={s.name} 
                onClick={() => setShowWarehouseModal(true)}
                className="bg-[#0c1221] border border-white/5 rounded-3xl p-8 flex flex-col items-center text-center space-y-6 hover:bg-white/5 transition-all group/store relative overflow-hidden cursor-pointer"
              >
                 <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                 <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 text-cyan-400 shadow-inner group-hover/store:scale-110 transition-transform">
                   <Warehouse size={28} />
                 </div>
                 <div>
                    <h4 className="text-xl font-black text-white uppercase italic tracking-tight leading-none mb-2">{s.name}</h4>
                    <div className="flex items-center justify-center gap-2">
                       <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></div>
                       <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic">Live State</span>
                    </div>
                 </div>
                 <div className="w-full space-y-4 border-t border-white/5 pt-6">
                    <div className="flex flex-col items-center">
                       <p className="text-[8px] font-black text-slate-500 uppercase mb-1">TOTAL WEIGHT</p>
                       <span className="text-3xl font-black text-white tracking-tighter tabular-nums">{s.weight.toLocaleString()} <span className="text-xs opacity-30 italic">KG</span></span>
                    </div>
                    <div className="flex flex-col items-center">
                       <p className="text-[8px] font-black text-slate-500 uppercase mb-1">CTN COUNT</p>
                       <span className="text-2xl font-black text-slate-400 tracking-tighter tabular-nums">{s.cartons.toLocaleString()} <span className="text-xs opacity-30 italic">CTN</span></span>
                    </div>
                 </div>
              </div>
            ))}
            <div 
              className="bg-gradient-to-br from-indigo-900 to-indigo-950 border-2 border-indigo-500/30 rounded-3xl p-8 flex flex-col items-center text-center space-y-6 relative overflow-hidden shadow-2xl group/total"
            >
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/total:scale-110 transition-transform"><Layers size={100} className="text-white" /></div>
               <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 text-white shadow-xl">
                  <Database size={28} />
               </div>
               <div>
                  <h4 className="text-xl font-black text-white uppercase italic tracking-tight leading-none mb-2">Overall total</h4>
                  <div className="flex items-center justify-center gap-2">
                     <span className="text-[8px] font-black text-indigo-300 uppercase tracking-widest italic opacity-0">.</span>
                  </div>
               </div>
               <div className="w-full space-y-4 border-t border-white/10 pt-6">
                  <div className="flex flex-col items-center">
                     <p className="text-[8px] font-black text-indigo-300 uppercase mb-1">TOTAL WEIGHT</p>
                     <span className="text-3xl font-black text-white tracking-tighter tabular-nums">{grandTotals.weight.toLocaleString()} <span className="text-xs opacity-30 italic">KG</span></span>
                  </div>
                  <div className="flex flex-col items-center">
                     <p className="text-[8px] font-black text-indigo-300 uppercase mb-1">CTN COUNT</p>
                     <span className="text-2xl font-black text-indigo-200 tracking-tighter tabular-nums">{grandTotals.cartons.toLocaleString()} <span className="text-xs opacity-30 italic">CTN</span></span>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {showWarehouseModal && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl z-[150] flex items-center justify-center p-4 md:p-8">
           <div className="bg-white dark:bg-slate-900 rounded-[4rem] w-full max-w-7xl shadow-3xl overflow-hidden animate-in zoom-in-95 border border-slate-100 dark:border-white/5 flex flex-col max-h-[90vh]">
              <div className="bg-slate-900 p-10 flex justify-between items-center relative overflow-hidden border-b border-white/5">
                 <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><Database size={300} className="text-white" /></div>
                 <div className="relative z-10 flex items-center gap-6">
                    <div className="w-16 h-16 bg-[#0AC4E0] rounded-2xl flex items-center justify-center text-white shadow-xl"><Warehouse size={32} /></div>
                    <div>
                       <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Short Summary Of All Warehouse</h3>
                    </div>
                 </div>
                 <div className="relative z-10 flex items-center gap-4">
                    <button 
                      onClick={handleDownloadWarehouseSummaryPDF} 
                      disabled={isExportingModal}
                      className="px-8 py-4 bg-[#0AC4E0] text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl flex items-center gap-3 active:scale-95 disabled:opacity-50"
                    >
                       {isExportingModal ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
                       <span>Export Comparison PDF</span>
                    </button>
                    <button onClick={() => setShowWarehouseModal(false)} className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white hover:bg-rose-500 transition-all border border-white/10"><X size={28} /></button>
                 </div>
              </div>

              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar p-10 overflow-y-auto custom-scrollbar">
                 <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-8 space-y-8">
                       <div className="flex items-center gap-4 mb-2">
                          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><ArrowRightLeft size={20} /></div>
                          <h4 className="text-xl font-black uppercase italic tracking-tight">Store 1 & Store 2 Parallel View</h4>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {['Store 1', 'Store 2'].map(sName => {
                             const s = storeSummaries.find(ss => ss.name === sName);
                             return (
                               <div key={sName} className="bg-slate-50 dark:bg-white/5 rounded-[3rem] p-8 border border-slate-100 dark:border-white/5 shadow-inner">
                                  <div className="flex justify-between items-center mb-8 border-b border-slate-200 dark:border-white/10 pb-4 px-2">
                                     <span className="text-2xl font-black italic tracking-tighter uppercase">{sName}</span>
                                     <div className="text-right">
                                        <p className="text-[9px] font-black text-slate-400 uppercase">WEIGHT Total</p>
                                        <span className="text-lg font-black text-blue-600 italic">{s?.weight.toLocaleString()} KG</span>
                                     </div>
                                  </div>
                                  <div className="space-y-4">
                                     {s?.varieties.map((v, vidx) => (
                                       <div key={vidx} className="bg-white dark:bg-slate-800 p-5 rounded-2xl flex justify-between items-center shadow-sm hover:shadow-md transition-shadow group">
                                          <div className="flex items-center gap-4">
                                             <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors"><Fish size={16} /></div>
                                             <span className="font-black text-xs uppercase italic tracking-tight text-slate-700 dark:text-slate-200">{v.name}</span>
                                          </div>
                                          <div className="flex items-center gap-5">
                                             <span className="text-md font-black text-slate-900 dark:text-white tabular-nums">{v.weight.toLocaleString()}<span className="text-[9px] opacity-40 italic ml-1">KG</span></span>
                                             <span className="text-xs font-bold text-slate-400 tabular-nums">{v.cartons} <span className="opacity-40 uppercase text-[8px]">CTN</span></span>
                                          </div>
                                       </div>
                                     ))}
                                     {(!s || s.varieties.length === 0) && (
                                       <div className="py-20 text-center opacity-20 italic font-black uppercase text-xs">No active varieties found</div>
                                     )}
                                  </div>
                               </div>
                             );
                          })}
                       </div>
                    </div>

                    <div className="lg:col-span-4 space-y-8">
                       <div className="flex items-center gap-4 mb-2">
                          <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center text-cyan-600"><MapPin size={20} /></div>
                          <h4 className="text-xl font-black uppercase italic tracking-tight">ABC Store Registry</h4>
                       </div>
                       
                       {(() => {
                          const abc = storeSummaries.find(ss => ss.name === 'ABC Store');
                          return (
                            <div className="bg-cyan-500/5 dark:bg-cyan-500/10 rounded-[3rem] p-10 border-2 border-cyan-100 dark:border-cyan-500/20 shadow-xl h-fit">
                               <div className="flex justify-between items-center mb-8 border-b border-cyan-200 dark:border-cyan-500/20 pb-4 px-2">
                                  <span className="text-2xl font-black italic tracking-tighter uppercase text-cyan-600">ABC Warehouse</span>
                                  <div className="text-right">
                                     <p className="text-[9px] font-black text-cyan-400 uppercase">Live WEIGHT</p>
                                     <span className="text-lg font-black text-cyan-700 dark:text-cyan-400 italic">{abc?.weight.toLocaleString()} KG</span>
                                  </div>
                               </div>
                               <div className="space-y-4">
                                  {abc?.varieties.map((v, vidx) => (
                                    <div key={vidx} className="bg-white dark:bg-slate-900/80 p-5 rounded-2xl flex justify-between items-center shadow-sm border border-cyan-50 dark:border-cyan-900/30">
                                       <span className="font-black text-xs uppercase italic tracking-tight text-slate-700 dark:text-slate-200">{v.name}</span>
                                       <div className="flex items-center gap-5">
                                          <span className="text-md font-black text-cyan-600 tabular-nums">{v.weight.toLocaleString()}<span className="text-[9px] opacity-40 ml-1">KG</span></span>
                                          <span className="text-xs font-bold text-slate-400">{v.cartons} <span className="opacity-40 uppercase text-[8px]">CTN</span></span>
                                       </div>
                                    </div>
                                  ))}
                                  {(!abc || abc.varieties.length === 0) && (
                                    <div className="py-20 text-center opacity-20 italic font-black uppercase text-xs">ABC Store Empty</div>
                                  )}
                               </div>
                               
                               <div className="mt-12 pt-8 border-t border-cyan-200 dark:border-cyan-500/20 space-y-4">
                                  <div className="flex justify-between items-center px-2">
                                     <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest">Store Percentage</span>
                                     <span className="text-sm font-black text-cyan-600">{abc?.percentage.toFixed(1)}%</span>
                                  </div>
                                  <div className="w-full h-2.5 bg-cyan-950/10 dark:bg-black/40 rounded-full overflow-hidden">
                                     <div className="h-full bg-cyan-500 rounded-full transition-all duration-1000" style={{ width: `${abc?.percentage}%` }}></div>
                                  </div>
                               </div>
                            </div>
                          );
                       })()}
                    </div>
                 </div>
              </div>

              <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                 <div className="flex items-center gap-10">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cumulative Total WEIGHT</span>
                       <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums italic tracking-tighter">{grandTotals.weight.toLocaleString()} <span className="text-sm opacity-40">KG</span></span>
                    </div>
                    <div className="w-px h-12 bg-slate-200 dark:bg-white/10 hidden md:block"></div>
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cumulative CTN COUNT</span>
                       <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums italic tracking-tighter">{grandTotals.cartons.toLocaleString()} <span className="text-sm opacity-40">CTN</span></span>
                    </div>
                 </div>
                 <button 
                   onClick={() => setShowWarehouseModal(false)}
                   className="px-12 py-5 bg-slate-900 text-white rounded-[1.8rem] font-black uppercase text-[12px] tracking-[0.2em] shadow-xl hover:scale-105 transition-all"
                 >
                    Close Comparison
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* RECENT HISTORY REGISTRY */}
      <div className="px-4">
        <div className="bg-[#0f172a] rounded-[4rem] p-12 border-4 border-slate-800 shadow-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <History size={300} className="text-white" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
             <div>
                <div className="flex items-center space-x-4 mb-3">
                   <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                      <Zap size={24} className="text-[#0AC4E0] animate-pulse" />
                   </div>
                   <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter leading-none">Recent History Registry</h3>
                </div>
                <p className="text-[11px] text-slate-500 font-black uppercase tracking-[0.5em]">Real-time system audit • Last 5 actual software entries</p>
             </div>
             <button onClick={() => onNavigate('reports')} className="px-8 py-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 transition-all group/btn flex items-center gap-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover/btn:text-white">View Full History</span>
                <ChevronRight size={14} className="text-slate-500 group-hover/btn:text-white group-hover/btn:translate-x-1 transition-all" />
             </button>
          </div>

          <div className="relative z-10 space-y-3">
             {lastEntries.length > 0 ? (
                <div className="w-full overflow-hidden">
                   <div className="grid grid-cols-12 bg-white/5 rounded-2xl px-8 py-4 mb-2 text-[9px] font-black text-slate-500 uppercase tracking-widest border border-white/5">
                      <div className="col-span-2">Entry Timestamp</div>
                      <div className="col-span-1 text-center">Type</div>
                      <div className="col-span-3">Item Designation</div>
                      <div className="col-span-4">Operational Detail</div>
                      <div className="col-span-2 text-right">Magnitude</div>
                   </div>
                   <div className="space-y-2">
                     {lastEntries.map((item, idx) => (
                       <div key={idx} className="grid grid-cols-12 items-center bg-white/5 backdrop-blur-xl border border-white/5 rounded-2xl px-8 py-5 hover:bg-white/10 transition-all group/row">
                          <div className="col-span-2">
                             <div className="flex items-center gap-3">
                                <Clock size={12} className="text-slate-500" />
                                <span className="text-[12px] font-black text-slate-300 tabular-nums">{item.date}</span>
                             </div>
                          </div>
                          <div className="col-span-1 flex justify-center">
                             <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-transform group-hover/row:scale-110 ${
                               item.category === 'PURCHASE' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' :
                               item.type === 'INWARD' 
                               ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                               : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                             }`}>
                                {item.category === 'PURCHASE' ? <ShoppingCart size={14} /> :
                                 item.type === 'INWARD' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                             </div>
                          </div>
                          <div className="col-span-3">
                             <span className="text-[13px] font-black text-white uppercase italic tracking-tight">{item.title}</span>
                          </div>
                          <div className="col-span-4 border-l border-white/5 pl-6">
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate block opacity-70 group-hover/row:opacity-100 transition-opacity">{item.detail}</span>
                          </div>
                          <div className="col-span-2 text-right">
                             <span className={`text-[15px] font-black tracking-tighter tabular-nums ${
                                item.type === 'INWARD' || item.category === 'PURCHASE' ? 'text-emerald-400' : 'text-rose-400'
                             }`}>{item.amount}</span>
                          </div>
                       </div>
                     ))}
                   </div>
                </div>
             ) : (
               <div className="py-20 text-center opacity-20 italic font-black uppercase text-xs tracking-[0.5em] text-white border-2 border-dashed border-white/5 rounded-[3rem]">No recorded entry protocol in system</div>
             )}
          </div>
        </div>
      </div>

      <p className="text-center text-[10px] font-black text-slate-300 uppercase tracking-[0.5em] pt-8 pb-4">© 2026 • ALL RIGHTS RESERVED BY EJAZ</p>
    </div>
  );
};

export default Dashboard;
