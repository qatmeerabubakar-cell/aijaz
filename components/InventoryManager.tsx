import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  X, 
  Package, 
  Camera, 
  FileDown, 
  Loader2, 
  Edit3,
  Tag,
  Layers,
  Save,
  LayoutGrid
} from 'lucide-react';
import { Product, Category } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface InventoryManagerProps {
  products: Product[];
  onAdd: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ products, onAdd, onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Fish');
  const [variants, setVariants] = useState<string[]>(['']);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingProduct) {
      setNewName(editingProduct.name);
      setNewCategory(editingProduct.category);
      setVariants(editingProduct.variants.map(v => v.size));
      setImagePreview(editingProduct.imageUrl || null);
    } else {
      setNewName('');
      setNewCategory('Fish');
      setVariants(['']);
      setImagePreview(null);
    }
  }, [editingProduct]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddVariant = () => setVariants([...variants, '']);
  const updateVariant = (index: number, val: string) => {
    const updated = [...variants];
    updated[index] = val;
    setVariants(updated);
  };
  const removeVariantField = (index: number) => {
    if (variants.length > 1) setVariants(variants.filter((_, i) => i !== index));
  };

  const closeModal = () => {
    setIsOpen(false);
    setEditingProduct(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const productData: Product = {
      id: editingProduct ? editingProduct.id : crypto.randomUUID(),
      name: newName,
      category: newCategory,
      variants: variants
        .filter(v => v.trim() !== '')
        .map((v) => {
          const existing = editingProduct?.variants.find(oldV => oldV.size === v);
          return { id: existing ? existing.id : crypto.randomUUID(), size: v };
        }),
      imageUrl: imagePreview || undefined
    };

    if (editingProduct) onEdit(productData);
    else onAdd(productData);
    
    closeModal();
  };

  const generateCatalogPDF = async () => {
    setIsGeneratingPdf(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const now = new Date();
    
    const addHeader = (doc: jsPDF) => {
      // Background Accent for Header
      doc.setFillColor(248, 250, 252);
      doc.rect(0, 0, 210, 35, 'F');

      try { 
        doc.addImage(LOGO_URL, 'PNG', 12, 10, 15, 15); 
      } catch (e) {}

      doc.setFontSize(22); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 32, 18);
      doc.setFontSize(12); doc.setTextColor(10, 196, 224);
      doc.text("MASTER PRODUCT CATALOG REGISTRY", 32, 24);
      
      // Generation Metadata
      doc.setFontSize(8); doc.setTextColor(150, 150, 150); doc.setFont("helvetica", "normal");
      doc.text(`DATE: ${now.toLocaleDateString()}`, 155, 18);
      doc.text(`TIME: ${now.toLocaleTimeString()}`, 155, 22);
      
      doc.setDrawColor(241, 245, 249); doc.line(12, 32, 198, 32);
    };

    const addFooter = (doc: jsPDF) => {
      const pageHeight = doc.internal.pageSize.height;
      doc.setDrawColor(241, 245, 249); doc.line(12, pageHeight - 20, 198, pageHeight - 20);
      doc.setFontSize(9); doc.setTextColor(100, 116, 139); doc.setFont("helvetica", "bold");
      doc.text("Validated By Operations HQ: ________________________", 12, pageHeight - 12);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8);
      doc.text(`Page ${doc.getNumberOfPages()}`, 185, pageHeight - 12);
    };

    autoTable(doc, {
      head: [['#', 'Variety Image', 'Variety Identity / Name', 'Active Size Profiles']],
      body: products.map((p, index) => [
        (index + 1).toString(),
        '', // Placeholder for image
        p.name.toUpperCase(),
        p.variants.map(v => v.size).join(', ')
      ]),
      startY: 42,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], fontSize: 9, fontStyle: 'bold', halign: 'center' },
      styles: { fontSize: 8, valign: 'middle', minCellHeight: 25 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 35 }, // Variety Image Column
        2: { cellWidth: 70, fontStyle: 'bold' },
        3: { cellWidth: 'auto' }
      },
      margin: { left: 12, right: 12 },
      didDrawCell: (data) => {
        // Draw image in the specific column
        if (data.section === 'body' && data.column.index === 1) {
          const product = products[data.row.index];
          if (product.imageUrl) {
            try {
              // Position image within cell padding
              doc.addImage(product.imageUrl, 'JPEG', data.cell.x + 2, data.cell.y + 2, 31, 21);
            } catch (e) {
              // Silent fail for malformed images
            }
          } else {
            doc.setFontSize(6);
            doc.setTextColor(200);
            doc.text("NO IMAGE", data.cell.x + 12, data.cell.y + 13);
          }
        }
      },
      didDrawPage: (data) => { addHeader(doc); addFooter(doc); }
    });

    doc.save(`ST_Product_Catalog_${now.toISOString().split('T')[0]}.pdf`);
    setIsGeneratingPdf(false);
  };

  const categories: Category[] = ['Fish', 'Shrimp', 'Crab', 'Lobster', 'Other'];

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-slate-200 dark:border-white/5 pb-8">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 bg-blue-500/10 w-fit px-3 py-1 rounded-full border border-blue-500/20">
             <LayoutGrid size={12} className="text-blue-600" />
             <span className="text-[8px] font-black uppercase tracking-[0.3em] text-blue-600">Inventory Hub</span>
          </div>
          <h3 className="text-4xl font-black bg-gradient-to-br from-slate-900 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent uppercase tracking-tighter italic leading-none">Product Registry</h3>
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
            className="flex-1 md:flex-none bg-blue-600 text-white font-black py-3 px-8 rounded-2xl flex items-center justify-center space-x-2 shadow-xl hover:bg-blue-700 active:scale-95 transition-all"
          >
            <Plus size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Add New Product</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-xl shadow-[0_0_80px_rgba(0,0,0,0.3)] border border-slate-100 dark:border-white/10 animate-in zoom-in-95 duration-300 overflow-hidden flex flex-col">
            
            <div className="p-8 bg-blue-600 text-white flex justify-between items-center">
               <div>
                  <h4 className="text-2xl font-black uppercase italic tracking-tighter leading-none">
                     {editingProduct ? 'Edit Product' : 'Add New Product'}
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
                   onClick={() => fileInputRef.current?.click()}
                   className={`w-20 h-20 rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all overflow-hidden relative shrink-0 ${imagePreview ? 'border-blue-500' : 'border-slate-200 dark:border-white/10 hover:border-blue-500'}`}
                 >
                    {imagePreview ? (
                      <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <Camera size={24} className="text-slate-300" />
                    )}
                 </div>
                 <div className="flex-1">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[11px] font-black text-blue-600 uppercase tracking-widest underline underline-offset-4 hover:text-blue-700">Add Photo</button>
                    <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageChange} />
                 </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] px-1">Product Name</label>
                   <div className="relative group">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={16} />
                      <input 
                         required 
                         value={newName} 
                         onChange={e => setNewName(e.target.value)} 
                         placeholder="e.g. SILVER POMFRET" 
                         className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-2xl pl-12 pr-4 py-4 font-black text-lg text-slate-900 dark:text-white outline-none focus:border-blue-600 transition-all italic tracking-tighter" 
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] px-1">Category</label>
                   <div className="grid grid-cols-3 gap-2">
                      {categories.map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setNewCategory(cat)}
                          className={`py-3 rounded-xl font-black uppercase text-[8px] tracking-[0.2em] transition-all border ${
                            newCategory === cat 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg' 
                            : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/5 text-slate-400'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="space-y-2">
                   <div className="flex justify-between items-center px-1 mb-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">Available Sizes</label>
                      <button type="button" onClick={handleAddVariant} className="text-[8px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1 hover:opacity-80">
                         <Plus size={10} /> Add Size
                      </button>
                   </div>
                   
                   <div className="grid grid-cols-1 gap-2 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                      {variants.map((v, i) => (
                        <div key={i} className="flex space-x-2 animate-in slide-in-from-right-2">
                           <div className="relative flex-1">
                              <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                              <input 
                                 value={v} 
                                 required 
                                 onChange={e => updateVariant(i, e.target.value)} 
                                 placeholder="Size Profile (e.g. 10/20)" 
                                 className="w-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-xl pl-10 pr-4 py-3 text-[11px] font-black text-slate-900 dark:text-white italic outline-none focus:border-blue-600/50 transition-all" 
                              />
                           </div>
                           <button type="button" onClick={() => removeVariantField(i)} className="w-10 h-10 bg-slate-50 dark:bg-white/5 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all border border-slate-100 dark:border-white/5"><Trash2 size={14} /></button>
                        </div>
                      ))}
                   </div>
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                 <button type="button" onClick={closeModal} className="flex-1 py-4 bg-slate-100 dark:bg-white/5 text-slate-400 font-black text-[9px] uppercase tracking-widest rounded-2xl">Cancel</button>
                 <button type="submit" className="flex-[2] bg-blue-600 text-white font-black text-[10px] uppercase tracking-[0.3em] py-4 rounded-2xl shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all transform active:scale-[0.98] flex items-center justify-center space-x-2">
                    <Save size={16} />
                    <span>Save Product</span>
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-sm overflow-hidden group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
            <div className="aspect-video w-full bg-slate-50 dark:bg-slate-950 relative overflow-hidden">
              {product.imageUrl ? (
                <img src={product.imageUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt={product.name} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-100 dark:text-white/5">
                  <Package size={60} strokeWidth={1} />
                </div>
              )}
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-blue-600 text-[8px] font-black uppercase rounded-lg shadow-sm border border-white/10 tracking-widest">{product.category}</span>
              </div>
              <div className="absolute top-4 right-4 flex space-x-2 translate-x-12 group-hover:translate-x-0 transition-transform duration-500">
                <button onClick={() => { setEditingProduct(product); setIsOpen(true); }} className="w-8 h-8 bg-white text-blue-600 rounded-lg flex items-center justify-center shadow-lg hover:scale-110 transition-all"><Edit3 size={14} /></button>
                <button onClick={() => onDelete(product.id)} className="w-8 h-8 bg-rose-500 text-white rounded-lg flex items-center justify-center shadow-lg hover:scale-110 transition-all"><Trash2 size={14} /></button>
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-md font-black text-slate-900 dark:text-white uppercase italic tracking-tighter truncate group-hover:text-blue-600 transition-colors">{product.name}</h4>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {product.variants.map(v => (
                  <span key={v.id} className="bg-slate-50 dark:bg-white/5 px-2 py-0.5 rounded-md text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest italic">{v.size}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InventoryManager;