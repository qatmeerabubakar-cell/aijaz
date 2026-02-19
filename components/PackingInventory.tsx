import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, X, Image as ImageIcon, Package, FileDown, Loader2, Edit3, Camera, LayoutGrid } from 'lucide-react';
import { PackingProduct } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface Props {
  products: PackingProduct[];
  onAdd: (product: PackingProduct) => void;
  onEdit: (product: PackingProduct) => void;
  onDelete: (id: string) => void;
}

const PackingInventory: React.FC<Props> = ({ products, onAdd, onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<PackingProduct | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  const [name, setName] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setImage(editingProduct.imageUrl || null);
    } else {
      setName('');
      setImage(null);
    }
  }, [editingProduct]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const productData: PackingProduct = {
      id: editingProduct ? editingProduct.id : crypto.randomUUID(),
      name,
      imageUrl: image || undefined
    };

    if (editingProduct) {
      onEdit(productData);
    } else {
      onAdd(productData);
    }
    
    closeModal();
  };

  const closeModal = () => {
    setIsOpen(false);
    setEditingProduct(null);
    setName('');
    setImage(null);
  };

  const handleImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const generateCatalogPDF = async () => {
    setIsGeneratingPdf(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const now = new Date();
    
    const addHeader = (doc: jsPDF) => {
      // Header Background Accent
      doc.setFillColor(248, 250, 252);
      doc.rect(0, 0, 210, 35, 'F');

      try { 
        doc.addImage(LOGO_URL, 'PNG', 12, 10, 15, 15); 
      } catch (e) {}

      doc.setFontSize(22); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 32, 18);
      doc.setFontSize(12); doc.setTextColor(79, 70, 229); // Indigo for packing
      doc.text("PACKAGING MATERIAL MASTER CATALOG", 32, 24);
      
      // Generation Metadata (Top Right)
      doc.setFontSize(8); doc.setTextColor(150, 150, 150); doc.setFont("helvetica", "normal");
      doc.text(`DATE: ${now.toLocaleDateString()}`, 155, 18);
      doc.text(`TIME: ${now.toLocaleTimeString()}`, 155, 22);
      
      doc.setDrawColor(241, 245, 249); doc.line(12, 32, 198, 32);
    };

    const addFooter = (doc: jsPDF) => {
      const pageHeight = doc.internal.pageSize.height;
      doc.setDrawColor(241, 245, 249); doc.line(12, pageHeight - 20, 198, pageHeight - 20);
      doc.setFontSize(9); doc.setTextColor(100, 116, 139); doc.setFont("helvetica", "bold");
      doc.text("Registry Verified By: ________________________", 12, pageHeight - 12);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8);
      doc.text(`Page ${doc.getNumberOfPages()}`, 185, pageHeight - 12);
    };

    autoTable(doc, {
      head: [['S.No', 'Material Image', 'Material Identity / Description']],
      body: products.map((p, index) => [
        (index + 1).toString(),
        '', // Placeholder for image rendering
        p.name.toUpperCase()
      ]),
      startY: 42,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], fontSize: 10, fontStyle: 'bold', halign: 'center' },
      styles: { fontSize: 9, valign: 'middle', minCellHeight: 28 },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 45 }, // Material Image Column
        2: { cellWidth: 'auto', fontStyle: 'bold' }
      },
      margin: { left: 12, right: 12 },
      didDrawCell: (data) => {
        // Draw image in column 1
        if (data.section === 'body' && data.column.index === 1) {
          const product = products[data.row.index];
          if (product.imageUrl) {
            try {
              // Center image within cell: Cell width 45, image width 36, so padding (45-36)/2 = 4.5
              doc.addImage(product.imageUrl, 'JPEG', data.cell.x + 4.5, data.cell.y + 3, 36, 22);
            } catch (e) {}
          } else {
            doc.setFontSize(6);
            doc.setTextColor(200);
            doc.text("IMAGE N/A", data.cell.x + 15, data.cell.y + 15);
          }
        }
      },
      didDrawPage: (data) => { addHeader(doc); addFooter(doc); }
    });

    doc.save(`ST_Packing_Catalog_${now.toISOString().split('T')[0]}.pdf`);
    setIsGeneratingPdf(false);
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-slate-200 dark:border-white/5 pb-8">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 bg-indigo-500/10 w-fit px-3 py-1 rounded-full border border-indigo-500/20">
             <LayoutGrid size={12} className="text-indigo-600" />
             <span className="text-[8px] font-black uppercase tracking-[0.3em] text-indigo-600">Material Control</span>
          </div>
          <h3 className="text-4xl font-black bg-gradient-to-br from-slate-900 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent uppercase tracking-tighter italic leading-none">Packaging Catalog</h3>
        </div>
        <div className="flex space-x-3 w-full md:w-auto">
          <button 
            onClick={generateCatalogPDF}
            disabled={isGeneratingPdf || products.length === 0}
            className="flex-1 md:flex-none bg-slate-900 dark:bg-slate-800 text-white font-black py-3 px-6 rounded-2xl flex items-center justify-center space-x-2 shadow-lg transition-all disabled:opacity-50"
          >
            {isGeneratingPdf ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
            <span className="text-[9px] uppercase tracking-widest">Master Catalog PDF</span>
          </button>
          <button 
            onClick={() => { setEditingProduct(null); setIsOpen(true); }} 
            className="flex-1 md:flex-none bg-indigo-600 text-white font-black py-3 px-8 rounded-2xl flex items-center justify-center space-x-2 shadow-xl hover:bg-indigo-700 active:scale-95 transition-all"
          >
            <Plus size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Add New Material</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-xl shadow-[0_0_80px_rgba(0,0,0,0.3)] border border-slate-100 dark:border-white/10 animate-in zoom-in-95 duration-300 overflow-hidden flex flex-col">
            
            <div className="p-8 bg-indigo-600 text-white flex justify-between items-center">
               <div>
                  <h4 className="text-2xl font-black uppercase italic tracking-tighter leading-none">
                     {editingProduct ? 'Edit Material' : 'Add New Material'}
                  </h4>
                  <p className="text-white/60 text-[8px] font-black uppercase tracking-[0.4em] mt-2">Active Registration Session</p>
               </div>
               <button onClick={closeModal} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white hover:bg-white/20 transition-all border border-white/20">
                  <X size={20} />
               </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-8">
              <div className="flex items-center space-x-6 bg-slate-50 dark:bg-white/5 p-4 rounded-3xl border border-slate-100 dark:border-white/5">
                 <div 
                   onClick={() => fileRef.current?.click()}
                   className={`w-24 h-24 rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all overflow-hidden relative shrink-0 ${image ? 'border-indigo-500' : 'border-slate-200 dark:border-white/10 hover:border-indigo-500'}`}
                 >
                    {image ? (
                      <img src={image} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <Camera size={28} className="text-slate-300" />
                    )}
                 </div>
                 <div className="flex-1">
                    <button type="button" onClick={() => fileRef.current?.click()} className="text-[11px] font-black text-indigo-600 uppercase tracking-widest underline underline-offset-4 hover:text-indigo-700">Add Material Photo</button>
                    <p className="text-[9px] text-slate-400 mt-2 font-medium uppercase leading-tight">Recommended: High quality image for catalog clarity</p>
                    <input type="file" ref={fileRef} hidden accept="image/*" onChange={handleImg} />
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] px-1">Material Name</label>
                <div className="relative group">
                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600" size={16} />
                    <input 
                      required 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      placeholder="e.g. Export Master Carton (20kg)" 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-2xl pl-12 pr-4 py-4 font-black text-lg text-slate-900 dark:text-white outline-none focus:border-indigo-600 transition-all italic tracking-tighter" 
                    />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                 <button type="button" onClick={closeModal} className="flex-1 py-4 bg-slate-100 dark:bg-white/5 text-slate-400 font-black text-[9px] uppercase tracking-widest rounded-2xl">Cancel</button>
                 <button type="submit" className="flex-[2] bg-indigo-600 text-white font-black text-[10px] uppercase tracking-[0.3em] py-4 rounded-2xl shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all transform active:scale-[0.98] flex items-center justify-center space-x-2">
                    <Plus size={16} />
                    <span>Save Material Asset</span>
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map(p => (
          <div key={p.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-sm overflow-hidden group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
            <div className="aspect-square bg-slate-100 dark:bg-slate-950 relative overflow-hidden">
              {p.imageUrl ? (
                <img src={p.imageUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-white/5">
                  <Package size={64} strokeWidth={1} />
                </div>
              )}
              <div className="absolute top-4 right-4 flex space-x-2 translate-x-16 group-hover:translate-x-0 transition-transform duration-500">
                <button 
                  onClick={() => { setEditingProduct(p); setIsOpen(true); }}
                  className="w-10 h-10 bg-white text-indigo-600 rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-all"
                >
                  <Edit3 size={16} />
                </button>
                <button onClick={() => onDelete(p.id)} className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-all">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1 italic">Validated Asset</p>
              <h4 className="font-black text-slate-900 dark:text-white uppercase text-sm truncate italic tracking-tighter group-hover:text-indigo-600 transition-colors">{p.name}</h4>
              <div className="mt-4 flex items-center justify-between border-t border-slate-50 dark:border-white/5 pt-4">
                 <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">ID: {p.id.split('-')[0]}</span>
                 <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PackingInventory;