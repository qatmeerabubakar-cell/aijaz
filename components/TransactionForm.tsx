
import React, { useState, useRef, useMemo } from 'react';
import { Transaction, Product, TransactionType, Party } from '../types';
import { Save, Calendar, User, Package, Scale, Box, AlertCircle, CheckCircle2, Calculator, Loader2, Camera, X, MapPin, Database, Users } from 'lucide-react';

interface TransactionFormProps {
  type: TransactionType;
  products: Product[];
  transactions: Transaction[];
  parties: Party[];
  onSaveBulk: (transactions: Transaction[]) => Promise<any>;
}

interface VariantInput {
  cartonWeight: string; 
  cartons: string;      
}

const TransactionForm: React.FC<TransactionFormProps> = ({ type, products, transactions, parties, onSaveBulk }) => {
  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState<{
    date: string,
    partyName: string,
    productId: string,
    store: 'Store 1' | 'Store 2' | 'ABC Store'
  }>({
    date: getTodayStr(),
    partyName: '',
    productId: '',
    store: 'Store 1'
  });

  const [variantInputs, setVariantInputs] = useState<Record<string, VariantInput>>({});
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedProduct = products.find(p => p.id === formData.productId);

  const availableStock = useMemo(() => {
    if (!formData.productId || !formData.store) return {};
    
    const stock: Record<string, { weight: number, cartons: number }> = {};
    const relevantTrans = transactions.filter(t => 
      t.productId === formData.productId && 
      t.store === formData.store
    );

    relevantTrans.forEach(t => {
      if (!stock[t.variantId]) {
        stock[t.variantId] = { weight: 0, cartons: 0 };
      }
      const w = typeof t.weightKg === 'string' ? parseFloat(t.weightKg) : t.weightKg;
      const c = typeof t.cartons === 'string' ? parseInt(t.cartons) : t.cartons;
      
      if (t.type === 'INWARD') {
        stock[t.variantId].weight += w;
        stock[t.variantId].cartons += c;
      } else {
        stock[t.variantId].weight -= w;
        stock[t.variantId].cartons -= c;
      }
    });

    return stock;
  }, [formData.productId, formData.store, transactions]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProofImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleProductChange = (productId: string) => {
    setFormData(prev => ({ ...prev, productId }));
    const product = products.find(p => p.id === productId);
    if (product) {
      const initialInputs: Record<string, VariantInput> = {};
      product.variants.forEach(v => {
        initialInputs[v.id] = { cartonWeight: '', cartons: '' };
      });
      setVariantInputs(initialInputs);
    } else {
      setVariantInputs({});
    }
  };

  const handleInputChange = (variantId: string, field: keyof VariantInput, value: string) => {
    setVariantInputs(prev => {
      const current = prev[variantId] || { cartonWeight: '', cartons: '' };
      const next = { ...current, [field]: value };
      
      if (type === 'OUTWARD' && field === 'cartons' && value && !next.cartonWeight) {
        const stock = availableStock[variantId];
        if (stock && stock.cartons > 0 && stock.weight > 0) {
          const avg = stock.weight / stock.cartons;
          next.cartonWeight = avg.toFixed(2);
        }
      }
      
      return {
        ...prev,
        [variantId]: next
      };
    });
  };

  const calculateNetWeight = (variantId: string): string => {
    const input = variantInputs[variantId];
    if (!input) return "0.00";
    const cw = parseFloat(input.cartonWeight) || 0;
    const c = parseFloat(input.cartons) || 0;
    const finalCartons = (cw > 0 && c === 0) ? 1 : c;
    return (cw * finalCartons).toFixed(2);
  };

  const hasStockErrors = useMemo(() => {
    if (type === 'INWARD') return false;
    return Object.entries(variantInputs).some(([variantId, inputs]) => {
      const netWeight = parseFloat(calculateNetWeight(variantId));
      const avail = availableStock[variantId]?.weight || 0;
      return netWeight > avail;
    });
  }, [variantInputs, availableStock, type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.partyName.trim()) { alert("Please select a Party!"); return; }
    if (!formData.productId) { alert("Please select a Product!"); return; }

    const transactionsToSave: Transaction[] = [];
    const variantList = Object.entries(variantInputs) as [string, VariantInput][];
    const currentBatchId = crypto.randomUUID(); // Single batchId for this entire submission
    
    for (const [variantId, inputs] of variantList) {
      const cw = parseFloat(inputs.cartonWeight) || 0;
      const c = parseInt(inputs.cartons) || 0;
      const finalCartons = (cw > 0 && c === 0) ? 1 : c;
      const netWeight = cw * finalCartons;

      if (netWeight > 0) {
        if (type === 'OUTWARD') {
          const avail = availableStock[variantId]?.weight || 0;
          if (netWeight > avail) {
            const variantName = selectedProduct?.variants.find(v => v.id === variantId)?.size || variantId;
            alert(`Stock Not Available!\n${variantName} variety does not have enough stock.\nAvailable: ${avail.toFixed(1)} KG`);
            return;
          }
        }

        transactionsToSave.push({
          id: crypto.randomUUID(),
          batchId: currentBatchId, // Assigned batchId
          date: formData.date,
          partyName: formData.partyName,
          productId: formData.productId,
          variantId: variantId,
          weightKg: netWeight,
          cartons: finalCartons,
          type: type,
          store: formData.store,
          proofUrl: proofImage || undefined
        });
      }
    }

    if (transactionsToSave.length === 0) { alert("No transaction data entered!"); return; }

    setIsSubmitting(true);
    try {
      await onSaveBulk(transactionsToSave);
      setIsSuccess(true);
      setFormData({
        date: getTodayStr(),
        partyName: '',
        productId: '',
        store: formData.store
      });
      setVariantInputs({});
      setProofImage(null);
      setTimeout(() => setIsSuccess(false), 4000);
    } catch (err) {
      alert("Local save successful, but cloud sync failed.");
      setIsSuccess(true); 
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden transition-all duration-500">
        <div className={`px-12 py-10 text-white flex justify-between items-center relative overflow-hidden ${type === 'INWARD' ? 'bg-gradient-to-br from-blue-600 to-indigo-700' : 'bg-gradient-to-br from-slate-800 to-slate-900'}`}>
          <div className="relative z-10">
            <h3 className="text-3xl font-black uppercase italic tracking-tighter">{type === 'INWARD' ? 'Stock Receipt' : 'Shipment Delivery'}</h3>
            <p className="text-white/70 mt-2 font-bold uppercase text-[10px] tracking-widest">Enterprise Inventory Control System</p>
          </div>
          <div className="relative z-10 flex space-x-4">
             <div 
               onClick={() => fileInputRef.current?.click()}
               className="p-4 bg-white/10 rounded-2xl backdrop-blur-xl border border-white/20 shadow-inner cursor-pointer hover:bg-white/20 transition-all flex flex-col items-center justify-center min-w-[120px]"
             >
                {proofImage ? (
                  <div className="relative">
                    <img src={proofImage} className="w-12 h-12 rounded-lg object-cover" alt="Proof" />
                    <button onClick={(e) => { e.stopPropagation(); setProofImage(null); }} className="absolute -top-2 -right-2 bg-rose-500 rounded-full p-1"><X size={10} /></button>
                  </div>
                ) : (
                  <>
                    <Camera size={24} className="mb-1" />
                    <span className="text-[10px] font-black uppercase tracking-tight">Add Invoice</span>
                  </>
                )}
             </div>
             <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageChange} />
          </div>
        </div>

        {isSuccess ? (
          <div className="p-24 flex flex-col items-center justify-center space-y-6 animate-in zoom-in-95 duration-300">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center shadow-lg"><CheckCircle2 size={48} /></div>
            <h4 className="text-3xl font-black text-slate-800 dark:text-white uppercase italic">Record Finalized</h4>
            <button onClick={() => setIsSuccess(false)} className="mt-8 px-12 py-5 bg-[#0AC4E0] text-white font-black rounded-3xl shadow-xl uppercase text-[11px] tracking-widest">New Transaction</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-10 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-8 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0AC4E0]" size={16} />
                  <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-bold outline-none dark:text-white focus:ring-4 focus:ring-[#0AC4E0]/10" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                  {type === 'INWARD' ? 'Supplier Name' : 'Consignee Name'}
                </label>
                <div className="relative">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0AC4E0]" size={16} />
                  <select 
                    required
                    value={formData.partyName} 
                    onChange={e => setFormData({...formData, partyName: e.target.value})} 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white uppercase text-xs focus:ring-4 focus:ring-[#0AC4E0]/10"
                  >
                    <option value="">Select Registered Party...</option>
                    {parties.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                    {parties.length === 0 && <option disabled>No parties registered</option>}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Warehouse Zone</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0AC4E0]" size={16} />
                  <select 
                    value={formData.store} 
                    onChange={e => setFormData({...formData, store: e.target.value as any})} 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-5 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white uppercase text-xs focus:ring-4 focus:ring-[#0AC4E0]/10"
                  >
                    <option value="Store 1">Store 1</option>
                    <option value="Store 2">Store 2</option>
                    <option value="ABC Store">ABC Store</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Variety Selector</label>
                <select value={formData.productId} onChange={e => handleProductChange(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-4 font-black outline-none appearance-none cursor-pointer dark:text-white uppercase text-xs focus:ring-4 focus:ring-[#0AC4E0]/10">
                  <option value="">Select Seafood Item...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>

            <div className="min-h-[250px]">
              {selectedProduct ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4 bg-blue-50/50 dark:bg-[#0AC4E0]/5 p-4 rounded-2xl border border-blue-100 dark:border-[#0AC4E0]/20">
                    <div className="flex items-center space-x-3 text-blue-900 dark:text-[#0AC4E0]">
                      <Package size={20} className="animate-float" />
                      <span className="font-black text-xs uppercase italic tracking-tighter">Managing {selectedProduct.name} in {formData.store}</span>
                    </div>
                  </div>
                  {selectedProduct.variants.map((v) => {
                    const netWeight = parseFloat(calculateNetWeight(v.id));
                    const isFilled = netWeight > 0;
                    const stockAvail = availableStock[v.id] || { weight: 0, cartons: 0 };
                    const isOutOfStock = type === 'OUTWARD' && netWeight > stockAvail.weight;

                    return (
                      <div key={v.id} className={`grid grid-cols-12 gap-6 items-center p-6 rounded-[2rem] transition-all border ${isFilled ? (isOutOfStock ? 'bg-rose-50 border-rose-300 shadow-lg ring-4 ring-rose-500/10' : 'bg-white dark:bg-slate-800 border-[#0AC4E0]/30 shadow-xl') : 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-800'}`}>
                        <div className="col-span-3">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Variant Size</p>
                          <h5 className="text-xl font-black text-slate-900 dark:text-white italic">{v.size}</h5>
                          {type === 'OUTWARD' && (
                            <div className={`mt-2 inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${stockAvail.weight > 0 ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-slate-200 text-slate-500 border border-slate-300'}`}>
                              <Database size={12} />
                              <span>STOCK: {stockAvail.weight.toFixed(1)} KG / {stockAvail.cartons} CTN</span>
                            </div>
                          )}
                        </div>
                        <div className="col-span-3">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Cartons</p>
                          <div className="relative">
                            <Box className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                            <input type="number" value={variantInputs[v.id]?.cartons || ''} onChange={e => handleInputChange(v.id, 'cartons', e.target.value)} placeholder="0" className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-12 pr-4 py-3 text-sm font-bold dark:text-white outline-none focus:ring-2 focus:ring-[#0AC4E0]/20" />
                          </div>
                        </div>
                        <div className="col-span-3">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Ctn Weight (Kg)</p>
                          <div className="relative">
                            <Scale className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                            <input type="number" step="0.01" value={variantInputs[v.id]?.cartonWeight || ''} onChange={e => handleInputChange(v.id, 'cartonWeight', e.target.value)} placeholder="0.00" className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-12 pr-4 py-3 text-sm font-bold dark:text-white outline-none focus:ring-2 focus:ring-[#0AC4E0]/20" />
                          </div>
                        </div>
                        <div className="col-span-3 text-right">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Calculated Weight</p>
                          {isOutOfStock ? (
                            <div className="flex flex-col items-end animate-in slide-in-from-right-2">
                               <div className="flex items-center space-x-1 text-rose-500 font-black uppercase text-[10px] mb-1">
                                 <AlertCircle size={12} className="animate-pulse" />
                                 <span>Stock Not Available</span>
                               </div>
                               <span className="text-3xl font-black text-rose-600 tracking-tighter">{calculateNetWeight(v.id)} <span className="text-sm">KG</span></span>
                            </div>
                          ) : (
                            <div className={`flex flex-col items-end transition-opacity ${isFilled ? 'opacity-100' : 'opacity-20'}`}>
                               <div className="flex items-center space-x-1 text-[#0AC4E0] font-black uppercase text-[10px] mb-1">
                                 <Calculator size={12} />
                                 <span>Net Output</span>
                               </div>
                               <span className={`text-3xl font-black tracking-tighter ${type === 'INWARD' ? 'text-blue-600' : 'text-slate-900 dark:text-white'}`}>{calculateNetWeight(v.id)} <span className="text-sm">KG</span></span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 py-20 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem]">
                   <Package size={64} strokeWidth={1} className="opacity-20" />
                   <div className="text-center">
                     <p className="text-xs font-black uppercase tracking-widest">Awaiting variety selection</p>
                     <p className="text-[10px] font-bold opacity-60">Please choose a seafood category to begin recording</p>
                   </div>
                </div>
              )}
            </div>

            <div className="pt-6">
               <button 
                 type="submit" 
                 disabled={isSubmitting || !selectedProduct || hasStockErrors}
                 className={`w-full relative group overflow-hidden py-6 rounded-3xl font-black text-[12px] uppercase tracking-[0.2em] shadow-2xl transition-all flex items-center justify-center space-x-3
                   ${hasStockErrors 
                     ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                     : type === 'INWARD' 
                       ? 'bg-blue-600 text-white hover:bg-blue-700' 
                       : 'bg-slate-900 text-white hover:bg-black'
                   }
                 `}
               >
                 <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                 {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                 <span>{hasStockErrors ? 'Insufficient Inventory' : 'Add Record'}</span>
               </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default TransactionForm;
