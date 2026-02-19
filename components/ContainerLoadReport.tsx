
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Truck, 
  Clock, 
  Calendar as CalendarIcon, 
  Camera, 
  Trash2, 
  FileDown, 
  X, 
  Package, 
  Loader2, 
  Archive,
  ShieldCheck,
  Layers,
  MapPin,
  ClipboardList,
  RefreshCw,
  PlusCircle,
  Play
} from 'lucide-react';
import { Product, Party } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.imageupload.app/6f31767f65ae4fe5c7b7.png";
const LOCAL_STORAGE_DRAFT_KEY = 'st_container_loading_draft';

interface LayerItem {
  id: string;
  productId: string;
  variantId: string;
  qty: number;
}

interface LoadingLayer {
  id: string;
  layerNumber: number;
  items: LayerItem[];
  photoWide: string | null;
  photoClose: string | null;
}

interface HeaderInfo {
  consignee: string;
  containerNo: string;
  vehicleNo: string;
  date: string;
  time: string;
}

const ContainerLoadReport: React.FC<{ products: Product[]; parties: Party[] }> = ({ products, parties }) => {
  const [sessionStarted, setSessionStarted] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1); 
  const [isExporting, setIsExporting] = useState<null | 'gate' | 'full'>(null);
  
  const [header, setHeader] = useState<HeaderInfo>({
    consignee: '',
    containerNo: '',
    vehicleNo: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  });

  const [layers, setLayers] = useState<LoadingLayer[]>([]);
  const [activeLayerForm, setActiveLayerForm] = useState<null | LoadingLayer>(null);
  const [newItemInLayer, setNewItemInLayer] = useState({ productId: '', variantId: '', qty: '' });

  const fileWideRef = useRef<HTMLInputElement>(null);
  const fileCloseRef = useRef<HTMLInputElement>(null);

  // Persistence: Load Draft
  useEffect(() => {
    const draft = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        setHeader(parsed.header || header);
        setLayers(parsed.layers || []);
        setSessionStarted(true);
      } catch (e) { console.error("Failed to load draft"); }
    }
  }, []);

  // Persistence: Auto-Save
  useEffect(() => {
    if (sessionStarted) {
      localStorage.setItem(LOCAL_STORAGE_DRAFT_KEY, JSON.stringify({ header, layers }));
    }
  }, [header, layers, sessionStarted]);

  const grandTotalCartons = useMemo(() => {
    return layers.reduce((acc, layer) => 
      acc + layer.items.reduce((lAcc, item) => lAcc + item.qty, 0), 0
    );
  }, [layers]);

  const consolidatedSummary = useMemo(() => {
    const map: Record<string, { name: string; size: string; total: number }> = {};
    layers.forEach(layer => {
      layer.items.forEach(item => {
        const key = `${item.productId}-${item.variantId}`;
        if (!map[key]) {
          const p = products.find(prod => prod.id === item.productId);
          const v = p?.variants.find(vari => vari.id === item.variantId);
          map[key] = { name: p?.name || '?', size: v?.size || '?', total: 0 };
        }
        map[key].total += item.qty;
      });
    });
    return Object.values(map);
  }, [layers, products]);

  const startNewSession = () => {
    if (layers.length > 0) {
      if (!confirm("Start new loading? This will clear current progress.")) return;
    }
    setHeader({
      consignee: '',
      containerNo: '',
      vehicleNo: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    });
    setLayers([]);
    setActiveLayerForm(null);
    setSessionStarted(true);
    localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
  };

  const startNewLayer = () => {
    setActiveLayerForm({
      id: crypto.randomUUID(),
      layerNumber: layers.length + 1,
      items: [],
      photoWide: null,
      photoClose: null
    });
  };

  const addItemToActiveLayer = () => {
    if (!newItemInLayer.productId || !newItemInLayer.variantId || !newItemInLayer.qty) return;
    if (activeLayerForm) {
      const item: LayerItem = {
        id: crypto.randomUUID(),
        productId: newItemInLayer.productId,
        variantId: newItemInLayer.variantId,
        qty: parseInt(newItemInLayer.qty)
      };
      setActiveLayerForm({ ...activeLayerForm, items: [...activeLayerForm.items, item] });
      setNewItemInLayer({ productId: '', variantId: '', qty: '' });
    }
  };

  const handleCapture = (side: 'wide' | 'close', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeLayerForm) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setActiveLayerForm({
          ...activeLayerForm,
          [side === 'wide' ? 'photoWide' : 'photoClose']: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const saveLayer = () => {
    if (activeLayerForm && activeLayerForm.items.length > 0 && activeLayerForm.photoWide && activeLayerForm.photoClose) {
      setLayers([...layers, activeLayerForm]);
      setActiveLayerForm(null);
    } else {
      alert("Layer Incomplete: Items and both photos required.");
    }
  };

  const generateGatePass = () => {
    setIsExporting('gate');
    const doc = new jsPDF('p', 'mm', [100, 150]);
    doc.setFontSize(14); doc.setTextColor(0); doc.setFont("helvetica", "bold");
    doc.text("ST GATE PASS", 50, 15, { align: 'center' });
    doc.setDrawColor(200); doc.line(10, 20, 90, 20);
    doc.setFontSize(8); doc.setTextColor(100);
    doc.text(`DATE: ${header.date} ${header.time}`, 10, 28);
    doc.setFontSize(10); doc.setTextColor(0);
    doc.text(`CONTAINER: ${header.containerNo.toUpperCase()}`, 10, 40);
    doc.text(`VEHICLE: ${header.vehicleNo.toUpperCase()}`, 10, 48);
    doc.text(`CONSIGNEE: ${header.consignee.toUpperCase()}`, 10, 56);
    doc.setDrawColor(240); doc.setFillColor(245, 245, 245);
    doc.rect(10, 65, 80, 25, 'F');
    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    doc.text("TOTAL LOADED", 50, 75, { align: 'center' });
    doc.setFontSize(16); doc.setTextColor(225, 29, 72);
    doc.text(`${grandTotalCartons} CARTONS`, 50, 85, { align: 'center' });
    doc.save(`ST_GATEPASS_${header.containerNo}.pdf`);
    setIsExporting(null);
  };

  const generateFullReport = async () => {
    setIsExporting('full');
    const doc = new jsPDF('p', 'mm', 'a4');
    const addHeader = () => {
      try { 
        doc.saveGraphicsState();
        doc.circle(19.5, 17.5, 7.5, 'S');
        doc.clip();
        doc.addImage(LOGO_URL, 'PNG', 12, 10, 15, 15); doc.restoreGraphicsState();
        doc.setDrawColor(225, 29, 72); doc.setLineWidth(0.2); doc.circle(12 + 7.5, 10 + 7.5, 7.5, 'D');
      } catch (e) {}
      doc.setFontSize(20); doc.setTextColor(225, 29, 72); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 32, 18);
      doc.setFontSize(10); doc.setTextColor(100, 116, 139);
      doc.text("DETAILED CONTAINER LOADING & VISUAL PROOF REPORT", 32, 23);
      doc.line(12, 28, 198, 28);
    };
    addHeader();
    doc.setFontSize(12); doc.setTextColor(15, 23, 42); doc.text("1. SHIPMENT OVERVIEW", 12, 38);
    autoTable(doc, {
      startY: 42,
      body: [['Consignee', header.consignee.toUpperCase()], ['Container #', header.containerNo.toUpperCase()], ['Vehicle #', header.vehicleNo.toUpperCase()], ['Start Time', `${header.date} @ ${header.time}`], ['Total Qty', `${grandTotalCartons} CTN`]],
      theme: 'grid', styles: { fontSize: 10 }
    });
    doc.text("2. CONSOLIDATED MANIFEST", 12, (doc as any).lastAutoTable.finalY + 12);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 16,
      head: [['Variety', 'Size', 'Count']],
      body: consolidatedSummary.map(s => [s.name.toUpperCase(), s.size, s.total]),
      theme: 'striped', headStyles: { fillColor: [225, 29, 72] }
    });
    doc.addPage(); addHeader(); doc.setFontSize(12); doc.text("3. LOADING PHOTOGRAPHS", 12, 38);
    let currentY = 45;
    layers.forEach((layer) => {
      if (currentY > 230) { doc.addPage(); addHeader(); currentY = 45; }
      doc.setFontSize(10); doc.text(`LAYER ${layer.layerNumber}`, 12, currentY);
      if (layer.photoWide) doc.addImage(layer.photoWide, 'JPEG', 12, currentY + 6, 85, 48);
      if (layer.photoClose) doc.addImage(layer.photoClose, 'JPEG', 102, currentY + 6, 85, 48);
      currentY += 65;
    });
    doc.save(`ST_LoadingReport_${header.containerNo}.pdf`);
    setIsExporting(null);
  };

  return (
    <div className="max-w-7xl mx-auto py-2 px-4 space-y-8 pb-24">
      {/* GLOBAL HEADER */}
      <div className="flex justify-between items-start mb-6">
         <div>
            <h2 className="text-5xl font-black text-[#4F46E5] uppercase italic tracking-tighter leading-none mb-3">Live Container Loading</h2>
            <div className="flex items-center space-x-2">
               <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
               <p className="text-slate-400 font-bold uppercase text-[12px] tracking-widest italic">Please Enter Following Information</p>
            </div>
         </div>
         <div className="flex items-center space-x-4">
            <button onClick={startNewSession} className="px-8 py-4 bg-[#4F46E5] text-white font-black uppercase text-[11px] tracking-[0.2em] rounded-2xl shadow-xl hover:bg-blue-700 transition-all hover:scale-105 active:scale-95">
              New Loading
            </button>
            <button className="px-8 py-4 bg-white text-slate-400 font-black uppercase text-[11px] tracking-[0.2em] rounded-2xl shadow-md border border-slate-100 hover:text-slate-600 transition-all">
              Archive
            </button>
         </div>
      </div>

      {!sessionStarted ? (
        <div className="bg-white rounded-[4rem] p-24 shadow-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in-95 duration-700">
           <div className="w-32 h-32 bg-blue-50 rounded-[3rem] flex items-center justify-center text-[#4F46E5]">
              <Layers size={64} strokeWidth={1.5} className="animate-float" />
           </div>
           <div className="space-y-3">
              <h3 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">Terminal Standby</h3>
              <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Awaiting shipment initiation protocol</p>
           </div>
           <button 
             onClick={startNewSession}
             className="px-12 py-6 bg-[#4F46E5] text-white rounded-[2rem] font-black uppercase text-sm tracking-[0.3em] shadow-2xl hover:scale-105 transition-all flex items-center gap-4"
           >
             <Play size={20} fill="white" />
             Initiate Loading Process
           </button>
        </div>
      ) : (
        <div className="space-y-10 animate-in slide-in-from-bottom-6 duration-700">
          
          {/* CARRIER DESIGNATION */}
          <div className="bg-white rounded-[3.5rem] p-10 shadow-[0_20px_80px_rgba(0,0,0,0.04)] border border-slate-50">
             <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-[#4F46E5]"><Truck size={24} /></div>
                <h3 className="text-3xl font-black uppercase italic tracking-tighter text-[#4F46E5]">Carrier Designation</h3>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                <div className="space-y-3">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Consignee</label>
                   <select 
                      value={header.consignee}
                      onChange={e => setHeader({...header, consignee: e.target.value})}
                      className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 font-black text-[13px] outline-none appearance-none cursor-pointer focus:border-[#4F46E5]/20 focus:bg-white transition-all uppercase"
                   >
                      <option value="">Choose Party...</option>
                      {parties.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                   </select>
                </div>
                <div className="space-y-3">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Container #</label>
                   <input type="text" value={header.containerNo} onChange={e => setHeader({...header, containerNo: e.target.value})} placeholder="Container ID" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 font-black text-[14px] outline-none focus:border-[#4F46E5]/20 focus:bg-white transition-all" />
                </div>
                <div className="space-y-3">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Vehicle #</label>
                   <input type="text" value={header.vehicleNo} onChange={e => setHeader({...header, vehicleNo: e.target.value})} placeholder="Vehicle ID" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 font-black text-[14px] outline-none focus:border-[#4F46E5]/20 focus:bg-white transition-all" />
                </div>
                <div className="space-y-3">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Load Date</label>
                   <div className="relative">
                      <input type="date" value={header.date} onChange={e => setHeader({...header, date: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 font-black text-[14px] outline-none focus:border-[#4F46E5]/20 focus:bg-white transition-all" />
                      <CalendarIcon size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                   </div>
                </div>
                <div className="space-y-3">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Start Time</label>
                   <div className="relative">
                      <input type="time" value={header.time} onChange={e => setHeader({...header, time: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 font-black text-[14px] outline-none focus:border-[#4F46E5]/20 focus:bg-white transition-all" />
                      <Clock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                   </div>
                </div>
             </div>
          </div>

          {/* LAYER ALLOCATION */}
          <div className="bg-[#0c1221] rounded-[4rem] border-2 border-[#1e293b] shadow-2xl overflow-hidden">
             <div className="px-12 py-10 flex justify-between items-center border-b border-[#1e293b]">
                <div className="flex items-center gap-6">
                   <div className="w-16 h-16 bg-[#1e293b] rounded-2xl flex items-center justify-center font-black text-white italic text-2xl shadow-lg">#{layers.length + 1}</div>
                   <div>
                      <h3 className="text-3xl font-black uppercase italic tracking-tighter text-white leading-none">Layer Integrated Allocation</h3>
                      <p className="text-cyan-400 font-bold uppercase text-[10px] tracking-[0.5em] mt-2 italic">Load Progress Terminal</p>
                   </div>
                </div>
                <div className="flex items-center space-x-12">
                   <div className="text-right">
                      <p className="text-[11px] font-black text-slate-500 uppercase mb-1">Layer Payload</p>
                      <p className="text-3xl font-black text-white tabular-nums">{activeLayerForm ? activeLayerForm.items.reduce((a, b) => a + b.qty, 0) : 0} <span className="text-xs opacity-40">CTN</span></p>
                   </div>
                   <button onClick={() => setActiveLayerForm(null)} className="w-14 h-14 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm"><Trash2 size={24} /></button>
                </div>
             </div>

             <div className="p-12 bg-white">
                {!activeLayerForm ? (
                   <div className="flex flex-col items-center justify-center py-24 space-y-8">
                      <div className="w-24 h-24 bg-slate-50 rounded-[3rem] flex items-center justify-center text-slate-200"><Layers size={48} /></div>
                      <button 
                         onClick={startNewLayer}
                         className="px-16 py-7 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase text-[13px] tracking-[0.4em] shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4"
                      >
                         <PlusCircle size={22} />
                         Start Layer #{layers.length + 1} entry
                      </button>
                   </div>
                ) : (
                   <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex flex-col lg:flex-row gap-16">
                         <div className="flex-1 space-y-10">
                            <div className="bg-slate-50 rounded-[3rem] p-10 border border-slate-100 flex flex-wrap gap-6 items-end shadow-inner">
                               <div className="flex-1 min-w-[250px] space-y-3">
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Variety Mapping</label>
                                  <select 
                                     value={newItemInLayer.productId}
                                     onChange={e => setNewItemInLayer({...newItemInLayer, productId: e.target.value, variantId: ''})}
                                     className="w-full bg-white border-2 border-transparent rounded-2xl px-6 py-5 font-black text-[14px] uppercase outline-none focus:border-[#4F46E5]/20 shadow-sm"
                                  >
                                     <option value="">Variety...</option>
                                     {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                  </select>
                               </div>
                               <div className="w-56 space-y-3">
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Size Specification</label>
                                  <select 
                                     value={newItemInLayer.variantId}
                                     disabled={!newItemInLayer.productId}
                                     onChange={e => setNewItemInLayer({...newItemInLayer, variantId: e.target.value})}
                                     className="w-full bg-white border-2 border-transparent rounded-2xl px-6 py-5 font-black text-[14px] uppercase outline-none focus:border-[#4F46E5]/20 disabled:opacity-30 shadow-sm"
                                  >
                                     <option value="">Size...</option>
                                     {products.find(p => p.id === newItemInLayer.productId)?.variants.map(v => <option key={v.id} value={v.id}>{v.size}</option>)}
                                  </select>
                               </div>
                               <div className="w-36 space-y-3">
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Qty (CTN)</label>
                                  <input 
                                     type="number" 
                                     value={newItemInLayer.qty} 
                                     onChange={e => setNewItemInLayer({...newItemInLayer, qty: e.target.value})}
                                     placeholder="0" 
                                     className="w-full bg-white border-2 border-transparent rounded-2xl px-6 py-5 font-black text-[16px] outline-none focus:border-[#4F46E5]/20 shadow-sm" 
                                  />
                               </div>
                            </div>
                            <button 
                               onClick={addItemToActiveLayer}
                               className="w-full py-5 border-4 border-dashed border-[#4F46E5]/20 rounded-3xl text-[#4F46E5] font-black uppercase text-[12px] tracking-[0.3em] hover:bg-blue-50/50 hover:border-[#4F46E5]/40 transition-all flex items-center justify-center gap-3"
                            >
                               <PlusCircle size={20} />
                               Append Item to Row
                            </button>

                            <div className="space-y-4">
                               {activeLayerForm.items.map(i => {
                                  const p = products.find(prod => prod.id === i.productId);
                                  const v = p?.variants.find(vari => vari.id === i.variantId);
                                  return (
                                    <div key={i.id} className="flex justify-between items-center bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm animate-in slide-in-from-right-4">
                                       <div className="flex items-center space-x-5">
                                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400"><Package size={24} /></div>
                                          <div>
                                             <span className="text-[15px] font-black uppercase italic text-slate-900">{p?.name}</span>
                                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Size Profile: {v?.size}</p>
                                          </div>
                                       </div>
                                       <div className="text-right">
                                          <span className="text-2xl font-black text-[#4F46E5] tabular-nums">{i.qty}</span>
                                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 italic">Units</span>
                                       </div>
                                    </div>
                                  );
                               })}
                            </div>
                         </div>

                         {/* SIDEBAR PHOTO PROOF */}
                         <div className="w-full lg:w-[480px] flex flex-col gap-8">
                            <div className="grid grid-cols-2 gap-8 h-56">
                               <div 
                                  onClick={() => fileWideRef.current?.click()}
                                  className={`rounded-[3rem] border-4 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group ${activeLayerForm.photoWide ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-100 bg-slate-50 hover:border-[#4F46E5]'}`}
                               >
                                  {activeLayerForm.photoWide ? (
                                    <img src={activeLayerForm.photoWide} className="w-full h-full object-cover animate-in fade-in duration-700" />
                                  ) : (
                                    <>
                                      <Camera className="text-slate-300 group-hover:text-[#4F46E5] transition-colors" size={40} />
                                      <span className="text-[10px] font-black text-slate-400 uppercase mt-3 tracking-[0.2em]">Wide Proof</span>
                                    </>
                                  )}
                                  <input type="file" ref={fileWideRef} hidden accept="image/*" capture="environment" onChange={e => handleCapture('wide', e)} />
                               </div>
                               <div 
                                  onClick={() => fileCloseRef.current?.click()}
                                  className={`rounded-[3rem] border-4 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group ${activeLayerForm.photoClose ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-100 bg-slate-50 hover:border-[#4F46E5]'}`}
                               >
                                  {activeLayerForm.photoClose ? (
                                    <img src={activeLayerForm.photoClose} className="w-full h-full object-cover animate-in fade-in duration-700" />
                                  ) : (
                                    <>
                                      <Camera className="text-slate-300 group-hover:text-[#4F46E5] transition-colors" size={40} />
                                      <span className="text-[10px] font-black text-slate-400 uppercase mt-3 tracking-[0.2em]">Close Proof</span>
                                    </>
                                  )}
                                  <input type="file" ref={fileCloseRef} hidden accept="image/*" capture="environment" onChange={e => handleCapture('close', e)} />
                               </div>
                            </div>
                            <button 
                               onClick={saveLayer}
                               className="w-full bg-[#4F46E5] text-white py-8 rounded-[2.5rem] font-black uppercase text-[13px] tracking-[0.5em] shadow-[0_20px_50px_rgba(79,70,229,0.3)] hover:bg-blue-700 transition-all flex items-center justify-center gap-5 active:scale-[0.98]"
                            >
                               <ShieldCheck size={28} />
                               Certify & Append Layer
                            </button>
                         </div>
                      </div>
                   </div>
                )}
             </div>
          </div>

          {/* LOADING SUMMARY */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
             <div className="xl:col-span-4 space-y-8">
                <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-50 space-y-10 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><Archive size={200} className="text-[#4F46E5]" /></div>
                   <h4 className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-4 text-[#4F46E5] relative z-10">
                      <Archive className="text-[#4F46E5]" size={28} />
                      Loading Summary
                   </h4>
                   <div className="space-y-5 relative z-10">
                      {consolidatedSummary.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-50/80 p-6 rounded-[2.5rem] border border-slate-100 shadow-sm transition-all hover:bg-white hover:shadow-md">
                           <div>
                              <p className="text-[14px] font-black text-slate-900 uppercase italic tracking-tight">{item.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Profile: {item.size}</p>
                           </div>
                           <span className="text-3xl font-black text-[#4F46E5] tabular-nums">{item.total}</span>
                        </div>
                      ))}
                      {consolidatedSummary.length === 0 && (
                        <div className="py-20 text-center opacity-30 italic font-black text-xs uppercase tracking-[0.4em]">Terminal Manifest Empty</div>
                      )}
                   </div>
                   
                   {layers.length > 0 && (
                      <div className="pt-10 border-t-2 border-dashed border-slate-100 flex flex-col gap-6 relative z-10">
                         <div className="flex justify-between items-end mb-2 px-2">
                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Grand Global Payload</span>
                            <span className="text-4xl font-black text-[#4F46E5] italic tracking-tighter">{grandTotalCartons} <span className="text-sm">CTN</span></span>
                         </div>
                         <button 
                            onClick={() => setStep(3)} 
                            className="w-full bg-emerald-600 text-white py-7 rounded-[2.5rem] font-black uppercase text-[12px] tracking-[0.4em] shadow-2xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-5"
                         >
                            <ClipboardList size={22} />
                            Seal Manifest & Finalize
                         </button>
                      </div>
                   )}
                </div>
             </div>

             {/* VERIFICATION HISTORY */}
             <div className="xl:col-span-8 space-y-8">
                <div className="flex items-center justify-between px-6">
                   <h4 className="text-2xl font-black uppercase italic tracking-tighter">Verified Audit History</h4>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-4 py-1.5 rounded-full">{layers.length} Layers Validated</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   {layers.slice().reverse().map((layer) => (
                     <div key={layer.id} className="bg-white rounded-[3.5rem] p-8 border-2 border-slate-50 shadow-xl group hover:border-[#4F46E5]/40 transition-all relative overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="absolute top-0 right-0 w-3 h-full bg-[#4F46E5]/5 transition-all group-hover:bg-[#4F46E5]/10"></div>
                        <div className="flex justify-between items-start mb-8">
                           <div className="flex items-center gap-5">
                              <div className="w-14 h-14 bg-[#4F46E5] rounded-[1.8rem] flex items-center justify-center text-white font-black italic text-2xl shadow-xl">#{layer.layerNumber}</div>
                              <div>
                                 <p className="text-[13px] font-black uppercase italic text-slate-800">Verified Payload</p>
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{layer.items.reduce((a,b)=>a+b.qty,0)} Total Units</p>
                              </div>
                           </div>
                           <button onClick={() => setLayers(layers.filter(l => l.id !== layer.id))} className="w-11 h-11 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-sm hover:bg-rose-500 hover:text-white"><Trash2 size={20} /></button>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-8">
                           <div className="aspect-[4/3] rounded-3xl bg-slate-100 overflow-hidden shadow-inner"><img src={layer.photoWide!} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" /></div>
                           <div className="aspect-[4/3] rounded-3xl bg-slate-100 overflow-hidden shadow-inner"><img src={layer.photoClose!} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" /></div>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                           {layer.items.map((i, idx) => (
                              <span key={idx} className="bg-slate-50 px-4 py-2 rounded-xl text-[9px] font-black uppercase text-slate-500 border border-slate-100 shadow-sm">{products.find(p=>p.id===i.productId)?.name} • {i.qty} CTN</span>
                           ))}
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      )}

      {/* FINAL SEAL OVERLAY */}
      {step === 3 && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-3xl z-[100] flex items-center justify-center p-6">
           <div className="bg-white rounded-[5rem] w-full max-w-6xl shadow-[0_60px_150px_rgba(0,0,0,0.6)] overflow-hidden border border-slate-100 animate-in zoom-in-95 flex flex-col max-h-[90vh]">
              <div className="bg-emerald-600 p-16 text-white flex justify-between items-center relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none"><ShieldCheck size={400} /></div>
                 <div className="relative z-10">
                    <div className="inline-flex items-center space-x-4 px-6 py-2.5 bg-white/20 rounded-full mb-8 backdrop-blur-md border border-white/20">
                       <ShieldCheck size={20} />
                       <span className="text-[11px] font-black uppercase tracking-[0.4em]">Security Audit Confirmed</span>
                    </div>
                    <h3 className="text-6xl font-black uppercase italic tracking-tighter leading-none mb-4">Final Loading Seal</h3>
                    <p className="text-emerald-100/60 font-black uppercase tracking-[0.5em] text-[12px] italic">Auth. Consignee: {header.consignee}</p>
                 </div>
                 <button onClick={() => setStep(1)} className="w-20 h-20 bg-white/10 rounded-[2.5rem] flex items-center justify-center hover:bg-rose-500 transition-all border border-white/20 backdrop-blur-xl group"><X size={40} className="group-hover:rotate-90 transition-transform duration-500" /></button>
              </div>

              <div className="flex-1 p-16 grid grid-cols-1 md:grid-cols-2 gap-20 overflow-y-auto custom-scrollbar">
                 <div className="space-y-12">
                    <h4 className="text-2xl font-black uppercase italic tracking-tighter border-b-4 border-slate-50 pb-6">Logistics Identity</h4>
                    <div className="space-y-6">
                       <div className="flex justify-between items-end border-b border-slate-50 py-4"><span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Global Consignee</span><span className="text-[18px] font-black uppercase italic text-slate-900">{header.consignee}</span></div>
                       <div className="flex justify-between items-end border-b border-slate-50 py-4"><span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Container Pass</span><span className="text-[18px] font-black uppercase italic text-slate-900">{header.containerNo}</span></div>
                       <div className="flex justify-between items-end border-b border-slate-50 py-4"><span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Carrier Registry</span><span className="text-[18px] font-black uppercase italic text-slate-900">{header.vehicleNo}</span></div>
                       <div className="flex justify-between items-end border-b border-slate-50 py-4"><span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Departure Log</span><span className="text-[18px] font-black uppercase italic text-slate-900">{header.date} @ {header.time}</span></div>
                    </div>
                 </div>
                 <div className="space-y-12">
                    <h4 className="text-2xl font-black uppercase italic tracking-tighter border-b-4 border-slate-50 pb-6">Consolidated Payload</h4>
                    <div className="bg-slate-50/80 rounded-[3.5rem] p-10 space-y-5 shadow-inner border border-slate-100">
                       {consolidatedSummary.map((s, i) => (
                         <div key={i} className="flex justify-between items-center border-b border-slate-200/50 last:border-0 pb-4 last:pb-0">
                            <span className="text-[13px] font-black uppercase italic text-slate-600">{s.name} • <span className="text-emerald-600">{s.size}</span></span>
                            <span className="text-2xl font-black text-[#4F46E5] tabular-nums">{s.total} <span className="text-[10px] opacity-40 uppercase tracking-widest">CTN</span></span>
                         </div>
                       ))}
                       <div className="pt-8 mt-8 border-t-4 border-dashed border-slate-200 flex justify-between items-center">
                          <span className="text-[14px] font-black uppercase tracking-[0.3em] text-slate-400">Master Net Count</span>
                          <span className="text-6xl font-black text-slate-900 italic tabular-nums tracking-tighter">{grandTotalCartons} <span className="text-[14px] opacity-40">CTN</span></span>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="p-12 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row gap-6">
                 <button 
                    onClick={generateGatePass}
                    disabled={!!isExporting}
                    className="flex-1 py-7 bg-white text-emerald-700 rounded-[2.5rem] font-black uppercase text-[12px] tracking-[0.4em] shadow-xl border-2 border-emerald-100 hover:bg-emerald-50 transition-all flex items-center justify-center gap-4 active:scale-95"
                 >
                    {isExporting === 'gate' ? <Loader2 className="animate-spin" /> : <ClipboardList size={22} />}
                    Issue Gate Pass PDF
                 </button>
                 <button 
                    onClick={generateFullReport}
                    disabled={!!isExporting}
                    className="flex-1 py-7 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase text-[12px] tracking-[0.4em] shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-4 active:scale-95"
                 >
                    {isExporting === 'full' ? <Loader2 className="animate-spin" /> : <FileDown size={22} />}
                    Execute Audit Ledger
                 </button>
                 <button 
                    onClick={() => { if(confirm("Terminate session and wipe workspace?")) { localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY); window.location.reload(); } }}
                    className="w-24 bg-rose-500 text-white rounded-[2.5rem] flex items-center justify-center hover:bg-rose-600 transition-all shadow-xl active:scale-90"
                 >
                    <RefreshCw size={32} />
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ContainerLoadReport;
