
import React, { useState, useMemo } from 'react';
import { 
  ShoppingCart, 
  Calendar, 
  User, 
  Scale, 
  Save, 
  Loader2, 
  CheckCircle2, 
  Truck,
  ArrowRight,
  Package,
  Layers,
  ChevronDown,
  Zap,
  Info
} from 'lucide-react';
import { Product, Party, SeafoodPurchase } from '../types';

interface Props {
  products: Product[];
  parties: Party[];
  onSave: (purchase: SeafoodPurchase) => Promise<void>;
}

const SeafoodPurchaseForm: React.FC<Props> = ({ products, parties, onSave }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    supplierName: '',
    productId: '',
    variantId: '',
    weightKg: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === formData.productId),
    [products, formData.productId]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId || !formData.variantId || !formData.supplierName || !formData.weightKg) {
      alert("Please select Product, Size and Supplier.");
      return;
    }

    setIsSubmitting(true);
    try {
      const purchase: SeafoodPurchase = {
        id: crypto.randomUUID(),
        date: formData.date,
        supplierName: formData.supplierName,
        productId: formData.productId,
        variantId: formData.variantId,
        weightKg: parseFloat(formData.weightKg)
      };
      await onSave(purchase);
      setIsSuccess(true);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        supplierName: '',
        productId: '',
        variantId: '',
        weightKg: ''
      });
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 duration-700">
        <div className="p-10 bg-[#4F46E5] text-white relative overflow-hidden flex justify-between items-center">
          <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none"><ShoppingCart size={200} /></div>
          <div className="relative z-10">
            <h3 className="text-3xl font-black uppercase italic tracking-tighter leading-none mb-3">Seafood Purchase Protocol</h3>
            <p className="text-blue-100/60 font-black uppercase text-[10px] tracking-[0.4em] italic">Direct Raw Procurement • Dynamic Size Mapping</p>
          </div>
          <div className="relative z-10 w-20 h-20 bg-white/10 rounded-[2rem] border border-white/20 backdrop-blur-md flex items-center justify-center">
            <ShoppingCart size={40} />
          </div>
        </div>

        {isSuccess ? (
          <div className="p-24 flex flex-col items-center justify-center space-y-8 animate-in zoom-in-95">
            <div className="w-24 h-24 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center shadow-xl shadow-green-500/5 animate-pulse">
              <CheckCircle2 size={48} />
            </div>
            <div className="text-center">
              <h4 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Purchase Certified</h4>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-2">Entry Logged & Sent to Processing Tunnel</p>
            </div>
            <button onClick={() => setIsSuccess(false)} className="px-12 py-5 bg-slate-900 text-white font-black rounded-3xl shadow-2xl uppercase text-[11px] tracking-widest active:scale-95 transition-all">New Purchase Entry</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-12 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                  <Calendar size={14} className="text-[#4F46E5]" /> Booking Date
                </label>
                <input 
                  type="date" 
                  value={formData.date} 
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-50 dark:border-slate-700 rounded-2xl px-6 py-4 font-black outline-none dark:text-white focus:border-[#4F46E5]/20 focus:bg-white transition-all text-[15px]" 
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                  <User size={14} className="text-[#4F46E5]" /> Supplier / Boat Name
                </label>
                <div className="relative">
                  <select 
                    required
                    value={formData.supplierName} 
                    onChange={e => setFormData({...formData, supplierName: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-50 dark:border-slate-700 rounded-2xl pl-6 pr-12 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white focus:border-[#4F46E5]/20 focus:bg-white transition-all text-[15px] uppercase"
                  >
                    <option value="">Choose Supplier...</option>
                    {parties.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                  <Package size={14} className="text-[#4F46E5]" /> Seafood Variety
                </label>
                <div className="relative">
                  <select 
                    required
                    value={formData.productId} 
                    onChange={e => setFormData({...formData, productId: e.target.value, variantId: ''})}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-50 dark:border-slate-700 rounded-2xl pl-6 pr-12 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white focus:border-[#4F46E5]/20 focus:bg-white transition-all text-[15px] uppercase"
                  >
                    <option value="">Select Item from Catalog...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                  <Layers size={14} className="text-[#4F46E5]" /> Variety Size Profile
                </label>
                <div className="relative">
                  <select 
                    required
                    disabled={!formData.productId}
                    value={formData.variantId} 
                    onChange={e => setFormData({...formData, variantId: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-50 dark:border-slate-700 rounded-2xl pl-6 pr-12 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white focus:border-[#4F46E5]/20 focus:bg-white transition-all text-[15px] uppercase disabled:opacity-30"
                  >
                    <option value="">Choose Size...</option>
                    {selectedProduct?.variants.map(v => <option key={v.id} value={v.id}>{v.size}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                </div>
              </div>

              <div className="space-y-3 md:col-span-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                  <Scale size={14} className="text-[#4F46E5]" /> Total Weight To Purchase (KG)
                </label>
                <div className="relative">
                  <input 
                    required
                    type="number" 
                    step="0.01"
                    placeholder="Enter Total Weight at Once (e.g. 500.50)"
                    value={formData.weightKg} 
                    onChange={e => setFormData({...formData, weightKg: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-50 dark:border-slate-700 rounded-2xl px-6 py-5 font-black text-3xl outline-none dark:text-white focus:border-[#4F46E5]/20 focus:bg-white transition-all tracking-tighter placeholder:text-slate-200" 
                  />
                  <span className="absolute right-8 top-1/2 -translate-y-1/2 text-xs font-black text-slate-300 uppercase tracking-widest">Kilo Grams</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50/50 dark:bg-white/5 border-2 border-dashed border-blue-100 dark:border-white/5 rounded-[2.5rem] p-8 flex items-center gap-6">
               <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-[#4F46E5] shadow-lg shadow-blue-500/5">
                  <Zap size={28} className="animate-pulse" />
               </div>
               <div>
                  <h4 className="text-[14px] font-black text-slate-900 dark:text-white uppercase italic">Integrated Workflow</h4>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
                    This purchase will be mirrored into the Tunnel Processing Registry automatically.
                  </p>
               </div>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-slate-900 text-white font-black py-7 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] hover:bg-black transition-all flex items-center justify-center space-x-4 uppercase text-[12px] tracking-[0.4em] active:scale-[0.99]"
            >
              {isSubmitting ? <Loader2 size={22} className="animate-spin" /> : <Save size={22} />}
              <span>Execute Purchase Protocol</span>
            </button>
          </form>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl flex items-center justify-center gap-10">
         <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cloud Database Active</span>
         </div>
         <div className="w-px h-6 bg-slate-100 dark:bg-slate-800"></div>
         <div className="flex items-center gap-3">
            <Info size={14} className="text-blue-500" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">All weight entries are final for inventory.</span>
         </div>
      </div>
    </div>
  );
};

export default SeafoodPurchaseForm;
