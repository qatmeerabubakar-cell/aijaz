
import React, { useState, useRef } from 'react';
import { PackingProduct, PackingTransaction, TransactionType, Party } from '../types';
import { Save, Calendar, User, Package, Hash, Truck, ClipboardList, Loader2, Camera, X, MapPin, Users, Edit3, ChevronDown } from 'lucide-react';

interface Props {
  type: TransactionType;
  products: PackingProduct[];
  parties: Party[];
  onSave: (transaction: PackingTransaction) => void;
}

const PackingTransactionForm: React.FC<Props> = ({ type, products, parties, onSave }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [source, setSource] = useState('');
  const [productId, setProductId] = useState('');
  const [qty, setQty] = useState('');
  const [store, setStore] = useState<'ST Factory' | 'ABC Factory'>('ST Factory');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProofImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !qty || !source) {
      alert("Please ensure all fields are filled.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSave({ 
        id: crypto.randomUUID(), 
        date, 
        productId, 
        type, 
        qty: parseInt(qty), 
        source,
        store,
        proofUrl: proofImage || undefined
      });
      setSaved(true);
      setSource(''); setProductId(''); setQty(''); setProofImage(null);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className={`p-10 text-white ${type === 'INWARD' ? 'bg-[#2845D6]' : 'bg-slate-800'} flex justify-between items-center transition-colors duration-500 shadow-lg`}>
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tight italic">
              {type === 'INWARD' ? 'Packaging Purchase Entry' : 'Packaging Usage Entry'}
            </h3>
            <p className="text-white/60 text-xs font-medium mt-1 uppercase tracking-widest">
              {type === 'INWARD' ? 'Procurement & Stock Receipt' : 'Production Consumption Log'}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div 
               onClick={() => fileInputRef.current?.click()}
               className="p-4 bg-white/10 rounded-2xl backdrop-blur-xl border border-white/20 shadow-inner cursor-pointer hover:bg-white/20 transition-all flex flex-col items-center justify-center min-w-[100px]"
            >
              {proofImage ? (
                <div className="relative">
                  <img src={proofImage} className="w-10 h-10 rounded-lg object-cover" alt="Proof" />
                  <button onClick={(e) => { e.stopPropagation(); setProofImage(null); }} className="absolute -top-2 -right-2 bg-rose-500 rounded-full p-1"><X size={10} /></button>
                </div>
              ) : (
                <>
                  <Camera size={20} className="mb-1" />
                  <span className="text-[8px] font-black uppercase tracking-tight">Invoice Scan</span>
                </>
              )}
            </div>
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageChange} />
            
            <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center border border-white/20 backdrop-blur-sm">
              {type === 'INWARD' ? <Truck size={32} /> : <ClipboardList size={32} />}
            </div>
          </div>
        </div>

        {saved ? (
          <div className="p-20 text-center animate-in zoom-in-95">
             <div className="w-20 h-20 bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6"><Save size={32} /></div>
             <h4 className="text-2xl font-black text-slate-900 dark:text-white italic">Asset Log Entry Success!</h4>
             <button onClick={() => setSaved(false)} className="mt-8 px-10 py-4 bg-[#2845D6] text-white font-black rounded-2xl shadow-lg">New Entry</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-10 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Row 1: Date & Store */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest px-1">Entry Timestamp</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2845D6]" size={18} />
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-bold outline-none dark:text-white" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest px-1">Warehouse Zone</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2845D6]" size={18} />
                  <select 
                    required 
                    value={store} 
                    onChange={e => setStore(e.target.value as any)} 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white uppercase text-xs"
                  >
                    <option value="ST Factory">ST Factory</option>
                    <option value="ABC Factory">ABC Factory</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Vendor / Usage For (NOW BEFORE ITEM SELECTION) */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest px-1">
                  {type === 'INWARD' ? 'Vendor / Supplier Name' : 'Usage For / Production Purpose'}
                </label>
                <div className="relative">
                  {type === 'INWARD' ? (
                    <>
                      <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2845D6]" size={18} />
                      <select 
                        required 
                        value={source} 
                        onChange={e => setSource(e.target.value)} 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white uppercase text-xs"
                      >
                        <option value="">Select Registered Party...</option>
                        {parties.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                        {parties.length === 0 && <option disabled>No parties in registry</option>}
                      </select>
                    </>
                  ) : (
                    <>
                      <Edit3 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        required 
                        value={source} 
                        onChange={e => setSource(e.target.value)} 
                        placeholder="Type purpose of usage (e.g. Export Batch 101)..." 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-bold outline-none dark:text-white" 
                      />
                    </>
                  )}
                </div>
              </div>

              {/* Row 3: Packaging Material Name (Renamed and moved after Vendor) */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest px-1">Packaging Material Name</label>
                <div className="relative">
                  <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2845D6]" size={18} />
                  <select required value={productId} onChange={e => setProductId(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white uppercase text-xs">
                    <option value="">Choose Asset...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>

              {/* Row 4: Unit Quantity (Full Width for prominence) */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest px-1">Unit Quantity</label>
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2845D6]" size={18} />
                  <input required type="number" value={qty} onChange={e => setQty(e.target.value)} placeholder="0" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-black outline-none dark:text-white text-2xl" />
                </div>
              </div>
            </div>
            
            <button 
              type="submit" 
              disabled={isSubmitting}
              className={`w-full ${type === 'INWARD' ? 'bg-[#2845D6]' : 'bg-slate-800'} text-white font-black py-6 rounded-3xl shadow-xl hover:opacity-90 transition-all flex items-center justify-center space-x-3 transform active:scale-[0.98]`}
            >
              {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : <Save size={24} />}
              <span className="uppercase text-[12px] tracking-[0.3em]">Authorize {type} Log</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PackingTransactionForm;
