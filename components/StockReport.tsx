import React, { useState, useMemo, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Product, Transaction, Party } from '../types.ts';
import { 
  Calendar, 
  ArrowRight, 
  FileDown, 
  Loader2, 
  Package, 
  ShieldCheck, 
  Check, 
  ChevronDown, 
  Sigma, 
  Warehouse, 
  History, 
  UserCheck, 
  TableProperties,
  SearchX,
  BookOpen,
  Calculator,
  Clock,
  ListFilter,
  X,
  PenTool,
  RotateCcw,
  Download,
  Eye,
  Edit3,
  Trash2,
  Save,
  Scale,
  Box
} from 'lucide-react';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface SummaryRow {
  size: string;
  store: string;
  openingWeight: number;
  openingCartons: number;
  inwardWeight: number;
  inwardCartons: number;
  outwardWeight: number;
  outwardCartons: number;
  balanceWeight: number;
  balanceCartons: number;
  hasProof: boolean;
  isTotal?: boolean;
}

interface SizeBlock {
  size: string;
  rows: SummaryRow[];
}

interface VarietyReport {
  name: string;
  sizeBlocks: SizeBlock[];
  grandTotal: SummaryRow;
}

interface AuditRow {
  id: string;
  date: string;
  size: string;
  warehouse: string;
  opening: number;
  openingC: number;
  inward: number;
  inwardC: number;
  outward: number;
  outwardC: number;
  balance: number;
  balanceC: number;
  proofUrl?: string;
}

interface ManualDateRow {
  date: string;
  party: string;
  sizeCartons: Record<string, number>;
  rowTotal: number;
  runningGrandTotal: number;
}

interface ManualVarietyTable {
  varietyName: string;
  sizes: { id: string; name: string }[];
  rows: ManualDateRow[];
  columnTotals: Record<string, number>;
  columnWeightTotals: Record<string, number>;
  totalFlux: number;
  totalWeightFlux: number;
}

interface ManualStoreSection {
  storeName: string;
  varieties: ManualVarietyTable[];
}

interface StockReportProps {
  products: Product[];
  transactions: Transaction[];
  parties: Party[];
  userRole: 'admin' | 'viewer' | null;
  onUpdateTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

type ViewMode = 'summary' | 'short' | 'audit' | 'manual';
type DatePreset = 'today' | 'lifetime' | 'custom';

const SignaturePad: React.FC<{ onSave: (dataUrl: string) => void, onClear: () => void }> = ({ onSave, onClear }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      onSave(canvas.toDataURL());
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rect = canvas.getBoundingClientRect();
      const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
      const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    onClear();
  };

  return (
    <div className="space-y-4">
      <div className="relative bg-white border-2 border-slate-200 rounded-2xl overflow-hidden cursor-crosshair">
        <canvas 
          ref={canvasRef}
          width={400}
          height={150}
          className="w-full h-[150px] touch-none"
          onMouseDown={startDrawing}
          onMouseUp={stopDrawing}
          onMouseMove={draw}
          onTouchStart={startDrawing}
          onTouchEnd={stopDrawing}
          onTouchMove={draw}
        />
        <div className="absolute bottom-4 right-4">
           <button onClick={(e) => { e.preventDefault(); clear(); }} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-rose-50 hover:text-rose-500 transition-all">
              <RotateCcw size={16} />
           </button>
        </div>
      </div>
      <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Sign inside the box to authorize report</p>
    </div>
  );
};

const StockReport: React.FC<StockReportProps> = ({ 
  products, 
  transactions,
  parties,
  userRole,
  onUpdateTransaction,
  onDeleteTransaction
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('summary');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [selectedParty, setSelectedParty] = useState<string>('All');
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('All');
  const [datePreset, setDatePreset] = useState<DatePreset>('lifetime');
  
  // States for Detail View interaction
  const [viewingProofUrl, setViewingProofUrl] = useState<string | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>({ from: firstOfMonth, to: todayStr });

  const [isProductFilterOpen, setIsProductFilterOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProductFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getEffectiveDates = (): { from: string; to: string } => {
    const from = datePreset === 'lifetime' ? '1970-01-01' : (datePreset === 'today' ? todayStr : dateRange.from);
    const to = datePreset === 'today' ? todayStr : (datePreset === 'lifetime' ? '9999-12-31' : dateRange.to);
    return { from, to };
  };

  const calculateStats = (pId: string, vId: string, storeTargets: string[]) => {
    const { from, to } = getEffectiveDates();
    const filtered = transactions.filter(t => {
      const prodMatch = t.productId === pId;
      const varMatch = t.variantId === vId;
      const storeMatch = storeTargets.includes(t.store);
      const partyMatch = selectedParty === 'All' || t.partyName === selectedParty;
      return prodMatch && varMatch && storeMatch && partyMatch;
    });

    const opening = filtered
      .filter(t => t.date < from)
      .reduce((acc, t) => {
        const w = Number(t.weightKg) || 0;
        const c = Number(t.cartons) || 0;
        if (t.type === 'INWARD') { acc.w += w; acc.c += c; }
        else { acc.w -= w; acc.c -= c; }
        return acc;
      }, { w: 0, c: 0 });

    const movement = filtered
      .filter(t => t.date >= from && t.date <= to)
      .reduce((acc, t) => {
        const w = Number(t.weightKg) || 0;
        const c = Number(t.cartons) || 0;
        if (t.type === 'INWARD') { acc.inW += w; acc.inC += c; }
        else { acc.outW += w; acc.outC += c; }
        if (t.proofUrl) acc.proof = true;
        return acc;
      }, { inW: 0, inC: 0, outW: 0, outC: 0, proof: false });

    return {
      openingWeight: opening.w,
      openingCartons: opening.c,
      inwardWeight: movement.inW,
      inwardCartons: movement.inC,
      outwardWeight: movement.outW,
      outwardCartons: movement.outC,
      hasProof: movement.proof,
      balanceWeight: opening.w + movement.inW - movement.outW,
      balanceCartons: opening.c + movement.inC - movement.outC
    };
  };

  const summaryData = useMemo<VarietyReport[]>(() => {
    const results: VarietyReport[] = [];
    products.forEach(product => {
      if (selectedProducts.length > 0 && !selectedProducts.includes(product.id)) return;
      const sizeBlocks: SizeBlock[] = [];
      const varietyTotal = { opW: 0, opC: 0, inW: 0, inC: 0, outW: 0, outC: 0, balW: 0, balC: 0 };

      product.variants.forEach(variant => {
        const hub = calculateStats(product.id, variant.id, ['Store 1', 'Store 2']);
        const abc = calculateStats(product.id, variant.id, ['ABC Store']);
        const hubActive = hub.openingWeight !== 0 || hub.inwardWeight !== 0 || hub.outwardWeight !== 0 || hub.balanceWeight !== 0;
        const abcActive = abc.openingWeight !== 0 || abc.inwardWeight !== 0 || abc.outwardWeight !== 0 || abc.balanceWeight !== 0;
        const showHub = (selectedWarehouse === 'All' || selectedWarehouse === 'Store 1' || selectedWarehouse === 'Store 2') && hubActive;
        const showAbc = (selectedWarehouse === 'All' || selectedWarehouse === 'ABC Store') && abcActive;

        if (showHub || showAbc) {
          const rows: SummaryRow[] = [];
          if (showHub) rows.push({ size: variant.size, store: 'Main Hub', openingWeight: hub.openingWeight, openingCartons: hub.openingCartons, inwardWeight: hub.inwardWeight, inwardCartons: hub.inwardCartons, outwardWeight: hub.outwardWeight, outwardCartons: hub.outwardCartons, balanceWeight: hub.balanceWeight, balanceCartons: hub.balanceCartons, hasProof: hub.hasProof });
          if (showAbc) rows.push({ size: variant.size, store: 'ABC Store', openingWeight: abc.openingWeight, openingCartons: abc.openingCartons, inwardWeight: abc.inwardWeight, inwardCartons: abc.inwardCartons, outwardWeight: abc.outwardWeight, outwardCartons: abc.outwardCartons, balanceWeight: abc.balanceWeight, balanceCartons: abc.balanceCartons, hasProof: abc.hasProof });
          
          const totalRow: SummaryRow = {
            size: variant.size,
            store: 'TOTAL FOR SIZE',
            openingWeight: (showHub ? hub.openingWeight : 0) + (showAbc ? abc.openingWeight : 0),
            openingCartons: (showHub ? hub.openingCartons : 0) + (showAbc ? abc.openingCartons : 0),
            inwardWeight: (showHub ? hub.inwardWeight : 0) + (showAbc ? abc.inwardWeight : 0),
            inwardCartons: (showHub ? hub.inwardCartons : 0) + (showAbc ? abc.inwardCartons : 0),
            outwardWeight: (showHub ? hub.outwardWeight : 0) + (showAbc ? abc.outwardWeight : 0),
            outwardCartons: (showHub ? hub.outwardCartons : 0) + (showAbc ? abc.outwardCartons : 0),
            balanceWeight: (showHub ? hub.balanceWeight : 0) + (showAbc ? abc.balanceWeight : 0),
            balanceCartons: (showHub ? hub.balanceCartons : 0) + (showAbc ? abc.balanceCartons : 0),
            hasProof: (showHub ? hub.hasProof : false) || (showAbc ? abc.hasProof : false),
            isTotal: true
          };
          rows.push(totalRow);
          sizeBlocks.push({ size: variant.size, rows });
          varietyTotal.opW += totalRow.openingWeight;
          varietyTotal.opC += totalRow.openingCartons;
          varietyTotal.inW += totalRow.inwardWeight;
          varietyTotal.inC += totalRow.inwardCartons;
          varietyTotal.outW += totalRow.outwardWeight;
          varietyTotal.outC += totalRow.outwardCartons;
          varietyTotal.balW += totalRow.balanceWeight;
          varietyTotal.balC += totalRow.balanceCartons;
        }
      });

      if (sizeBlocks.length > 0) {
        results.push({
          name: product.name,
          sizeBlocks,
          grandTotal: {
            size: 'ALL SIZES',
            store: 'VARIETY NET TOTAL',
            openingWeight: varietyTotal.opW,
            openingCartons: varietyTotal.opC,
            inwardWeight: varietyTotal.inW,
            inwardCartons: varietyTotal.inC,
            outwardWeight: varietyTotal.outW,
            outwardCartons: varietyTotal.outC,
            balanceWeight: varietyTotal.balW,
            balanceCartons: varietyTotal.balC,
            hasProof: false,
            isTotal: true
          }
        });
      }
    });
    return results;
  }, [products, transactions, selectedProducts, selectedParty, selectedWarehouse, datePreset, dateRange]);

  const auditData = useMemo<Record<string, AuditRow[]>>(() => {
    const { from, to } = getEffectiveDates();
    const results: Record<string, AuditRow[]> = {};
    products.forEach(product => {
      if (selectedProducts.length > 0 && !selectedProducts.includes(product.id)) return;
      const pLogs: AuditRow[] = [];
      const relevantTxs = transactions
        .filter(t => t.productId === product.id)
        .filter(t => selectedParty === 'All' || t.partyName === selectedParty)
        .filter(t => selectedWarehouse === 'All' || t.store === selectedWarehouse)
        .sort((a: Transaction, b: Transaction) => a.date.localeCompare(b.date));
      const sizeBalances: Record<string, { w: number, c: number }> = {};
      relevantTxs.forEach(t => {
        const variant = product.variants.find(v => v.id === t.variantId);
        if (!variant) return;
        if (!sizeBalances[variant.size]) sizeBalances[variant.size] = { w: 0, c: 0 };
        const prevBal = sizeBalances[variant.size];
        const w = Number(t.weightKg) || 0;
        const c = Number(t.cartons) || 0;
        if (t.type === 'INWARD') { sizeBalances[variant.size].w += w; sizeBalances[variant.size].c += c; }
        else { sizeBalances[variant.size].w -= w; sizeBalances[variant.size].c -= c; }
        if (t.date >= from && t.date <= to) {
          pLogs.push({ id: t.id, date: t.date, size: variant.size, warehouse: t.store, opening: prevBal.w, openingC: prevBal.c, inward: t.type === 'INWARD' ? w : 0, inwardC: t.type === 'INWARD' ? c : 0, outward: t.type === 'OUTWARD' ? w : 0, outwardC: t.type === 'OUTWARD' ? c : 0, balance: sizeBalances[variant.size].w, balanceC: sizeBalances[variant.size].c, proofUrl: t.proofUrl });
        }
      });
      if (pLogs.length > 0) {
        results[product.name] = pLogs.sort((a: AuditRow, b: AuditRow) => a.size.localeCompare(b.size) || b.date.localeCompare(a.date));
      }
    });
    return results;
  }, [products, transactions, selectedProducts, selectedParty, selectedWarehouse, datePreset, dateRange]);

  const manualLedgerData = useMemo<ManualStoreSection[]>(() => {
    const { from, to } = getEffectiveDates();
    const stores: ('Store 1' | 'Store 2' | 'ABC Store')[] = ['Store 1', 'Store 2', 'ABC Store'];
    const sections: ManualStoreSection[] = [];
    stores.forEach(store => {
      if (selectedWarehouse !== 'All' && store !== selectedWarehouse) return;
      const varieties: ManualVarietyTable[] = [];
      products.forEach(product => {
        if (selectedProducts.length > 0 && !selectedProducts.includes(product.id)) return;
        const relevantTxs = transactions
          .filter(t => t.productId === product.id && t.store === store)
          .filter(t => selectedParty === 'All' || t.partyName === selectedParty)
          .sort((a: Transaction, b: Transaction) => a.date.localeCompare(b.date));
        if (relevantTxs.length === 0) return;

        const entryKeys: string[] = Array.from<string>(new Set(relevantTxs.map(t => t.batchId || t.id)))
          .filter((k: string) => {
             const tx = relevantTxs.find(t => (t.batchId || t.id) === k);
             return tx && tx.date >= from && tx.date <= to;
          })
          .sort((a: string, b: string) => {
             const txA = relevantTxs.find(t => (t.batchId || t.id) === a);
             const txB = relevantTxs.find(t => (t.batchId || t.id) === b);
             return (txA?.date || '').localeCompare(txB?.date || '');
          }); 

        if (entryKeys.length === 0) return;
        const forwardRows: ManualDateRow[] = [];
        let cumulativeTotal = 0;
        const columnTotals: Record<string, number> = {};
        const columnWeightTotals: Record<string, number> = {};
        let totalFlux = 0;
        let totalWeightFlux = 0;

        const beforeRangeTxs = relevantTxs.filter(t => t.date < from);
        cumulativeTotal = beforeRangeTxs.reduce((acc, t) => {
          const c = Number(t.cartons) || 0;
          return t.type === 'INWARD' ? acc + c : acc - c;
        }, 0);

        entryKeys.forEach((key: string) => {
          const entryTxs = relevantTxs.filter(t => (t.batchId || t.id) === key);
          if (entryTxs.length === 0) return;
          
          const date = entryTxs[0].date;
          const party = entryTxs[0].partyName;
          const sizeCartons: Record<string, number> = {};
          let entryNet = 0;
          let entryWeightNet = 0;
          
          entryTxs.forEach(t => {
            const c = Number(t.cartons) || 0;
            const w = Number(t.weightKg) || 0;
            const netC = t.type === 'INWARD' ? c : -c;
            const netW = t.type === 'INWARD' ? w : -w;
            sizeCartons[t.variantId] = (sizeCartons[t.variantId] || 0) + netC;
            entryNet += netC;
            entryWeightNet += netW;
            columnTotals[t.variantId] = (columnTotals[t.variantId] || 0) + netC;
            columnWeightTotals[t.variantId] = (columnWeightTotals[t.variantId] || 0) + netW;
          });
          
          cumulativeTotal += entryNet;
          totalFlux += entryNet;
          totalWeightFlux += entryWeightNet;
          forwardRows.push({ date, party, sizeCartons, rowTotal: entryNet, runningGrandTotal: cumulativeTotal });
        });
        varieties.push({ varietyName: product.name, sizes: product.variants.map(v => ({ id: v.id, name: v.size })), rows: forwardRows, columnTotals, columnWeightTotals, totalFlux, totalWeightFlux });
      });
      if (varieties.length > 0) sections.push({ storeName: store, varieties });
    });
    return sections;
  }, [products, transactions, selectedProducts, selectedParty, selectedWarehouse, datePreset, dateRange]);

  const generatePDFReport = async (skipSignature = false) => {
    if (!skipSignature && !signatureData) {
      alert("A signature is required to generate the official report.");
      return;
    }

    setIsGeneratingPdf(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const now = new Date();
    const timeStr = now.toLocaleTimeString().replace(/:/g, '-');
    const dateStr = now.toISOString().split('T')[0];
    
    const zoneName = selectedWarehouse === 'All' ? 'all zone' : selectedWarehouse.toLowerCase();
    const partyName = selectedParty === 'All' ? 'all party' : selectedParty.toLowerCase();
    
    let filename: string = '';
    if (viewMode === 'summary') {
      filename = `Stock Summary ${String(zoneName)} ${String(partyName)} ${String(dateStr)} ${String(timeStr)}`;
    } else if (viewMode === 'short') {
      filename = `Short Summary stock ${String(zoneName)} ${String(partyName)} ${String(dateStr)} ${String(timeStr)}`;
    } else if (viewMode === 'audit') {
      filename = `Detail view stock ${String(zoneName)} ${String(partyName)} ${String(dateStr)} ${String(timeStr)}`;
    } else {
      filename = `Stock manual Book Type ${String(zoneName)} ${String(partyName)} ${String(dateStr)} ${String(timeStr)}`;
    }

    const addHeader = (pdfDoc: any, title: string = '') => {
      pdfDoc.setFillColor(241, 245, 249);
      pdfDoc.rect(0, 0, 210, 45, 'F');
      try { pdfDoc.addImage(LOGO_URL, 'PNG', 12, 10, 18, 18); } catch (err) { /* silent fail */ }
      pdfDoc.setFontSize(20); pdfDoc.setTextColor(0, 0, 0); pdfDoc.setFont("helvetica", "bold");
      pdfDoc.text("SINGULARITY TRADERS", 35, 20);
      pdfDoc.setFontSize(9); pdfDoc.setTextColor(80, 80, 80); pdfDoc.setFont("helvetica", "normal");
      const filterStr = `ZONE: ${selectedWarehouse.toUpperCase()} | PARTY: ${selectedParty.toUpperCase()}`;
      const { from, to } = getEffectiveDates();
      const periodStr = datePreset === 'lifetime' ? 'PERIOD: LIFETIME RECORD' : `PERIOD: ${from} TO ${to}`;
      pdfDoc.text(`${title.toUpperCase()} | ${filterStr}`, 35, 26);
      pdfDoc.text(periodStr, 35, 31);
      pdfDoc.setFontSize(8); 
      pdfDoc.text(`Printed: ${String(now.toLocaleString())}`, 150, 20);
      pdfDoc.line(12, 38, 198, 38);
    };

    let currentY = 50;

    if (viewMode === 'summary' || viewMode === 'short') {
      addHeader(doc, viewMode === 'summary' ? 'LIVE STOCK SUMMARY' : 'SHORT STOCK SUMMARY');
      summaryData.forEach((variety) => {
        if (currentY > 240) { doc.addPage(); addHeader(doc, viewMode === 'summary' ? 'LIVE STOCK SUMMARY' : 'SHORT STOCK SUMMARY'); currentY = 50; }
        doc.setFontSize(12); doc.setTextColor(0, 0, 0); doc.setFont("helvetica", "bold");
        doc.text(variety.name.toUpperCase(), 12, currentY);
        
        const head = viewMode === 'summary' 
          ? [['Size', 'Zone', 'Opening', 'Inward (+)', 'Outward (-)', 'Balance']]
          : [['Size', 'Zone', 'Inward (+)', 'Balance']];

        const rows: any[] = [];
        variety.sizeBlocks.forEach(block => {
          block.rows.forEach(r => {
            if (viewMode === 'summary') {
              rows.push([
                r.isTotal ? '' : String(block.size), 
                String(r.store), 
                r.isTotal ? `${r.openingWeight.toLocaleString()} KG / ${r.openingCartons} CTN` : `${r.openingCartons} CTN`,
                r.isTotal ? `${r.inwardWeight.toLocaleString()} KG / ${r.inwardCartons} CTN` : `${r.inwardCartons} CTN`,
                r.isTotal ? `${r.outwardWeight.toLocaleString()} KG / ${r.outwardCartons} CTN` : `${r.outwardCartons} CTN`,
                r.isTotal ? `${r.balanceWeight.toLocaleString()} KG / ${r.balanceCartons} CTN` : `${r.balanceCartons} CTN`
              ]);
            } else {
              rows.push([
                r.isTotal ? '' : String(block.size), 
                String(r.store), 
                r.isTotal ? `${r.inwardWeight.toLocaleString()} KG / ${r.inwardCartons} CTN` : `${r.inwardCartons} CTN`,
                r.isTotal ? `${r.balanceWeight.toLocaleString()} KG / ${r.balanceCartons} CTN` : `${r.balanceCartons} CTN`
              ]);
            }
          });
        });

        if (viewMode === 'summary') {
          rows.push([
            `TOTAL`, 
            'NET TOTAL', 
            `${variety.grandTotal.openingWeight.toLocaleString()} KG / ${variety.grandTotal.openingCartons} CTN`, 
            `${variety.grandTotal.inwardWeight.toLocaleString()} KG / ${variety.grandTotal.inwardCartons} CTN`, 
            `${variety.grandTotal.outwardWeight.toLocaleString()} KG / ${variety.grandTotal.outwardCartons} CTN`, 
            `${variety.grandTotal.balanceWeight.toLocaleString()} KG / ${variety.grandTotal.balanceCartons} CTN`
          ]);
        } else {
          rows.push([
            `TOTAL`, 
            'NET TOTAL', 
            `${variety.grandTotal.inwardWeight.toLocaleString()} KG / ${variety.grandTotal.inwardCartons} CTN`, 
            `${variety.grandTotal.balanceWeight.toLocaleString()} KG / ${variety.grandTotal.balanceCartons} CTN`
          ]);
        }

        autoTable(doc, {
          startY: currentY + 4,
          head: head,
          body: rows,
          theme: 'grid' as 'grid',
          headStyles: { fillColor: viewMode === 'summary' ? [0, 0, 0] : [37, 99, 235], fontSize: viewMode === 'short' ? 14 : 8, textColor: 255 },
          styles: { fontSize: viewMode === 'short' ? 10 : 7, cellPadding: viewMode === 'short' ? 4 : 2, textColor: [0, 0, 0] },
          margin: { left: 12, right: 12 },
          didParseCell: (data) => {
            const raw = data.row.raw as any;
            if (raw && (raw[1] === 'TOTAL FOR SIZE')) data.cell.styles.fillColor = [245, 245, 245];
            if (raw && (raw[1] === 'NET TOTAL')) { data.cell.styles.fillColor = [220, 220, 220]; data.cell.styles.fontStyle = 'bold'; }
          }
        });
        currentY = (doc as any).lastAutoTable.finalY + 10;
      });
    } else if (viewMode === 'audit') {
      addHeader(doc, 'DETAIL VIEW LEDGER');
      (Object.entries(auditData) as [string, AuditRow[]][]).forEach(([varietyName, logs]) => {
        if (currentY > 240) { doc.addPage(); addHeader(doc, 'DETAIL VIEW LEDGER'); currentY = 50; }
        doc.setFontSize(12); doc.setTextColor(0, 0, 0); doc.setFont("helvetica", "bold");
        doc.text(varietyName.toUpperCase(), 12, currentY);
        autoTable(doc, {
          startY: currentY + 4,
          head: [['Date', 'Size', 'Inward (CTN)', 'Outward (CTN)', 'Balance (KG/CTN)']],
          body: logs.map((l: AuditRow) => [
            String(l.date), String(l.size), 
            l.inward > 0 ? `${l.inwardC} CTN` : '-', 
            l.outward > 0 ? `${l.outwardC} CTN` : '-', 
            `${l.balance.toLocaleString()} KG / ${l.balanceC} CTN`
          ]),
          theme: 'striped' as 'striped',
          headStyles: { fillColor: [0, 0, 0], fontSize: 8 },
          styles: { fontSize: 7, textColor: [0, 0, 0] },
          margin: { left: 12, right: 12 }
        });
        currentY = (doc as any).lastAutoTable.finalY + 10;
      });
    } else {
      addHeader(doc, 'MANUAL BOOK TYPE VIEW');
      manualLedgerData.forEach(section => {
        section.varieties.forEach(v => {
          if (currentY > 240) { doc.addPage(); addHeader(doc, 'MANUAL BOOK TYPE VIEW'); currentY = 50; }
          doc.setFontSize(12); doc.setTextColor(0, 0, 0); doc.setFont("helvetica", "bold");
          doc.text(`${section.storeName.toUpperCase()} - ${v.varietyName.toUpperCase()}`, 12, currentY);
          const head = ['Date', ...v.sizes.map(s => String(s.name)), 'Net Flux', 'Stock Bal'];
          const body = v.rows.map(r => [
            String(r.date),
            ...v.sizes.map(s => r.sizeCartons[s.id] !== undefined ? `${Math.abs(Number(r.sizeCartons[s.id]))} CTN` : '-'),
            `${Math.abs(Number(r.rowTotal))} CTN`,
            `${Number(r.runningGrandTotal)} CTN`
          ]);
          body.push(['TOTAL RECAP', ...v.sizes.map(s => `${(v.columnTotals[s.id] || 0)} CTN\n${(v.columnWeightTotals[s.id] || 0).toLocaleString()} KG`), `${v.totalFlux} CTN\n${v.totalWeightFlux.toLocaleString()} KG`, '-']);
          autoTable(doc, {
            startY: currentY + 4,
            head: [head],
            body: body,
            theme: 'grid' as 'grid',
            headStyles: { fillColor: [0, 0, 0], fontSize: 7, textColor: 255 },
            styles: { fontSize: 6, textColor: [0, 0, 0] },
            margin: { left: 12, right: 12 },
            didParseCell: (data) => {
              if (data.row.index === body.length - 1) { data.cell.styles.fillColor = [220, 220, 220]; data.cell.styles.fontStyle = 'bold'; }
            }
          });
          currentY = (doc as any).lastAutoTable.finalY + 10;
        });
      });
    }

    const pageHeight = doc.internal.pageSize.height;
    if (currentY > pageHeight - 60) { doc.addPage(); currentY = 40; }
    
    const sigX = 140;
    const sigY = currentY + 10;
    
    doc.setFontSize(10); doc.setTextColor(0, 0, 0); doc.setFont("helvetica", "bold");
    doc.text("CHECKED BY", sigX + 15, sigY + 30);
    doc.line(sigX, sigY + 25, sigX + 50, sigY + 25);
    
    if (signatureData) {
      try {
        doc.addImage(signatureData, 'PNG', sigX, sigY, 50, 20);
      } catch (err) {
        console.error("Signature Add Failed", err);
      }
    }

    doc.save(`${filename}.pdf`);
    setIsGeneratingPdf(false);
    setIsPreviewOpen(false);
    setSignatureData(null);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTransaction) {
      onUpdateTransaction(editingTransaction);
      setEditingTransaction(null);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("CAUTION: This will permanently erase this record from both local and cloud databases. Proceed?")) {
      onDeleteTransaction(id);
    }
  };

  const SummaryRowRender: React.FC<{ row: SummaryRow, mode: ViewMode }> = ({ row, mode }) => (
    <div className={`grid grid-cols-12 items-center hover:bg-slate-50 dark:hover:bg-white/5 transition-all group py-2 
      ${row.isTotal ? (row.store.includes('VARIETY') ? 'bg-slate-950 text-white' : 'bg-slate-100 dark:bg-blue-900/10 ring-2 ring-inset ring-blue-500/30 shadow-lg font-black scale-[1.01] rounded-lg z-10') : ''}`}>
       <div className={`${mode === 'short' ? 'col-span-3' : 'col-span-2'} px-8 py-4`}>
          <span className={`text-lg font-black uppercase italic tracking-tighter ${row.isTotal && row.store.includes('VARIETY') ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{row.isTotal && !row.store.includes('VARIETY') ? '' : row.size}</span>
       </div>
       <div className={`${mode === 'short' ? 'col-span-3' : 'col-span-3'} px-6 py-4 border-l border-slate-200 dark:border-white/5`}>
          <span className={`text-[10px] font-black uppercase tracking-widest italic ${row.isTotal ? (row.store.includes('VARIETY') ? 'text-blue-400' : 'text-slate-900 dark:text-slate-200') : 'text-blue-600 dark:text-blue-400'}`}>{row.store}</span>
       </div>
       
       {mode !== 'short' && (
         <div className="col-span-2 px-4 py-4 text-center border-l border-slate-200 dark:border-white/5 text-[12px] font-bold tabular-nums leading-tight">
            {row.isTotal && <>{row.openingWeight.toLocaleString()} <span className="text-[9px] opacity-40 uppercase">KG</span><br/></>}
            {row.openingCartons} <span className="text-[9px] opacity-40 uppercase">CTN</span>
         </div>
       )}

       <div className={`${mode === 'short' ? 'col-span-3' : 'col-span-1'} px-4 py-4 text-center border-l border-slate-200 dark:border-white/5 text-emerald-600 font-black tabular-nums leading-tight`}>
          {row.isTotal && <>{row.inwardWeight.toLocaleString()} <span className="text-[8px] opacity-60">KG</span><br/></>}
          {row.inwardCartons} <span className="text-[8px] opacity-60">CTN</span>
       </div>

       {mode !== 'short' && (
         <div className="col-span-1 px-4 py-4 text-center border-l border-slate-200 dark:border-white/5 text-rose-600 font-black tabular-nums leading-tight">
            {row.isTotal && <>{row.outwardWeight.toLocaleString()} <span className="text-[8px] opacity-60">KG</span><br/></>}
            {row.outwardCartons} <span className="text-[8px] opacity-60">CTN</span>
         </div>
       )}

       <div className={`${mode === 'short' ? 'col-span-3' : 'col-span-2'} px-6 py-4 text-right border-l border-slate-200 dark:border-white/5 ${row.isTotal && row.store.includes('VARIETY') ? 'bg-white/5' : 'bg-slate-50/50 dark:bg-white/5'}`}>
          <span className={`text-2xl font-black italic tracking-tighter tabular-nums ${row.balanceWeight >= 0 ? (row.isTotal && row.store.includes('VARIETY') ? 'text-blue-400' : 'text-blue-600') : 'text-rose-600'}`}>
            {row.isTotal ? <>{row.balanceWeight.toLocaleString()} <span className="text-sm">KG</span></> : <>{row.balanceCartons} <span className="text-sm">CTN</span></>}
          </span><br/>
          {row.isTotal && <span className={`text-xs font-bold uppercase tracking-widest ${row.isTotal && row.store.includes('VARIETY') ? 'text-white/40' : 'text-slate-400'}`}>{row.balanceCartons} CTN</span>}
       </div>

       {mode !== 'short' && (
         <div className="col-span-1 px-4 py-4 flex justify-center border-l border-slate-200 dark:border-white/5">
            {row.hasProof ? <ShieldCheck className="text-emerald-500" size={20} /> : (row.isTotal ? null : <Clock className="text-slate-300" size={16} />)}
         </div>
       )}
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-32">
      <div className="bg-white dark:bg-slate-900 p-10 rounded-[4rem] border border-slate-100 dark:border-slate-800 shadow-2xl space-y-10">
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
              <div className="space-y-2" ref={dropdownRef}>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block italic">Variety Focus</label>
                <button onClick={() => setIsProductFilterOpen(!isProductFilterOpen)} className="w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-50 dark:border-slate-800 rounded-3xl px-6 py-5 flex items-center justify-between text-slate-900 dark:text-white font-black text-sm transition-all hover:border-blue-500/20 shadow-inner">
                  <div className="flex items-center gap-3"><Package size={18} className="text-blue-500" /><span className="truncate">{selectedProducts.length === 0 ? 'All Seafood Items' : `${selectedProducts.length} Selected`}</span></div>
                  <ChevronDown size={16} className={`transition-transform duration-300 ${isProductFilterOpen ? 'rotate-180' : ''}`} />
                </button>
                {isProductFilterOpen && (
                  <div className="absolute mt-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] shadow-2xl z-[80] overflow-hidden animate-in slide-in-from-top-4 duration-300 w-80">
                     <div className="p-4 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/50">
                        <button onClick={() => setSelectedProducts([])} className="text-[9px] font-black uppercase text-blue-600 tracking-widest">Clear</button>
                        <button onClick={() => setSelectedProducts(products.map(p => p.id))} className="text-[9px] font-black uppercase text-blue-600 tracking-widest">Select All</button>
                     </div>
                     <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-3 space-y-1">
                        {products.map(p => (
                          <button key={p.id} onClick={() => setSelectedProducts(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id])} className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all ${selectedProducts.includes(p.id) ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700' : 'hover:bg-slate-50 text-slate-500'}`}>
                             <span className="text-[11px] font-black uppercase italic tracking-tight">{p.name}</span>
                             {selectedProducts.includes(p.id) && <Check size={14} />}
                          </button>
                        ))}
                     </div>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block italic">Party Involvement</label>
                <div className="relative">
                  <UserCheck className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
                  <select value={selectedParty} onChange={e => setSelectedParty(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-50 dark:border-slate-800 rounded-3xl pl-16 pr-6 py-5 font-black text-xs uppercase dark:text-white outline-none appearance-none cursor-pointer shadow-inner">
                    <option value="All">All Registered Parties</option>
                    {parties.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block italic">Warehouse Zone</label>
                <div className="relative">
                  <Warehouse className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
                  <select value={selectedWarehouse} onChange={e => setSelectedWarehouse(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-50 dark:border-slate-800 rounded-3xl pl-16 pr-6 py-5 font-black text-xs uppercase dark:text-white outline-none appearance-none cursor-pointer shadow-inner">
                    <option value="All">All Warehouse</option>
                    <option value="Store 1">Store 1</option>
                    <option value="Store 2">Store 2</option>
                    <option value="ABC Store">ABC Store</option>
                  </select>
                </div>
              </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block italic">View Perspective</label>
            <div className="flex bg-slate-50 dark:bg-slate-900 p-1.5 rounded-[2rem] border-2 border-slate-100 dark:border-slate-800 shadow-inner">
              <button onClick={() => setViewMode('summary')} className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all ${viewMode === 'summary' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-lg' : 'text-slate-400'}`}><Sigma size={14} /> Summary</button>
              <button onClick={() => setViewMode('short')} className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all ${viewMode === 'short' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-lg' : 'text-slate-400'}`}><ListFilter size={14} /> Short Summary</button>
              <button onClick={() => setViewMode('audit')} className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all ${viewMode === 'audit' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-lg' : 'text-slate-400'}`}><TableProperties size={14} /> Detail View</button>
              <button onClick={() => setViewMode('manual')} className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all ${viewMode === 'manual' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-lg' : 'text-slate-400'}`}><BookOpen size={14} /> Manual Book View</button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-center pt-8 border-t border-slate-50 dark:border-white/5">
           <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 p-1.5 rounded-3xl border-2 border-slate-50 dark:border-slate-800">
              {(['lifetime', 'today', 'custom'] as DatePreset[]).map(p => (
                <button key={p} onClick={() => setDatePreset(p)} className={`px-6 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all ${datePreset === p ? 'bg-white dark:bg-slate-800 text-[#0AC4E0] shadow-sm' : 'text-slate-400'}`}>{p}</button>
              ))}
           </div>
           {datePreset === 'custom' && (
             <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-950 p-2 rounded-3xl border-2 border-slate-50 dark:border-slate-800 animate-in slide-in-from-left-4">
                <Calendar size={18} className="text-blue-500 ml-4" />
                <input type="date" value={dateRange.from} onChange={e => setDateRange({...dateRange, from: e.target.value})} className="bg-transparent font-black text-xs uppercase dark:text-white outline-none" />
                <ArrowRight size={14} className="text-slate-300" />
                <input type="date" value={dateRange.to} onChange={e => setDateRange({...dateRange, to: e.target.value})} className="bg-transparent font-black text-xs uppercase dark:text-white outline-none mr-4" />
             </div>
           )}
           <div className="flex-1"></div>
           <div className="flex gap-3 shrink-0">
             <button onClick={() => generatePDFReport(true)} disabled={isGeneratingPdf} className="bg-slate-800 text-white font-black px-8 py-5 rounded-3xl flex items-center justify-center space-x-3 shadow-xl active:scale-95 transition-all">
               {isGeneratingPdf ? <Loader2 size={20} className="animate-spin" /> : <FileDown size={20} />}
               <span className="text-[11px] uppercase tracking-[0.2em]">Download PDF</span>
             </button>
             <button onClick={() => setIsPreviewOpen(true)} className="bg-slate-900 text-white font-black px-8 py-5 rounded-3xl flex items-center justify-center space-x-3 shadow-xl active:scale-95 transition-all">
               <PenTool size={20} />
               <span className="text-[11px] uppercase tracking-[0.2em]">Preview & Sign PDF</span>
             </button>
           </div>
        </div>
      </div>

      {(viewMode === 'summary' || viewMode === 'short') && (
        <div className="space-y-32">
          {summaryData.map((variety) => (
            <div key={variety.name} className="animate-in slide-in-from-bottom-8 duration-700">
              <div className="flex items-center gap-8 mb-10 px-6">
                 <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-[3rem] flex items-center justify-center shadow-2xl transform -rotate-3">
                    <Package size={40} />
                 </div>
                 <div>
                    <h3 className="text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">{variety.name}</h3>
                    <div className="flex items-center gap-3 mt-3">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.5em] italic">Stock Analysis</span>
                       <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                       <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full border border-blue-100">
                          {datePreset === 'lifetime' ? 'LIFETIME RECORD' : `${getEffectiveDates().from} TO ${getEffectiveDates().to}`}
                       </span>
                    </div>
                 </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-[4rem] border-2 border-slate-100 dark:border-slate-800 shadow-3xl overflow-hidden">
                 <div className={`grid grid-cols-12 ${viewMode === 'short' ? 'bg-blue-600' : 'bg-slate-900'} text-white font-black text-[9px] uppercase tracking-[0.25em] text-center`}>
                    <div className={`${viewMode === 'short' ? 'col-span-3' : 'col-span-2'} px-8 py-8 text-left italic`}>Variant Size</div>
                    <div className={`${viewMode === 'short' ? 'col-span-3' : 'col-span-3'} px-6 py-8 text-left italic border-l border-white/5`}>Zone</div>
                    
                    {viewMode !== 'short' && (
                      <div className="col-span-2 px-4 py-8 border-l border-white/5 bg-white/5 uppercase">Opening<br/><span className="text-[8px] opacity-40 italic tracking-widest">CTN</span></div>
                    )}
                    
                    <div className={`${viewMode === 'short' ? 'col-span-3' : 'col-span-1'} px-4 py-8 border-l border-white/5 uppercase`}>Inward<br/><span className="text-[8px] opacity-40 italic tracking-widest">CTN</span></div>
                    
                    {viewMode !== 'short' && (
                      <div className="col-span-1 px-4 py-8 border-l border-white/5 uppercase">Outward<br/><span className="text-[8px] opacity-40 italic tracking-widest">CTN</span></div>
                    )}

                    <div className={`${viewMode === 'short' ? 'col-span-3' : 'col-span-2'} px-4 py-8 border-l border-white/5 bg-white/10 uppercase`}>Net Balance<br/><span className="text-[8px] opacity-40 italic tracking-widest">TOTAL</span></div>
                    
                    {viewMode !== 'short' && (
                      <div className="col-span-1 px-4 py-8 border-l border-white/5 italic">Audit</div>
                    )}
                 </div>
                 <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {variety.sizeBlocks.map((block, bIdx) => (
                      <div key={bIdx} className="divide-y divide-slate-50 dark:divide-slate-800/50 border-b-4 border-slate-100 dark:border-slate-800">
                         {block.rows.map((r, rIdx) => (
                           <SummaryRowRender key={rIdx} row={r} mode={viewMode} />
                         ))}
                      </div>
                    ))}
                    <SummaryRowRender row={variety.grandTotal} mode={viewMode} />
                 </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'audit' && (
        <div className="space-y-32">
          {(Object.entries(auditData) as [string, AuditRow[]][]).map(([varietyName, logs]) => (
            <div key={varietyName} className="animate-in slide-in-from-bottom-8 duration-700">
               <div className="flex items-center gap-6 mb-8 px-6">
                  <div className="w-16 h-16 bg-slate-900 text-white rounded-[1.8rem] flex items-center justify-center shadow-xl">
                     <History size={28} />
                  </div>
                  <div>
                     <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">{varietyName}</h3>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.5em] mt-2 italic">Variety Detail View Ledger</p>
                  </div>
               </div>
               <div className="bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-900 text-white font-black text-[9px] uppercase tracking-[0.2em] text-center">
                     <div className="col-span-1 px-4 py-7 italic border-r border-white/5">Date</div>
                     <div className="col-span-1 px-4 py-7 text-left border-l border-white/5">Size Profile</div>
                     <div className="col-span-1 px-4 py-7 text-left border-l border-white/5">Zone</div>
                     <div className="col-span-2 px-4 py-7 border-l border-white/5 bg-white/5 uppercase">Opening (CTN)</div>
                     <div className="col-span-2 px-4 py-7 border-l border-white/5 uppercase">Inward (+)</div>
                     <div className="col-span-2 px-4 py-7 border-l border-white/5 uppercase">Outward (-)</div>
                     <div className="col-span-2 px-4 py-7 border-l border-white/5 bg-white/10 uppercase">Balance (KG/CTN)</div>
                     <div className="col-span-1 px-4 py-7 border-l border-white/5 uppercase italic">Actions</div>
                  </div>
                  <div className="divide-y divide-slate-50 dark:divide-slate-800">
                     {logs.map((log: AuditRow) => (
                       <div key={log.id} className="grid grid-cols-12 items-center hover:bg-slate-50 dark:hover:bg-white/5 transition-all group py-1">
                          <div className="col-span-1 px-4 py-6 text-center">
                             <span className="text-[11px] font-black text-slate-500 tabular-nums">{log.date}</span>
                          </div>
                          <div className="col-span-1 px-4 py-6 border-l border-slate-100 dark:border-white/5">
                             <span className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">{log.size}</span>
                          </div>
                          <div className="col-span-1 px-4 py-6 border-l border-slate-100 dark:border-white/5">
                             <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{log.warehouse.replace('Store ', 'S')}</span>
                          </div>
                          <div className="col-span-2 px-4 py-6 border-l border-slate-100 dark:border-white/5 text-center text-[11px] font-bold text-slate-400 tabular-nums leading-tight">
                             {log.openingC} CTN
                          </div>
                          <div className="col-span-2 px-4 py-6 border-l border-slate-100 dark:border-white/5 text-center leading-tight">
                             {log.inward > 0 ? (
                               <span className="text-[13px] font-black text-emerald-600 tabular-nums">+{log.inwardC} CTN</span>
                             ) : <span className="text-slate-200">—</span>}
                          </div>
                          <div className="col-span-2 px-4 py-6 border-l border-slate-100 dark:border-white/5 text-center leading-tight">
                             {log.outward > 0 ? (
                               <span className="text-[13px] font-black text-rose-600 tabular-nums">-{log.outwardC} CTN</span>
                             ) : <span className="text-slate-200">—</span>}
                          </div>
                          <div className="col-span-2 px-8 py-6 border-l border-slate-100 dark:border-white/5 bg-slate-50/30 dark:bg-white/5 text-right leading-tight">
                             <span className="text-lg font-black text-slate-900 dark:text-white italic tracking-tighter tabular-nums">{log.balance.toLocaleString()} KG</span><br/>
                             <span className="text-sm font-bold text-slate-400 uppercase tracking-widest tabular-nums">{log.balanceC} CTN</span>
                          </div>
                          <div className="col-span-1 px-4 py-6 border-l border-slate-100 dark:border-white/5 flex items-center justify-center gap-2">
                             {log.proofUrl ? (
                               <button onClick={() => setViewingProofUrl(log.proofUrl!)} className="w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center shadow-lg hover:bg-emerald-600 transition-all"><Eye size={14} /></button>
                             ) : (
                               <div className="w-8 h-8 bg-slate-100 dark:bg-white/5 text-slate-300 rounded-lg flex items-center justify-center"><X size={14} /></div>
                             )}
                             <button 
                                onClick={() => {
                                   const tx = transactions.find(t => t.id === log.id);
                                   if (tx) setEditingTransaction(tx);
                                }} 
                                className="w-8 h-8 bg-white dark:bg-white/10 text-blue-600 rounded-lg flex items-center justify-center shadow-sm border border-slate-100 dark:border-white/5 hover:bg-blue-50 transition-all"
                             >
                                <Edit3 size={14} />
                             </button>
                             <button onClick={() => handleDelete(log.id)} className="w-8 h-8 bg-white dark:bg-white/10 text-rose-500 rounded-lg flex items-center justify-center shadow-sm border border-slate-100 dark:border-white/5 hover:bg-rose-50 transition-all"><Trash2 size={14} /></button>
                          </div>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'manual' && (
        <div className="space-y-40">
           {manualLedgerData.map((section) => (
             <div key={section.storeName} className="space-y-20">
                <div className="flex items-center gap-6 px-10 border-b-8 border-slate-900/10 pb-10">
                   <div className="w-20 h-20 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center shadow-xl">
                      <Warehouse size={36} />
                   </div>
                   <div>
                      <h3 className="text-4xl font-black uppercase italic tracking-tighter leading-none">{section.storeName} Manual Ledger</h3>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-[0.5em] mt-3">Storage Unit Ledger (CTN)</p>
                   </div>
                </div>
                {section.varieties.map((vTable) => (
                  <div key={vTable.varietyName} className="animate-in fade-in duration-1000 space-y-8">
                     <div className="flex items-center gap-4 px-10">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg"><BookOpen size={20} /></div>
                        <h4 className="text-2xl font-black uppercase italic tracking-tight">{vTable.varietyName}</h4>
                     </div>
                     <div className="bg-white dark:bg-slate-950 rounded-[3rem] border-4 border-slate-100 dark:border-slate-800 shadow-3xl overflow-x-auto custom-scrollbar scroll-smooth">
                        <table className="w-full border-collapse">
                           <thead>
                              <tr className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest text-center">
                                 <th className="px-8 py-8 italic border-r border-white/10 sticky left-0 bg-slate-900 z-10 uppercase">Date</th>
                                 {vTable.sizes.map(s => <th key={s.id} className="px-6 py-8 border-r border-white/10 min-w-[120px] uppercase">{s.name} (CTN)</th>)}
                                 <th className="px-8 py-8 border-r border-white/10 bg-slate-800 uppercase">Net Flux</th>
                                 <th className="px-10 py-8 bg-blue-600 uppercase">Stock Bal</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {vTable.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="group hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                                   <td className="px-8 py-6 font-black text-[12px] text-slate-500 tabular-nums border-r border-slate-100 dark:border-slate-800 text-center sticky left-0 bg-white dark:bg-slate-950 z-10 group-hover:bg-slate-100 dark:group-hover:bg-slate-900">{row.date}</td>
                                   {vTable.sizes.map(s => (
                                     <td key={s.id} className={`px-6 py-6 text-center border-r border-slate-50 dark:border-slate-800 tabular-nums text-sm font-black ${row.sizeCartons[s.id] !== undefined ? (row.sizeCartons[s.id]! >= 0 ? 'text-emerald-600' : 'text-rose-600') : 'text-slate-200 dark:text-slate-800'}`}>
                                        {row.sizeCartons[s.id] !== undefined ? `${Math.abs(row.sizeCartons[s.id]!)} CTN` : '-'}
                                     </td>
                                   ))}
                                   <td className={`px-8 py-6 text-center font-black text-lg italic tabular-nums border-r border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-white/5 ${row.rowTotal >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600'}`}>
                                      {Math.abs(row.rowTotal)} CTN
                                   </td>
                                   <td className="px-10 py-6 text-right bg-blue-50/30 dark:bg-blue-900/10">
                                      <span className={`text-2xl font-black italic tracking-tighter tabular-nums ${row.runningGrandTotal >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
                                        {row.runningGrandTotal} <span className="text-[10px]">CTN</span>
                                      </span>
                                   </td>
                                </tr>
                              ))}
                           </tbody>
                           <tfoot className="bg-slate-900 text-white font-black">
                              <tr>
                                 <td className="px-8 py-10 italic uppercase text-[12px] text-center border-r border-white/10 sticky left-0 bg-slate-900 z-10 shadow-2xl" colSpan={1}>Total Recap</td>
                                 {vTable.sizes.map(s => (
                                   <td key={s.id} className="px-6 py-10 text-center border-r border-white/10 tabular-nums text-md italic">
                                      <div className={(vTable.columnTotals[s.id] || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                        {(vTable.columnTotals[s.id] || 0)} <span className="text-[8px] uppercase font-bold opacity-60">CTN</span>
                                      </div>
                                      <div className="text-[10px] text-slate-400 font-bold mt-1 uppercase">
                                        {(vTable.columnWeightTotals[s.id] || 0).toLocaleString()} <span className="text-[7px]">KG</span>
                                      </div>
                                   </td>
                                 ))}
                                 <td className="px-8 py-10 text-center italic tabular-nums border-r border-white/10 bg-slate-800">
                                    <div className={vTable.totalFlux >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                      {vTable.totalFlux} <span className="text-[9px] uppercase">CTN</span>
                                    </div>
                                    <div className="text-[11px] text-slate-400 font-black mt-1 uppercase">
                                      {vTable.totalWeightFlux.toLocaleString()} <span className="text-[8px]">KG</span>
                                    </div>
                                 </td>
                                 <td className="px-10 py-10 text-center bg-blue-700/50"><Calculator className="mx-auto text-blue-400" size={24} /></td>
                              </tr>
                           </tfoot>
                        </table>
                     </div>
                  </div>
                ))}
             </div>
           ))}
        </div>
      )}

      {isPreviewOpen && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-xl z-[150] flex items-center justify-center p-4 md:p-8">
           <div className="bg-white dark:bg-slate-900 rounded-[4rem] w-full max-w-5xl shadow-3xl overflow-hidden animate-in zoom-in-95 border border-slate-100 dark:border-white/5 flex flex-col max-h-[90vh]">
              <div className="bg-slate-900 p-10 flex justify-between items-center relative overflow-hidden border-b border-white/5">
                 <div className="relative z-10 flex items-center gap-6">
                    <div className="w-16 h-16 bg-[#0AC4E0] rounded-2xl flex items-center justify-center text-white shadow-xl">
                       <SearchX size={32} />
                    </div>
                    <div>
                       <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Review & Sign Report</h3>
                       <p className="text-[#0AC4E0] font-bold text-[10px] uppercase tracking-widest mt-1">Authorized Audit Certification Required</p>
                    </div>
                 </div>
                 <button onClick={() => setIsPreviewOpen(false)} className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white hover:bg-rose-500 transition-all border border-white/10"><X size={28} /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-12 bg-slate-50 dark:bg-slate-950 custom-scrollbar">
                 <div className="bg-white dark:bg-slate-900 shadow-2xl rounded-[3rem] p-12 min-h-[1000px] border border-slate-100 dark:border-slate-800 space-y-12">
                    <div className="flex justify-between items-start border-b border-slate-50 dark:border-slate-800 pb-8">
                       <div className="flex items-center gap-4">
                          <img src={LOGO_URL} className="w-16 h-16 object-contain" />
                          <div>
                             <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic">Singularity Traders</h4>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Digital Audit System</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Report Context</p>
                          <p className="text-sm font-black text-slate-700 dark:text-slate-300 uppercase mt-1">{viewMode} VIEW | {selectedWarehouse}</p>
                       </div>
                    </div>

                    <div className="space-y-10">
                       <p className="text-xs font-bold text-slate-500 leading-relaxed uppercase">
                         The following report has been dynamically generated from live inventory databases. 
                         By providing a digital signature below, the user certifies that the stocks recorded 
                         are accurate and reflect the physical inventory as per the current terminal timestamp.
                       </p>
                       
                       <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                             <div>
                                <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Items in Scope</span>
                                <span className="text-lg font-black dark:text-white">{selectedProducts.length === 0 ? products.length : selectedProducts.length} Variety</span>
                             </div>
                             <div>
                                <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Time Profile</span>
                                <span className="text-lg font-black dark:text-white uppercase">{datePreset}</span>
                             </div>
                             <div>
                                <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Zone</span>
                                <span className="text-lg font-black dark:text-white uppercase">{selectedWarehouse}</span>
                             </div>
                             <div>
                                <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Stakeholders</span>
                                <span className="text-lg font-black dark:text-white uppercase">{selectedParty}</span>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="pt-20 flex flex-col md:flex-row items-end justify-between gap-12">
                       <div className="flex-1 w-full max-sm">
                          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Checked By (Authorized Signature)</label>
                          <SignaturePad 
                            onSave={setSignatureData} 
                            onClear={() => setSignatureData(null)} 
                          />
                       </div>
                       <div className="flex flex-col items-center gap-6">
                          <button 
                             onClick={() => generatePDFReport(false)}
                             disabled={!signatureData || isGeneratingPdf}
                             className="px-16 py-7 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase text-[12px] tracking-[0.4em] shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:bg-black transition-all flex items-center gap-4 disabled:opacity-30 active:scale-95"
                          >
                             {isGeneratingPdf ? <Loader2 className="animate-spin" /> : <Download size={22} />}
                             Finalize & Download Official PDF
                          </button>
                          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Encrypted Secure Export Protocol</p>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Editing Modal for Detail View */}
      {editingTransaction && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[200] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 overflow-hidden">
             <div className="bg-blue-600 text-white p-10 flex justify-between items-center">
                <div>
                  <h4 className="text-2xl font-black uppercase italic tracking-tighter">Edit Record Detail</h4>
                  <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-1">Authorized Modification System</p>
                </div>
                <button onClick={() => setEditingTransaction(null)} className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-white/20"><X size={24} /></button>
             </div>
             <form onSubmit={handleUpdate} className="p-10 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2"><Calendar size={12} /> Entry Date</label>
                    <input type="date" value={editingTransaction.date} onChange={e => setEditingTransaction({...editingTransaction, date: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2"><Scale size={12} /> Net Weight (KG)</label>
                      <input type="number" step="0.01" value={editingTransaction.weightKg} onChange={e => setEditingTransaction({...editingTransaction, weightKg: Number(e.target.value)})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2"><Box size={12} /> Cartons (CTN)</label>
                      <input type="number" value={editingTransaction.cartons} onChange={e => setEditingTransaction({...editingTransaction, cartons: Number(e.target.value)})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2"><Warehouse size={12} /> Warehouse Zone</label>
                    <select value={editingTransaction.store} onChange={e => setEditingTransaction({...editingTransaction, store: e.target.value as any})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-2xl px-6 py-4 font-black outline-none dark:text-white uppercase text-xs">
                      <option value="Store 1">Store 1</option>
                      <option value="Store 2">Store 2</option>
                      <option value="ABC Store">ABC Store</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-3xl font-black text-[12px] uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-700 transition-all flex items-center justify-center space-x-3">
                   <Save size={20} />
                   <span>Confirm Audit Changes</span>
                </button>
             </form>
          </div>
        </div>
      )}

      {/* Proof Viewer Modal */}
      {viewingProofUrl && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl z-[300] flex items-center justify-center p-4 md:p-10">
          <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 flex flex-col">
            <div className="absolute top-8 right-8 z-10">
               <button onClick={() => setViewingProofUrl(null)} className="w-14 h-14 rounded-2xl bg-black/50 text-white backdrop-blur-xl border border-white/20 flex items-center justify-center hover:bg-rose-500 transition-all"><X size={28} /></button>
            </div>
            <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-5">
               <ShieldCheck size={28} className="text-emerald-500" />
               <div>
                  <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase">Consignment Audit Proof</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Validated Digital Evidence Registry</p>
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

export default StockReport;