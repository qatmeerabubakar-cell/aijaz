import React, { useState } from 'react';
import { Plus, Trash2, Edit3, X, User, Search, Save, UserPlus, Fingerprint, FileDown, Loader2 } from 'lucide-react';
import { Party } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";

interface Props {
  parties: Party[];
  onAdd: (party: Party) => void;
  onEdit: (party: Party) => void;
  onDelete: (id: string) => void;
}

const PartyManager: React.FC<Props> = ({ parties, onAdd, onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editingParty, setEditingParty] = useState<Party | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  const [formData, setFormData] = useState<Omit<Party, 'id'>>({
    name: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingParty) {
      onEdit({ ...formData, id: editingParty.id });
    } else {
      onAdd({ ...formData, id: crypto.randomUUID() });
    }
    closeModal();
  };

  const closeModal = () => {
    setIsOpen(false);
    setEditingParty(null);
    setFormData({ name: '' });
  };

  const startEdit = (party: Party) => {
    setEditingParty(party);
    setFormData({ name: party.name });
    setIsOpen(true);
  };

  const generatePartyPDF = async () => {
    setIsGeneratingPdf(true);
    const doc = new jsPDF('p', 'mm', 'a4');
    const now = new Date();
    
    const addHeader = (doc: jsPDF) => {
      try { doc.addImage(LOGO_URL, 'PNG', 12, 10, 15, 15); } catch (e) {}
      doc.setFontSize(22); doc.setTextColor(79, 70, 229); doc.setFont("helvetica", "bold");
      doc.text("SINGULARITY TRADERS", 32, 18);
      doc.setFontSize(14); doc.setTextColor(100, 116, 139);
      doc.text("OFFICIAL STAKEHOLDER REGISTRY REPORT", 32, 25);
      
      // Right side Info
      doc.setFontSize(8); doc.setTextColor(150, 150, 150); doc.setFont("helvetica", "normal");
      doc.text(`Issued: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, 140, 18);
      
      doc.setDrawColor(241, 245, 249); doc.line(12, 32, 198, 32);
    };

    const addFooter = (doc: jsPDF) => {
      const pageHeight = doc.internal.pageSize.height;
      doc.setFontSize(10); doc.setTextColor(100, 116, 139); doc.setFont("helvetica", "bold");
      doc.text("Authorized Signature: ________________________", 12, pageHeight - 15);
      doc.setFontSize(8); doc.setFont("helvetica", "normal");
      doc.text(`Page ${doc.getNumberOfPages()}`, 185, pageHeight - 15);
    };

    addHeader(doc);

    autoTable(doc, {
      head: [['S.No', 'Registered Party / Business Name', 'Internal UUID']],
      body: parties.map((p, index) => [
        (index + 1).toString(),
        p.name.toUpperCase(),
        p.id.split('-')[0]
      ]),
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], fontSize: 10, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 5 },
      margin: { left: 12, right: 12 },
      didDrawPage: (data) => { addFooter(doc); }
    });

    doc.save(`ST_Party_Registry_${now.getTime()}.pdf`);
    setIsGeneratingPdf(false);
  };

  const filteredParties = parties.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black bg-gradient-to-br from-indigo-500 to-blue-700 bg-clip-text text-transparent uppercase italic tracking-tighter leading-none mb-2">Party Registry</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">All Supplier / Vendor / Buyer / Others</p>
        </div>
        <div className="flex space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search Name..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm font-bold outline-none shadow-sm"
            />
          </div>
          <button 
            onClick={generatePartyPDF}
            disabled={isGeneratingPdf || parties.length === 0}
            className="bg-slate-900 text-white font-black px-6 py-3 rounded-2xl flex items-center justify-center space-x-2 shadow-lg transition-all disabled:opacity-50"
          >
            {isGeneratingPdf ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
            <span className="text-[10px] uppercase tracking-widest">Registry PDF</span>
          </button>
          <button 
            onClick={() => setIsOpen(true)}
            className="bg-indigo-600 text-white font-black px-8 py-3 rounded-2xl flex items-center justify-center space-x-3 shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all"
          >
            <UserPlus size={20} />
            <span className="text-[10px] uppercase tracking-widest">Register Party</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {filteredParties.map(party => (
          <div key={party.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm p-8 group hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
               <Fingerprint size={100} />
            </div>
            
            <div className="flex justify-between items-start mb-6">
               <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800">
                  <User size={24} />
               </div>
               <div className="flex space-x-1">
                  <button onClick={() => startEdit(party)} className="p-2 text-slate-300 hover:text-indigo-500 transition-colors"><Edit3 size={16} /></button>
                  <button onClick={() => onDelete(party.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
               </div>
            </div>

            <div className="relative z-10">
               <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-1 italic">Validated Party</p>
               <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tight line-clamp-2">{party.name}</h4>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-50 dark:border-slate-800">
               <div className="flex items-center space-x-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <span>Authorized Profile</span>
               </div>
            </div>
          </div>
        ))}
        {filteredParties.length === 0 && (
          <div className="col-span-full py-20 text-center opacity-20">
             <User size={64} className="mx-auto mb-4" />
             <p className="text-sm font-black uppercase tracking-widest">Registry Empty</p>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 animate-in zoom-in-95">
            <div className="px-12 py-10 bg-indigo-600 text-white flex justify-between items-center">
              <div>
                <h4 className="text-2xl font-black uppercase italic tracking-tighter leading-none">{editingParty ? 'Edit Name' : 'Register Party'}</h4>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mt-2">Stakeholder Identity Protocol</p>
              </div>
              <button onClick={closeModal} className="p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-12 space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Party Name</label>
                <input 
                  autoFocus
                  required
                  value={formData.name}
                  onChange={e => setFormData({ name: e.target.value })}
                  placeholder="e.g. OCEAN HARVEST LTD"
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-3xl px-8 py-5 font-black text-lg outline-none focus:border-indigo-600 transition-all dark:text-white uppercase tracking-tighter"
                />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-700 transition-all transform active:scale-[0.98] flex items-center justify-center space-x-3">
                 <Save size={20} />
                 <span>Commit Entry</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartyManager;