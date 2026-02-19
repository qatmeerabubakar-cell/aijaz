import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Calendar, 
  Wind, 
  Trash2, 
  Edit3, 
  X, 
  Save, 
  ArrowRight,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  ShoppingCart
} from 'lucide-react';
import { Product, ProcessEntry } from '../types';

interface ProcessManagerProps {
  products: Product[];
  entries: ProcessEntry[];
  onUpdate: (entries: ProcessEntry[]) => void;
}

const ProcessManager: React.FC<ProcessManagerProps> = ({ products, entries, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ProcessEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState<Partial<ProcessEntry>>({
    date: new Date().toISOString().split('T')[0],
    productId: '',
    weightKg: 0,
    status: 'PROCESSING',
    remarks: ''
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId || !formData.weightKg) return;
    
    const newEntry: ProcessEntry = {
      id: crypto.randomUUID(),
      date: formData.date || new Date().toISOString().split('T')[0],
      productId: formData.productId,
      weightKg: Number(formData.weightKg),
      status: 'PROCESSING',
      remarks: formData.remarks
    };
    
    onUpdate([...entries, newEntry]);
    setIsAdding(false);
    setFormData({ date: new Date().toISOString().split('T')[0], productId: '', weightKg: 0, status: 'PROCESSING', remarks: '' });
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    
    const updatedEntries = entries.map(ent => ent.id === editingEntry.id ? editingEntry : ent);
    onUpdate(updatedEntries);
    setEditingEntry(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("Permanently remove this batch from tunnel process? This will NOT delete the purchase entry.")) {
      onUpdate(entries.filter(e => e.id !== id));
    }
  };

  const filteredEntries = entries.filter(ent => {
    const product = products.find(p => p.id === ent.productId);
    return product?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           (ent.remarks && ent.remarks.toLowerCase().includes(searchTerm.toLowerCase()));
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2">Tunnel Registry</h3>
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em]">Managing In-Process Freezing Pipeline</p>
        </div>
        <div className="flex space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter Pipeline..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm font-bold outline-none shadow-sm"
            />
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-[#0AC4E0] text-white font-black px-8 py-3 rounded-2xl flex items-center justify-center space-x-3 shadow-xl shadow-[#0AC4E0]/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={20} />
            <span className="text-[10px] uppercase tracking-widest">New Stream</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="grid grid-cols-12 bg-slate-900 dark:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest">
           <div className="col-span-2 px-10 py-6 text-left italic">Stream Date</div>
           <div className="col-span-3 px-4 py-6 text-left italic border-l border-white/5">Variety Identity</div>
           <div className="col-span-3 px-4 py-6 text-left italic border-l border-white/5">Production Notes / Remarks</div>
           <div className="col-span-2 px-4 py-6 text-center italic border-l border-white/5">Load Weight</div>
           <div className="col-span-2 px-10 py-6 text-right italic border-l border-white/5">Actions</div>
        </div>

        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          {filteredEntries.length > 0 ? filteredEntries.map((entry) => {
            const product = products.find(p => p.id === entry.productId);
            const isFromPurchase = entry.remarks?.includes('Automated:');
            return (
              <div key={entry.id} className="grid grid-cols-12 items-center hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all group">
                <div className="col-span-2 px-10 py-8">
                  <div className="flex items-center space-x-3">
                    <Clock size={14} className="text-slate-300" />
                    <span className="text-xs font-black text-slate-900 dark:text-slate-200">{entry.date}</span>
                  </div>
                </div>
                <div className="col-span-3 px-4 py-8">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                      {product?.imageUrl ? (
                        <img src={product.imageUrl} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={18} className="text-slate-300" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 dark:text-white text-xs uppercase italic tracking-tight">{product?.name || 'Unknown Variety'}</h4>
                      <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] font-black uppercase mt-1 ${entry.status === 'PROCESSING' ? 'bg-cyan-50 text-cyan-600' : 'bg-green-50 text-green-600'}`}>
                         {entry.status === 'PROCESSING' ? <Wind size={10} /> : <CheckCircle2 size={10} />}
                         {entry.status}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-span-3 px-4 py-8">
                   <div className="flex flex-col gap-1.5">
                      {isFromPurchase && (
                        <div className="inline-flex items-center gap-1 text-[8px] font-black uppercase text-indigo-500 bg-indigo-50 w-fit px-2 py-0.5 rounded-md border border-indigo-100">
                           <ShoppingCart size={10} /> Procured Entry
                        </div>
                      )}
                      <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 italic line-clamp-2 leading-relaxed">
                        {entry.remarks || <span className="opacity-30 italic">No notes added...</span>}
                      </p>
                   </div>
                </div>
                <div className="col-span-2 px-4 py-8 text-center">
                  <span className="text-2xl font-black text-[#0AC4E0] tracking-tighter italic">
                    {Number(entry.weightKg).toLocaleString()} <span className="text-[10px] opacity-40">KG</span>
                  </span>
                </div>
                <div className="col-span-2 px-10 py-8 flex justify-end space-x-3">
                   <button 
                     onClick={() => setEditingEntry(entry)}
                     className="w-11 h-11 bg-white dark:bg-slate-800 text-slate-400 hover:text-[#0AC4E0] border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center shadow-sm hover:shadow-xl transition-all"
                   >
                     <Edit3 size={18} />
                   </button>
                   <button 
                     onClick={() => handleDelete(entry.id)}
                     className="w-11 h-11 bg-white dark:bg-slate-800 text-slate-400 hover:text-rose-500 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center shadow-sm hover:shadow-xl transition-all"
                   >
                     <Trash2 size={18} />
                   </button>
                </div>
              </div>
            );
          }) : (
            <div className="p-32 flex flex-col items-center justify-center text-slate-300 space-y-6 opacity-20">
               <Wind size={80} strokeWidth={1} className="animate-spin-slow" />
               <h4 className="text-lg font-black uppercase tracking-[0.5em]">No Pipeline Activity</h4>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(isAdding || editingEntry) && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 animate-in zoom-in-95">
            <div className={`px-12 py-10 text-white flex justify-between items-center ${isAdding ? 'bg-[#0AC4E0]' : 'bg-slate-800'}`}>
              <div>
                <h4 className="text-2xl font-black uppercase italic tracking-tighter leading-none">{isAdding ? 'Initiate Stream' : 'Update Production details'}</h4>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mt-2">Tunnel Production Protocol</p>
              </div>
              <button onClick={() => { setIsAdding(false); setEditingEntry(null); }} className="p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all"><X size={24} /></button>
            </div>
            
            <form onSubmit={isAdding ? handleAdd : handleEdit} className="p-12 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Effective Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-[#0AC4E0]" size={18} />
                    <input 
                      type="date" 
                      value={isAdding ? formData.date : editingEntry?.date} 
                      onChange={e => isAdding ? setFormData({...formData, date: e.target.value}) : setEditingEntry({...editingEntry!, date: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-3xl pl-14 pr-6 py-4 font-black outline-none focus:border-[#0AC4E0] transition-all text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Variety Mapping</label>
                  <div className="relative">
                    <Package className="absolute left-5 top-1/2 -translate-y-1/2 text-[#0AC4E0]" size={18} />
                    <select 
                      required
                      value={isAdding ? formData.productId : editingEntry?.productId}
                      onChange={e => isAdding ? setFormData({...formData, productId: e.target.value}) : setEditingEntry({...editingEntry!, productId: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-3xl pl-14 pr-6 py-4 font-black outline-none appearance-none cursor-pointer focus:border-[#0AC4E0] transition-all text-xs uppercase"
                    >
                      <option value="">Map Variety Item...</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Bulk Load Weight (KG)</label>
                  <div className="relative">
                    <ArrowRight className="absolute left-5 top-1/2 -translate-y-1/2 text-[#0AC4E0]" size={18} />
                    <input 
                      required
                      type="number" 
                      step="0.01"
                      placeholder="0.00"
                      value={isAdding ? (formData.weightKg || '') : editingEntry?.weightKg}
                      onChange={e => isAdding ? setFormData({...formData, weightKg: Number(e.target.value)}) : setEditingEntry({...editingEntry!, weightKg: Number(e.target.value)})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-3xl pl-14 pr-6 py-4 font-black outline-none focus:border-[#0AC4E0] transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Production Remarks & Notes</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-5 top-6 text-[#0AC4E0]" size={18} />
                    <textarea 
                      placeholder="Add processing details, quality notes, or vessel remarks..."
                      value={isAdding ? formData.remarks : editingEntry?.remarks}
                      onChange={e => isAdding ? setFormData({...formData, remarks: e.target.value}) : setEditingEntry({...editingEntry!, remarks: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-3xl pl-14 pr-6 py-5 font-black outline-none focus:border-[#0AC4E0] transition-all text-sm min-h-[120px] resize-none"
                    />
                  </div>
                </div>

                {!isAdding && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Pipeline Status</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['PROCESSING', 'COMPLETED'].map(status => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setEditingEntry({...editingEntry!, status: status as any})}
                          className={`py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${
                            editingEntry?.status === status 
                            ? 'bg-slate-900 border-slate-900 text-white shadow-xl' 
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  className={`w-full py-6 rounded-3xl font-black text-[12px] uppercase tracking-[0.2em] shadow-2xl transition-all flex items-center justify-center space-x-3 text-white ${isAdding ? 'bg-[#0AC4E0] hover:bg-cyan-600' : 'bg-slate-900 hover:bg-black'}`}
                >
                  <Save size={20} />
                  <span>{isAdding ? 'Commence Loading' : 'Apply Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcessManager;