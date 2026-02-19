import React, { useState } from 'react';
import { 
  BoxSelect, 
  Ruler, 
  Ship, 
  CheckCircle2, 
  AlertTriangle,
  Calculator,
  Box,
  Zap,
  Container,
  MousePointer2,
  Trophy,
  Cpu,
  ArrowRightLeft,
  Warehouse,
  BarChart3,
  Sparkles,
  TrendingUp,
  Maximize2,
  Percent,
  Atom
} from 'lucide-react';

type Unit = 'CM' | 'IN' | 'FT';
type ContainerType = '20FT_STD' | '40FT_STD' | '40FT_HC';

interface ContainerSpecs {
  l: number; // CM
  w: number; // CM
  h: number; // CM
  vol: number; // CBM
  label: string;
  feetL: string;
  feetW: string;
  feetH: string;
}

const CONTAINER_PROFILES: Record<ContainerType, ContainerSpecs> = {
  '20FT_STD': { l: 590, w: 235, h: 239, vol: 33.2, label: '20ft Standard', feetL: '19.4', feetW: '7.7', feetH: '7.8' },
  '40FT_STD': { l: 1203, w: 235, h: 239, vol: 67.7, label: '40ft Standard', feetL: '39.5', feetW: '7.7', feetH: '7.8' },
  '40FT_HC': { l: 1203, w: 235, h: 269, vol: 76.4, label: '40ft High Cube', feetL: '39.5', feetW: '7.7', feetH: '8.8' }
};

const VisualSimulator: React.FC<{ rows: number; cols: number; container: ContainerSpecs }> = ({ rows, cols, container }) => {
  const maxDisplayWidth = 24; 
  const maxDisplayHeight = 16;
  
  const displayCols = Math.min(cols, maxDisplayWidth);
  const displayRows = Math.min(rows, maxDisplayHeight);

  return (
    <div className="relative group">
      <div className="absolute -inset-4 bg-blue-500/5 blur-2xl rounded-[3rem] opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div className="relative bg-[#020617] rounded-[2.5rem] p-12 border-8 border-slate-800 shadow-2xl overflow-hidden aspect-[4/3] flex items-center justify-center">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ 
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
        }}></div>

        <div 
          className="grid gap-1 relative z-10" 
          style={{ 
            gridTemplateColumns: `repeat(${displayCols}, minmax(0, 1fr))`,
            width: '100%',
            height: '100%'
          }}
        >
          {[...Array(displayRows * displayCols)].map((_, i) => (
            <div 
              key={i} 
              className="bg-blue-600/30 border border-blue-400/50 rounded-sm shadow-[inset_0_0_10px_rgba(37,99,235,0.2)] animate-in zoom-in duration-500" 
              style={{ animationDelay: `${(i % displayCols) * 50}ms` }}
            ></div>
          ))}
        </div>

        <div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 border-white/20 rounded-tl-xl"></div>
        <div className="absolute top-6 right-6 w-8 h-8 border-t-4 border-r-4 border-white/20 rounded-tr-xl"></div>
        <div className="absolute bottom-6 left-6 w-8 h-8 border-b-4 border-l-4 border-white/20 rounded-bl-xl"></div>
        <div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 border-white/20 rounded-br-xl"></div>

        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
           <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.4em]">Internal Cross-Section Simulation</span>
        </div>

        <div className="absolute -left-2 top-1/2 -translate-y-1/2 -rotate-90 flex flex-col items-center">
           <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{rows} Layers High</span>
           <div className="w-20 h-0.5 bg-blue-500/20 mt-2"></div>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
           <div className="w-32 h-0.5 bg-blue-500/20 mb-2"></div>
           <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{cols} Units Wide</span>
        </div>
      </div>
    </div>
  );
};

const ContainerOptimizer: React.FC = () => {
  const [unit, setUnit] = useState<Unit>('IN');
  const [containerType, setContainerType] = useState<ContainerType>('20FT_STD');
  const [carton, setCarton] = useState({ l: '', w: '', h: '' });
  const [results, setResults] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const toCM = (val: string, currentUnit: Unit) => {
    const num = parseFloat(val) || 0;
    if (currentUnit === 'CM') return num;
    if (currentUnit === 'IN') return num * 2.54;
    if (currentUnit === 'FT') return num * 30.48;
    return num;
  };

  const calculateIdea = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const cl = toCM(carton.l, unit);
      const cw = toCM(carton.w, unit);
      const ch = toCM(carton.h, unit);
      const container = CONTAINER_PROFILES[containerType];

      if (cl <= 0 || cw <= 0 || ch <= 0) {
        alert("Dimension Error: Input valid carton size.");
        setIsCalculating(false);
        return;
      }

      // 1. Physical Grid Calculation (Standard orientation)
      const layers = Math.floor(container.h / ch);
      if (layers <= 0) {
        setResults({ error: 'Carton height exceeds internal container height.' });
        setIsCalculating(false);
        return;
      }

      // Pattern A: standard
      const rowsA = Math.floor(container.l / cl);
      const colsA = Math.floor(container.w / cw);
      const totalA = rowsA * colsA * layers;

      // Pattern B: Rotated
      const rowsB = Math.floor(container.l / cw);
      const colsB = Math.floor(container.w / cl);
      const totalB = rowsB * colsB * layers;

      const winner = totalA >= totalB ? 'A' : 'B';
      const bestPractical = Math.max(totalA, totalB);

      // 2. Theoretical 100% Volume Max (Assuming liquid/perfect fill)
      const cartonVolCC = cl * cw * ch;
      const containerVolCC = container.l * container.w * container.h;
      const theoreticalMax = Math.floor(containerVolCC / cartonVolCC);
      
      const volUsedPractical = (cl * cw * ch * bestPractical) / 1000000;
      const efficiency = (volUsedPractical / container.vol) * 100;

      setResults({
        practical: { 
          total: bestPractical, 
          rows: winner === 'A' ? rowsA : rowsB, 
          cols: winner === 'A' ? colsA : colsB, 
          layers,
          eff: efficiency, 
          vol: volUsedPractical 
        },
        theoretical: {
          total: theoreticalMax,
          eff: 100
        },
        gap: theoreticalMax - bestPractical,
        cl_disp: carton.l,
        cw_disp: carton.w,
        ch_disp: carton.h,
        unit_disp: unit
      });
      setIsCalculating(false);
    }, 1200);
  };

  const currentContainer = CONTAINER_PROFILES[containerType];

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 animate-in fade-in duration-1000">
      
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg"><Ship size={28} /></div>
              <div>
                <h3 className="text-4xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white leading-none">Strategic Load Analysis</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-2">Vessel Capacity Management System</p>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {Object.entries(CONTAINER_PROFILES).map(([key, specs]) => (
             <button 
               key={key}
               onClick={() => { setContainerType(key as ContainerType); setResults(null); }}
               className={`relative p-8 rounded-[3.5rem] border-4 transition-all duration-500 text-left overflow-hidden group ${containerType === key ? 'bg-[#0f172a] border-blue-500 shadow-2xl scale-[1.02]' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-blue-200 shadow-sm'}`}
             >
                <div className={`absolute top-0 right-0 p-8 opacity-[0.05] group-hover:scale-110 transition-transform ${containerType === key ? 'text-blue-400' : 'text-slate-400'}`}>
                   <Container size={120} />
                </div>
                <div className="relative z-10">
                  <p className={`text-[10px] font-black uppercase tracking-[0.3em] mb-3 ${containerType === key ? 'text-blue-400' : 'text-slate-400'}`}>Blueprint Profile</p>
                  <h4 className={`text-2xl font-black uppercase italic tracking-tighter mb-8 ${containerType === key ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{specs.label}</h4>
                  
                  <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                     <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-500 uppercase mb-1">Length</span>
                        <span className={`text-sm font-black ${containerType === key ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>{specs.feetL}ft</span>
                     </div>
                     <div className="flex flex-col border-x border-white/10 px-4">
                        <span className="text-[8px] font-black text-slate-500 uppercase mb-1">Width</span>
                        <span className={`text-sm font-black ${containerType === key ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>{specs.feetW}ft</span>
                     </div>
                     <div className="flex flex-col pl-2 text-right">
                        <span className="text-[8px] font-black text-slate-500 uppercase mb-1">Volume</span>
                        <span className={`text-sm font-black ${containerType === key ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>{specs.vol}m³</span>
                     </div>
                  </div>
                </div>
                {containerType === key && <div className="absolute top-6 right-6 text-blue-400 animate-in zoom-in"><CheckCircle2 size={28} /></div>}
             </button>
           ))}
        </div>
      </div>

      <div className="bg-[#0f172a] rounded-[4.5rem] p-12 lg:p-20 shadow-3xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000"><Box size={350} className="text-white" /></div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
           
           <div className="lg:col-span-7 space-y-10">
              <div>
                 <div className="inline-flex items-center gap-3 px-4 py-2 bg-blue-500/10 rounded-full border border-blue-500/20 mb-6">
                    <Sparkles size={14} className="text-blue-400" />
                    <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">AI Logistics Predictor</span>
                 </div>
                 <h3 className="text-5xl lg:text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-6">Define Master <br/><span className="text-blue-500">Carton Profile</span></h3>
                 <p className="text-slate-400 text-base font-medium max-w-lg leading-relaxed">Calculate the maximum possible load to achieve 100% theoretical utilization of the vessel.</p>
              </div>

              <div className="flex gap-3 p-1.5 bg-black/40 w-fit rounded-2xl border border-white/10">
                {(['IN', 'CM', 'FT'] as Unit[]).map(u => (
                  <button key={u} onClick={() => { setUnit(u); setResults(null); }} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${unit === u ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}>
                    {u === 'IN' ? 'Inches' : u === 'CM' ? 'Centimeters' : 'Feet'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-6">
                {[{ label: 'LENGTH', field: 'l' }, { label: 'WIDTH', field: 'w' }, { label: 'HEIGHT', field: 'h' }].map(inp => (
                  <div key={inp.field} className="space-y-3">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">Carton {inp.label}</label>
                     <div className="relative">
                        <Ruler className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
                        <input 
                          type="number" 
                          value={(carton as any)[inp.field]} 
                          onChange={e => { setCarton({...carton, [inp.field]: e.target.value}); setResults(null); }} 
                          placeholder="0.00" 
                          className="w-full bg-white/5 border-2 border-white/10 rounded-[2rem] pl-16 pr-6 py-6 font-black text-2xl text-white outline-none focus:border-blue-500 transition-all placeholder:text-white/5 shadow-inner" 
                        />
                     </div>
                  </div>
                ))}
              </div>
           </div>

           <div className="lg:col-span-5">
              <button 
                onClick={calculateIdea}
                disabled={isCalculating || !carton.l || !carton.w || !carton.h}
                className="w-full aspect-square bg-blue-600 text-white rounded-[4rem] font-black uppercase text-[15px] tracking-[0.5em] shadow-[0_40px_80px_rgba(37,99,235,0.3)] hover:bg-blue-700 transition-all transform active:scale-[0.98] disabled:opacity-30 flex flex-col items-center justify-center gap-8 group/btn"
              >
                 <div className="w-24 h-24 bg-white/10 rounded-[2.5rem] flex items-center justify-center group-hover/btn:scale-110 transition-transform">
                    {isCalculating ? <Cpu size={48} className="animate-spin" /> : <Zap size={48} className="animate-pulse" />}
                 </div>
                 <span>{isCalculating ? 'Processing Strategy...' : 'Get Capacity Idea'}</span>
              </button>
           </div>
        </div>
      </div>

      {results && !results.error && (
        <div className="space-y-12 animate-in slide-in-from-bottom-12 duration-1000">
           
           <div className="bg-[#0f172a] rounded-[4rem] p-12 text-white shadow-3xl border-b-[12px] border-blue-600 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex items-center gap-8">
                 <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-inner">
                    <Trophy size={48} />
                 </div>
                 <div>
                    <h4 className="text-3xl font-black uppercase italic tracking-tighter mb-2">Theoretical 100% Target</h4>
                    <p className="text-slate-400 text-lg font-medium max-w-xl leading-snug">
                      The absolute maximum volume capacity for this carton size is <span className="text-white font-black underline">{results.theoretical.total.toLocaleString()} units</span>.
                    </p>
                 </div>
              </div>
              <div className="text-center md:text-right">
                 <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-2">Ideal Max Units</p>
                 <div className="flex flex-col items-center md:items-end">
                    <span className="text-8xl font-black tracking-tighter italic leading-none">{results.theoretical.total.toLocaleString()}</span>
                    <span className="text-sm font-black uppercase tracking-[0.3em] text-blue-400 mt-2">100% Potential</span>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              <div className="xl:col-span-4 space-y-6">
                 <div className="bg-emerald-600 rounded-[3rem] p-10 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10"><CheckCircle2 size={120} /></div>
                    <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60">Practical Capacity</p>
                    <h5 className="text-5xl font-black italic tracking-tighter">{results.practical.total.toLocaleString()}</h5>
                    <p className="text-xs font-bold uppercase mt-4 opacity-80">Grid-based safe load</p>
                 </div>

                 <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border-2 border-slate-50 dark:border-slate-800 shadow-xl space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-50 dark:border-white/5 pb-4">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Space Efficiency</span>
                       <span className="text-2xl font-black text-blue-600">{results.practical.eff.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unused Capacity</span>
                       <span className="text-2xl font-black text-rose-500">{(100 - results.practical.eff).toFixed(1)}%</span>
                    </div>
                 </div>

                 <div className="bg-rose-50 dark:bg-rose-950/20 rounded-[3rem] p-10 border-2 border-rose-100 dark:border-rose-900/30 flex items-center justify-between">
                    <div>
                       <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mb-1">Utilization Gap</p>
                       <h6 className="text-3xl font-black text-rose-600 italic">-{results.gap.toLocaleString()} Units</h6>
                    </div>
                    <AlertTriangle size={32} className="text-rose-400" />
                 </div>
              </div>

              <div className="xl:col-span-8 space-y-8">
                 <VisualSimulator 
                    rows={results.practical.layers} 
                    cols={results.practical.cols} 
                    container={currentContainer} 
                 />

                 <div className="bg-white dark:bg-slate-900 rounded-[4rem] p-10 border-2 border-slate-50 dark:border-slate-800 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="flex items-center gap-6">
                       <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
                          <Atom size={28} />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Stack Arrangement</p>
                          <span className="text-4xl font-black text-slate-900 dark:text-white italic tracking-tighter">
                            {results.practical.cols}W x {results.practical.rows}L x {results.practical.layers}H
                          </span>
                       </div>
                    </div>
                    <div className="h-16 w-px bg-slate-100 dark:bg-white/5 hidden md:block"></div>
                    <div className="flex items-center gap-6">
                       <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                          <Warehouse size={28} />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Net Volume Used</p>
                          <span className="text-4xl font-black text-emerald-600 italic tracking-tighter">
                            {results.practical.vol.toFixed(2)} <span className="text-lg opacity-40">m³</span>
                          </span>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {!results && !isCalculating && (
        <div className="flex flex-col items-center justify-center py-32 text-center group">
           <div className="relative">
              <div className="absolute inset-0 bg-blue-500/10 blur-3xl rounded-full scale-150 animate-pulse"></div>
              <Maximize2 size={140} className="text-slate-200 dark:text-slate-800 relative z-10" strokeWidth={1} />
              <MousePointer2 size={56} className="absolute -bottom-6 -right-6 text-blue-500 animate-bounce relative z-20" />
           </div>
           <h4 className="text-3xl font-black uppercase tracking-[0.5em] mt-12 italic text-slate-300 dark:text-slate-700">Awaiting Payload Logic</h4>
           <p className="text-sm font-bold uppercase tracking-widest mt-4 text-slate-400">Select a vessel and define carton specs to calculate 100% capacity idea</p>
        </div>
      )}
    </div>
  );
};

export default ContainerOptimizer;