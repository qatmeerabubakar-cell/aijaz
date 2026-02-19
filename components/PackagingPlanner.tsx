
import React, { useState, useMemo } from 'react';
import { 
  ShoppingCart, 
  Boxes, 
  Search, 
  History, 
  Plus, 
  Trash2, 
  FileDown, 
  Loader2, 
  Calculator,
  X,
  Calendar,
  Layers,
  ArrowRight,
  Info,
  Archive,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  FileText,
  FileCheck,
  Building,
  CheckCircle2,
  MapPin,
  ClipboardCheck,
  ChevronDown,
  Warehouse,
  Lightbulb
} from 'lucide-react';
import { PackingProduct, PackingTransaction } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface PlannedOrderItem {
  id: string;
  productId: string;
  name: string;
  orderQty: number;
  store: string; 
}

interface PackagingPlannerProps {
  products: PackingProduct[];
  transactions: PackingTransaction[];
}

const PackagingPlanner: React.FC<PackagingPlannerProps> = ({ products, transactions }) => {
  const [companyName, setCompanyName] = useState('');
  const [plannedOrderItems, setPlannedOrderItems] = useState<PlannedOrderItem[]>([]);
  const [selProductId, setSelProductId] = useState('');
  const [selOrderQty, setSelOrderQty] = useState('');
  const [selStore, setSelStore] = useState<'ST Factory' | 'ABC Factory'>('ST Factory'); 
  const [isExportingApproval, setIsExportingApproval] = useState(false);
  const [isExportingOrder, setIsExportingOrder] = useState(false);

  const productStockByZone = useMemo(() => {
    const stock: Record<string, Record<string, number>> = {};
    products.forEach(p => {
      stock[p.id] = { 'ST Factory': 0, 'ABC Factory': 0 };
    });
    transactions.forEach(t => {
      if (stock[t.productId]) {
        if (t.type === 'INWARD') stock[t.productId][t.store] += t.qty;
        else stock[t.productId][t.store] -= t.qty;
      }
    });
    return stock;
  }, [products, transactions]);

  const getProductContext = (pid: string) => {
    const product = products.find(p => p.id === pid);
    const zones = productStockByZone[pid] || { 'ST Factory': 0, 'ABC Factory': 0 };
    const balance = zones['ST Factory'] + zones['ABC Factory'];
    
    const inwardTxs = transactions
      .filter(t => t.productId === pid && t.type === 'INWARD')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const lastPurchase = inwardTxs[0] || null;

    return {
      name: product?.name || '?',
      balance,
      stFactoryStock: zones['ST Factory'],
      abcFactoryStock: zones['ABC Factory'],
      lastQty: lastPurchase?.qty || 0,
      lastDate: lastPurchase?.date || 'No Record'
    };
  };

  const selectedProductInfo = useMemo(() => {
    if (!selProductId) return null;
    return getProductContext(selProductId);
  }, [selProductId, productStockByZone, products, transactions]);

  const addItemToPlan = () => {
    if (!selProductId || !selOrderQty) return;
    const prod = products.find(p => p.id === selProductId);
    if (prod) {
      const newItem: PlannedOrderItem = {
        id: crypto.randomUUID(),
        productId: selProductId,
        name: prod.name,
        orderQty: parseInt(selOrderQty),
        store: selStore
      };
      setPlannedOrderItems([...plannedOrderItems, newItem]);
      setSelProductId('');
      setSelOrderQty('');
    }
  };

  const removeItem = (id: string) => {
    setPlannedOrderItems(plannedOrderItems.filter(i => i.id !== id));
  };

  const handleExportApprovalPDF = async () => {
    setIsExportingApproval(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const dateStr = new Date().toLocaleDateString();

    const addHeader = () => {
      try { doc.addImage(LOGO_URL, 'PNG', 12, 10, 18, 18); } catch (e) {}
      doc.setFontSize(20); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 35, 18);
      doc.setFontSize(11); doc.setTextColor(100, 116, 139);
      doc.text("APPROVAL ORDER REPORT", 35, 24);
      doc.setDrawColor(241, 245, 249); doc.line(12, 30, 198, 30);
    };

    addHeader();
    doc.setFontSize(10); doc.setTextColor(15, 23, 42);
    doc.text(`Report Generation Date: ${dateStr}`, 12, 38);
    if (companyName) doc.text(`Vendor Context: ${companyName.toUpperCase()}`, 12, 44);

    autoTable(doc, {
      startY: 50,
      head: [['Wh. Zone', 'Material Name', 'Last Buy Date', 'Last Qty', 'New Qty Order']],
      body: plannedOrderItems.map(item => {
        const ctx = getProductContext(item.productId);
        return [
          item.store,
          item.name.toUpperCase(),
          ctx.lastDate,
          `${ctx.lastQty.toLocaleString()} Qty`,
          `${item.orderQty.toLocaleString()} Qty`
        ];
      }),
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42] },
      styles: { fontSize: 9 },
      margin: { left: 12, right: 12 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 35;
    doc.setDrawColor(180);
    doc.line(12, finalY, 85, finalY); 
    doc.line(125, finalY, 198, finalY);
    doc.setFontSize(10); doc.setTextColor(71, 85, 105);
    doc.text("Order Plan Prepared By", 28, finalY + 6);
    doc.text("Management Approval", 145, finalY + 6);

    doc.save(`ST_Approval_Order_${dateStr.replace(/\//g, '-')}.pdf`);
    setIsExportingApproval(false);
  };

  const handleExportOrderPDF = async () => {
    setIsExportingOrder(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const dateStr = new Date().toLocaleDateString();
    const timeStr = new Date().toLocaleTimeString();

    const addHeader = () => {
      try { doc.addImage(LOGO_URL, 'PNG', 12, 10, 20, 20); } catch (e) {}
      doc.setFontSize(26); doc.setTextColor(34, 197, 94); doc.setFont("helvetica", "bold");
      doc.text("PURCHASE ORDER", 38, 20);
      doc.setFontSize(10); doc.setTextColor(100, 116, 139);
      doc.text("Singularity Traders • Official Procurement Manifest", 38, 26);
      doc.setDrawColor(241, 245, 249); doc.line(12, 32, 198, 32);
    };

    addHeader();
    
    doc.setFontSize(12); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
    doc.text("SUPPLIER / VENDOR NAME:", 12, 42);
    doc.setFontSize(14); doc.setTextColor(5, 150, 105);
    doc.text(companyName ? companyName.toUpperCase() : "GENERAL PROCUREMENT", 12, 50);
    
    doc.setFontSize(10); doc.setTextColor(100, 116, 139); doc.setFont("helvetica", "normal");
    doc.text(`Booking Date: ${dateStr}`, 150, 42);
    doc.text(`Booking Time: ${timeStr}`, 150, 48);

    autoTable(doc, {
      startY: 58,
      head: [['S.No', 'Packaging Material Name', 'Order Qty', 'Warehouse Zone']],
      body: plannedOrderItems.map((item, idx) => [
        idx + 1,
        item.name.toUpperCase(),
        `${item.orderQty.toLocaleString()} Qty`,
        item.store
      ]),
      theme: 'striped',
      headStyles: { fillColor: [5, 150, 105], fontSize: 11 },
      styles: { fontSize: 10, cellPadding: 6 },
      margin: { left: 12, right: 12 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 40;
    doc.setFontSize(11); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
    doc.text("Authorized Signature:", 140, finalY);
    doc.line(140, finalY + 15, 198, finalY + 15);

    const safeFileName = companyName ? companyName.replace(/\s+/g, '_') : 'Order';
    doc.save(`ST_PurchaseOrder_${safeFileName}_${dateStr.replace(/\//g, '-')}.pdf`);
    setIsExportingOrder(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black bg-gradient-to-br from-rose-500 to-rose-700 bg-clip-text text-transparent uppercase italic tracking-tighter leading-none mb-2">Packaging Order Plan</h2>
          <div className="flex items-center space-x-3 text-slate-400">
             <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></div>
             <p className="text-[10px] font-black uppercase tracking-[0.4em]">Strategic Order Planning for New Consignments</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button 
            onClick={handleExportApprovalPDF} 
            disabled={isExportingApproval || plannedOrderItems.length === 0}
            className="bg-slate-900 text-white font-black px-6 py-4 rounded-2xl flex items-center space-x-2 shadow-xl hover:bg-black transition-all disabled:opacity-50"
          >
            {isExportingApproval ? <Loader2 size={18} className="animate-spin" /> : <FileCheck size={18} />}
            <span className="text-[10px] uppercase tracking-widest">Approval Report</span>
          </button>
          <button 
            onClick={handleExportOrderPDF} 
            disabled={isExportingOrder || plannedOrderItems.length === 0}
            className="bg-emerald-600 text-white font-black px-6 py-4 rounded-2xl flex items-center space-x-2 shadow-xl hover:bg-emerald-700 transition-all disabled:opacity-50"
          >
            {isExportingOrder ? <Loader2 size={18} className="animate-spin" /> : <ShoppingCart size={18} />}
            <span className="text-[10px] uppercase tracking-widest">Final Order</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border-2 border-slate-100 dark:border-slate-800 shadow-2xl">
             <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500"><Building size={24} /></div>
                <h3 className="text-xl font-black uppercase italic tracking-tighter">Vendor / Supplier Name</h3>
             </div>
             <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Supplier / Factory Name</label>
                <div className="relative">
                   <Building className="absolute left-5 top-1/2 -translate-y-1/2 text-rose-500" size={18} />
                   <input 
                     type="text" 
                     value={companyName} 
                     onChange={e => setCompanyName(e.target.value)}
                     placeholder="e.g. Modern Packaging Co." 
                     className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-3xl pl-14 pr-6 py-4 font-black outline-none focus:border-rose-500 transition-all dark:text-white"
                   />
                </div>
             </div>
          </div>

          <div className="bg-slate-900 dark:bg-slate-950 rounded-[3rem] p-10 border-2 border-emerald-500/20 shadow-2xl space-y-8">
             <div className="flex items-center gap-3">
                <Plus className="text-emerald-400" size={24} />
                <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Add to Plan</h3>
             </div>

             <div className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Select Material</label>
                   <div className="relative">
                      <Boxes className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-400" size={18} />
                      <select 
                        value={selProductId} 
                        onChange={e => setSelProductId(e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-800 text-white rounded-3xl pl-14 pr-10 py-4 font-black outline-none focus:border-emerald-500 appearance-none cursor-pointer text-xs"
                      >
                         <option value="">Choose Material...</option>
                         {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Wh. Target Zone</label>
                   <div className="relative">
                      <Warehouse className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-400" size={18} />
                      <select 
                        value={selStore} 
                        onChange={e => setSelStore(e.target.value as any)}
                        className="w-full bg-slate-800 border-2 border-slate-800 text-white rounded-3xl pl-14 pr-10 py-4 font-black outline-none focus:border-emerald-500 appearance-none cursor-pointer text-xs"
                      >
                         <option value="ST Factory">ST Factory</option>
                         <option value="ABC Factory">ABC Factory</option>
                      </select>
                      <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                   </div>
                </div>

                {selectedProductInfo && (
                   <div className="bg-white/5 rounded-3xl p-6 space-y-4 border border-white/5 animate-in fade-in zoom-in-95">
                      <div className="flex justify-between items-center">
                         <span className="text-[9px] font-black text-slate-500 uppercase">Live Global Balance</span>
                         <span className="text-xl font-black text-emerald-400 italic">{selectedProductInfo.balance.toLocaleString()} Qty</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                         <span>Last Purchase: {selectedProductInfo.lastDate}</span>
                         <span className="text-white">{selectedProductInfo.lastQty.toLocaleString()} Qty</span>
                      </div>
                   </div>
                )}

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Proposed Order Qty</label>
                   <div className="relative">
                      <Calculator className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-400" size={18} />
                      <input 
                        type="number" 
                        value={selOrderQty} 
                        onChange={e => setSelOrderQty(e.target.value)}
                        placeholder="0" 
                        className="w-full bg-slate-800 border-2 border-slate-800 text-white rounded-3xl pl-14 pr-6 py-4 font-black text-xl outline-none focus:border-emerald-500 transition-all placeholder:text-slate-700" 
                      />
                   </div>
                </div>

                <button 
                  onClick={addItemToPlan}
                  disabled={!selProductId || !selOrderQty}
                  className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-black uppercase text-[11px] tracking-[0.3em] shadow-xl hover:bg-emerald-500 transition-all transform active:scale-95 disabled:opacity-20 flex items-center justify-center gap-3"
                >
                   <Plus size={18} />
                   Add to Proposal
                </button>
             </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] border-2 border-slate-100 dark:border-slate-800 shadow-2xl flex flex-col min-h-[600px] overflow-hidden">
             <div className="p-10 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                <div>
                   <h3 className="text-2xl font-black uppercase italic tracking-tighter">Planned Order Manifest</h3>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Simulated Procurement Workspace</p>
                </div>
                <div className="flex items-center gap-3">
                   <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400"><ShoppingCart size={24} /></div>
                </div>
             </div>

             <div className="flex-1 p-8 space-y-4 overflow-y-auto custom-scrollbar">
                {plannedOrderItems.map(item => {
                   const ctx = getProductContext(item.productId);
                   return (
                     <div key={item.id} className="group bg-slate-50 dark:bg-slate-800/40 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-emerald-500 transition-all">
                        <div className="flex items-center space-x-6">
                           <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-inner">
                              <Archive className="text-emerald-500" size={28} />
                           </div>
                           <div>
                              <h4 className="text-lg font-black uppercase italic tracking-tight">{item.name}</h4>
                              <div className="flex items-center gap-4 mt-1">
                                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-100">Zone: {item.store}</span>
                                 <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/10">Stock: {ctx.balance.toLocaleString()}</span>
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center justify-between md:justify-end gap-10 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
                           <div className="text-right">
                              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Proposed Order</p>
                              <span className="text-3xl font-black text-[#2845D6] tracking-tighter italic tabular-nums">{item.orderQty.toLocaleString()}</span>
                              <span className="text-[10px] font-black text-slate-400 ml-2 uppercase tracking-widest">Qty</span>
                           </div>
                           <button onClick={() => removeItem(item.id)} className="w-12 h-12 bg-white dark:bg-slate-800 text-slate-300 hover:text-rose-500 rounded-2xl flex items-center justify-center transition-all shadow-sm"><Trash2 size={20} /></button>
                        </div>
                     </div>
                   );
                })}
                {plannedOrderItems.length === 0 && (
                   <div className="h-full flex flex-col items-center justify-center py-24 text-slate-200 dark:text-slate-800">
                      <Lightbulb size={100} strokeWidth={1} className="animate-pulse" />
                      <p className="text-xl font-black uppercase italic tracking-widest mt-6">Workspace Empty</p>
                   </div>
                )}
             </div>

             <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-4">
                   <div className="w-14 h-14 bg-slate-900 rounded-[1.8rem] flex items-center justify-center text-white"><ClipboardCheck size={28} /></div>
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Order Payload</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                        {plannedOrderItems.reduce((acc, i) => acc + i.orderQty, 0).toLocaleString()} <span className="text-xs opacity-40 italic">QTY</span>
                      </p>
                   </div>
                </div>
                {plannedOrderItems.length > 0 && (
                   <button onClick={() => setPlannedOrderItems([])} className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-rose-500 transition-colors">
                      <X size={14} /> Clear Proposal
                   </button>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackagingPlanner;
