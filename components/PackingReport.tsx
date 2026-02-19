
import React, { useState, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PackingProduct, PackingTransaction, Party } from '../types';
import { 
  Package, 
  ArrowDown, 
  ArrowUp, 
  FileDown, 
  Calendar, 
  ArrowRight,
  Search,
  BarChart2,
  List,
  Layers,
  Eye,
  X,
  ShieldCheck,
  FileText,
  Activity,
  ClipboardList,
  Loader2,
  MapPin,
  Filter,
  Edit3,
  Trash2,
  Save,
  Users
} from 'lucide-react';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface Props {
  products: PackingProduct[];
  transactions: PackingTransaction[];
  parties: Party[];
  onUpdateTransaction: (tx: PackingTransaction) => void;
  onDeleteTransaction: (id: string) => void;
}
// ... existing component implementation remains same, just LOGO_URL changed
type ViewType = 'summary' | 'detailed';

const PackingReport: React.FC<Props> = ({ products, transactions, parties, onUpdateTransaction, onDeleteTransaction }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewType, setViewType] = useState<ViewType>('summary');
  const [storeFilter, setStoreFilter] = useState<'All' | 'ST Factory' | 'ABC Factory'>('All');
  const [viewingProofUrl, setViewingProofUrl] = useState<string | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<PackingTransaction | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  const [fromDate, setFromDate] = useState(firstOfMonth);
  const [toDate, setToDate] = useState(today);

  const ledgerData = useMemo(() => {
    const stores: ('ST Factory' | 'ABC Factory')[] = ['ST Factory', 'ABC Factory'];
    const rows: any[] = [];

    products.forEach(p => {
      if (!p.name.toLowerCase().includes(searchTerm.toLowerCase())) return;

      stores.forEach(store => {
        if (storeFilter !== 'All' && store !== storeFilter) return;

        let opening = 0;
        let inward = 0;
        let outward = 0;
        let hasAnyProof = false;

        transactions.filter(t => t.productId === p.id && t.store === store).forEach(t => {
          if (t.date < fromDate) {
            if (t.type === 'INWARD') opening += t.qty;
            else opening -= t.qty;
          } else if (t.date >= fromDate && t.date <= toDate) {
            if (t.type === 'INWARD') inward += t.qty;
            else outward += t.qty;
            if (t.proofUrl) hasAnyProof = true;
          }
        });

        const balance = opening + inward - outward;

        if (opening !== 0 || inward !== 0 || outward !== 0 || balance !== 0) {
          rows.push({
            productId: p.id,
            name: p.name,
            imageUrl: p.imageUrl,
            store,
            opening,
            inward,
            outward,
            balance,
            hasProof: hasAnyProof
          });
        }
      });
    });
    return rows;
  }, [products, transactions, fromDate, toDate, searchTerm, storeFilter]);

  const detailedLogs = useMemo(() => {
    const logs: any[] = [];
    const sortedTxs = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const balances: Record<string, number> = {};

    sortedTxs.forEach(t => {
      const product = products.find(p => p.id === t.productId);
      if (!product) return;

      const key = `${t.productId}-${t.store}`;
      if (!balances[key]) balances[key] = 0;
      const preBal = balances[key];
      
      if (t.type === 'INWARD') balances[key] += t.qty;
      else balances[key] -= t.qty;

      const dateMatch = t.date >= fromDate && t.date <= toDate;
      const searchMatch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const storeMatch = storeFilter === 'All' || t.store === storeFilter;

      if (dateMatch && searchMatch && storeMatch) {
        logs.push({
          ...t,
          productName: product.name,
          imageUrl: product.imageUrl,
          preBalance: preBal,
          postBalance: balances[key]
        });
      }
    });

    return logs.reverse();
  }, [products, transactions, fromDate, toDate, searchTerm, storeFilter]);

  const generatePDFReport = async () => {
    setIsGeneratingPdf(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const now = new Date();
    const dateStr = now.toLocaleDateString();

    const addHeader = (doc: jsPDF) => {
      try { 
        doc.saveGraphicsState();
        doc.circle(19.5, 17.5, 7.5, 'S');
        doc.clip();
        doc.addImage(LOGO_URL, 'PNG', 12, 10, 15, 15); 
        doc.restoreGraphicsState();
        doc.setDrawColor(40, 69, 214);
        doc.setLineWidth(0.2);
        doc.circle(12 + 7.5, 10 + 7.5, 7.5, 'D');
      } catch (e) {}

      doc.setFontSize(20); doc.setTextColor(40, 69, 214); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 32, 18);
      doc.setFontSize(10); doc.setTextColor(100, 116, 139);
      doc.text(`PACKAGING STOCK ${viewType.toUpperCase()} REPORT`, 32, 23);
      doc.setFontSize(8); doc.text(`Range: ${fromDate} to ${toDate} | Zone: ${storeFilter}`, 145, 18);
      doc.setDrawColor(241, 245, 249); doc.line(12, 28, 198, 28);
    };

    const addFooter = (doc: jsPDF) => {
      const pageHeight = doc.internal.pageSize.height;
      doc.setFontSize(10); doc.setTextColor(100, 116, 139); doc.setFont("helvetica", "bold");
      doc.text("Checked By: ________________________", 12, pageHeight - 15);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8);
      doc.text(`Page ${doc.getNumberOfPages()}`, 185, pageHeight - 15);
    };

    if (viewType === 'summary') {
      autoTable(doc, {
        startY: 35,
        head: [['Warehouse Zone', 'Material Name', 'Opening', 'Inward (+)', 'Outward (-)', 'Net Balance']],
        body: ledgerData.map(r => [
          r.store,
          r.name.toUpperCase(),
          r.opening.toLocaleString(),
          r.inward.toLocaleString(),
          r.outward.toLocaleString(),
          r.balance.toLocaleString()
        ]),
        theme: 'grid',
        headStyles: { fillColor: [40, 69, 214] },
        styles: { fontSize: 9 },
        margin: { left: 12, right: 12 },
        didDrawPage: (data) => { addHeader(doc); addFooter(doc); }
      });
    } else {
      autoTable(doc, {
        startY: 35,
        head: [['Date', 'Warehouse Zone', 'Source/Reference', 'Material Name', 'Qty Flux', 'Balance']],
        body: detailedLogs.map(l => [
          l.date,
          l.store,
          l.source.toUpperCase(),
          l.productName.toUpperCase(),
          l.type === 'INWARD' ? `+${l.qty}` : `-${l.qty}`,
          l.postBalance.toLocaleString()
        ]),
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59] },
        styles: { fontSize: 8 },
        margin: { left: 12, right: 12 },
        didDrawPage: (data) => { addHeader(doc); addFooter(doc); }
      });
    }

    doc.save(`ST_Packing_${viewType}_${today}.pdf`);
    setIsGeneratingPdf(false);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTransaction) {
      onUpdateTransaction(editingTransaction);
      setEditingTransaction(null);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("CAUTION: This will permanently erase this record from local and cloud databases. Proceed?")) {
      onDeleteTransaction(id);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl flex flex-col xl:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Filter materials..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold dark:text-white outline-none" />
        </div>

        <div className="relative w-full xl:w-48">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <select 
            value={storeFilter} 
            onChange={e => setStoreFilter(e.target.value as any)} 
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-[11px] font-black uppercase text-slate-700 dark:text-slate-300 outline-none appearance-none cursor-pointer"
          >
            <option value="All">All Zones</option>
            <option value="ST Factory">ST Factory</option>
            <option value="ABC Factory">ABC Factory</option>
          </select>
        </div>
        
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 w-full xl:w-auto">
          <button onClick={() => setViewType('summary')} className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-6 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${viewType === 'summary' ? 'bg-white dark:bg-slate-900 text-[#2845D6] shadow-sm' : 'text-slate-400'}`}><Layers size={14} /><span>Summary</span></button>
          <button onClick={() => setViewType('detailed')} className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-6 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${viewType === 'detailed' ? 'bg-white dark:bg-slate-900 text-[#2845D6] shadow-sm' : 'text-slate-400'}`}><List size={14} /><span>Logs</span></button>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 w-full xl:w-auto hover:border-[#0AC4E0]">
          <Calendar size={18} className="text-[#0AC4E0]" />
          <div className="flex items-center space-x-2">
            <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="bg-transparent text-[10px] font-black text-slate-700 dark:text-slate-300 outline-none w-24" />
            <ArrowRight size={12} className="text-slate-300" />
            <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="bg-transparent text-[10px] font-black text-slate-700 dark:text-slate-300 outline-none w-24" />
          </div>
        </div>

        <button 
          onClick={generatePDFReport} 
          disabled={isGeneratingPdf}
          className="bg-slate-900 text-white font-black px-8 py-4 rounded-2xl flex items-center space-x-2 shadow-lg active:scale-95 disabled:opacity-50"
        >
          {isGeneratingPdf ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
          <span className="text-[10px] uppercase tracking-widest">PDF Export</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
        {viewType === 'summary' ? (
          <>
            <div className="grid grid-cols-12 bg-[#2845D6] text-white font-black text-[12px] uppercase tracking-widest">
              <div className="col-span-2 px-10 py-7 italic">Warehouse Zone</div>
              <div className="col-span-3 px-4 py-7 italic border-l border-white/5">Packaging Material</div>
              <div className="col-span-1 px-4 py-7 text-center border-l border-white/5">Opening</div>
              <div className="col-span-2 px-4 py-7 text-center border-l border-white/5">Inward</div>
              <div className="col-span-2 px-4 py-7 text-center border-l border-white/5">Outward</div>
              <div className="col-span-2 px-4 py-7 text-right border-l border-white/5">Net Balance</div>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800 max-h-[600px] overflow-y-auto">
              {ledgerData.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 items-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="col-span-2 px-10 py-7">
                    <div className="flex items-center space-x-2">
                       <MapPin size={14} className="text-slate-300" />
                       <span className="text-[13px] font-black text-slate-500 uppercase tracking-widest">{item.store}</span>
                    </div>
                  </div>
                  <div className="col-span-3 px-4 py-7 flex items-center space-x-4">
                    <span className="font-black text-slate-800 dark:text-slate-100 uppercase text-[14px] italic truncate">{item.name}</span>
                  </div>
                  <div className="col-span-1 px-4 py-7 text-center text-[14px] font-bold text-slate-500 tabular-nums">{item.opening.toLocaleString()}</div>
                  <div className="col-span-2 px-4 py-7 text-center text-[14px] font-black text-green-600 tabular-nums">+{item.inward.toLocaleString()}</div>
                  <div className="col-span-2 px-4 py-7 text-center text-[14px] font-black text-rose-500 tabular-nums">-{item.outward.toLocaleString()}</div>
                  <div className="col-span-2 px-4 py-7 text-right bg-[#2845D6]/5">
                    <span className="text-3xl font-black text-[#2845D6] tabular-nums tracking-tighter">{item.balance.toLocaleString()}</span>
                  </div>
                </div>
              ))}
              {ledgerData.length === 0 && (
                <div className="p-24 text-center text-slate-300 italic uppercase text-sm font-black tracking-widest">No stock data found for selected criteria</div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-12 bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest">
              <div className="col-span-2 px-10 py-7 italic">Date / Zone</div>
              <div className="col-span-2 px-4 py-7 text-left italic border-l border-white/5">Reference</div>
              <div className="col-span-3 px-4 py-7 text-left italic border-l border-white/5">Item Designation</div>
              <div className="col-span-1 px-4 py-7 text-center italic border-l border-white/5">Flux</div>
              <div className="col-span-2 px-4 py-7 text-center italic border-l border-white/5">Balance</div>
              <div className="col-span-2 px-4 py-7 text-center italic border-l border-white/5">Audit Verify</div>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800 max-h-[600px] overflow-y-auto">
              {detailedLogs.map(log => (
                <div key={log.id} className="grid grid-cols-12 items-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="col-span-2 px-10 py-7">
                    <div className="flex flex-col">
                      <span className="text-[12px] font-black text-[#2845D6] tabular-nums">{log.date}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{log.store}</span>
                    </div>
                  </div>
                  <div className="col-span-2 px-4 py-7">
                    <span className="text-[12px] font-black text-slate-500 uppercase truncate block italic">{log.source}</span>
                  </div>
                  <div className="col-span-3 px-4 py-7 flex items-center space-x-3">
                    <span className="font-black text-slate-800 dark:text-slate-100 uppercase text-[13px] truncate">{log.productName}</span>
                  </div>
                  <div className="col-span-1 px-4 py-7 text-center">
                    <span className={`text-md font-black tabular-nums ${log.type === 'INWARD' ? 'text-green-600' : 'text-rose-500'}`}>{log.type === 'INWARD' ? '+' : '-'}{log.qty.toLocaleString()}</span>
                  </div>
                  <div className="col-span-2 px-4 py-7 text-center"><span className="text-md font-black text-slate-900 dark:text-white tabular-nums tracking-tight">{log.postBalance.toLocaleString()}</span></div>
                  <div className="col-span-2 px-4 py-7">
                    <div className="flex items-center justify-center gap-2">
                       {log.proofUrl ? (
                         <button onClick={() => setViewingProofUrl(log.proofUrl)} className="w-9 h-9 bg-emerald-500 text-white rounded-lg flex items-center justify-center shadow-lg hover:bg-emerald-600 transition-all active:scale-95"><Eye size={16} /></button>
                       ) : (
                         <div className="w-9 h-9 bg-slate-100 dark:bg-slate-800 text-slate-300 rounded-lg flex items-center justify-center"><X size={16} /></div>
                       )}
                       <button onClick={() => setEditingTransaction(log)} className="w-9 h-9 bg-white dark:bg-slate-800 text-blue-600 rounded-lg flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700 hover:bg-blue-50 transition-all"><Edit3 size={16} /></button>
                       <button onClick={() => handleDelete(log.id)} className="w-9 h-9 bg-white dark:bg-slate-800 text-rose-500 rounded-lg flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700 hover:bg-rose-50 transition-all"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
              {detailedLogs.length === 0 && (
                <div className="p-24 text-center text-slate-300 italic uppercase text-sm font-black tracking-widest">No detailed logs found for selected criteria</div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Editing Modal */}
      {editingTransaction && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 overflow-hidden">
             <div className="bg-[#2845D6] text-white p-10 flex justify-between items-center">
                <div>
                  <h4 className="text-2xl font-black uppercase italic tracking-tighter">Edit Material Log</h4>
                  <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-1">Authorized Resource Modification</p>
                </div>
                <button onClick={() => setEditingTransaction(null)} className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-white/20"><X size={24} /></button>
             </div>
             <form onSubmit={handleUpdate} className="p-10 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Entry Date</label>
                    <input type="date" value={editingTransaction.date} onChange={e => setEditingTransaction({...editingTransaction, date: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Source / Usage For</label>
                    <input type="text" value={editingTransaction.source} onChange={e => setEditingTransaction({...editingTransaction, source: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white uppercase" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Unit Qty</label>
                      <input type="number" value={editingTransaction.qty} onChange={e => setEditingTransaction({...editingTransaction, qty: Number(e.target.value)})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Zone</label>
                      <select value={editingTransaction.store} onChange={e => setEditingTransaction({...editingTransaction, store: e.target.value as any})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white">
                        <option value="ST Factory">ST Factory</option>
                        <option value="ABC Factory">ABC Factory</option>
                      </select>
                    </div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-[#2845D6] text-white py-6 rounded-3xl font-black text-[12px] uppercase tracking-[0.2em] shadow-2xl hover:opacity-90 transition-all flex items-center justify-center space-x-3">
                   <Save size={20} />
                   <span>Commit Changes</span>
                </button>
             </form>
          </div>
        </div>
      )}

      {/* Proof Viewer */}
      {viewingProofUrl && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[110] flex items-center justify-center p-4 md:p-10">
          <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 flex flex-col">
            <div className="absolute top-8 right-8 z-10">
               <button onClick={() => setViewingProofUrl(null)} className="w-14 h-14 rounded-2xl bg-black/50 text-white backdrop-blur-xl border border-white/20 flex items-center justify-center hover:bg-rose-500 transition-all"><X size={28} /></button>
            </div>
            <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-5">
               <ShieldCheck size={28} className="text-[#2845D6]" />
               <div>
                  <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase">Invoice Audit View</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Validated Material Procurement Record</p>
               </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 overflow-auto flex items-center justify-center p-8">
               <img src={viewingProofUrl} className="max-w-full max-h-[70vh] object-contain shadow-2xl rounded-2xl" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackingReport;
