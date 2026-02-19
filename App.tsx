
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Warehouse, 
  Truck, 
  BarChart3, 
  Globe,
  X,
  LogOut,
  Menu,
  ChevronDown,
  Archive,
  ClipboardList,
  RefreshCw,
  Wind,
  Boxes,
  Cpu,
  Droplets,
  User,
  ChevronRight,
  Loader2,
  CloudLightning,
  Activity,
  Clock,
  Settings,
  Cloud,
  Database,
  Link as LinkIcon,
  KeyRound,
  ShieldAlert,
  Network,
  TrendingUp,
  Ship,
  Layers,
  FileCheck,
  FileText,
  Calculator,
  Download,
  Lightbulb,
  MapPin,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  ShieldCheck,
  Lock,
  Unlock,
  Brain,
  Camera,
  ClipboardCheck,
  BoxSelect,
  History,
  ShoppingCart,
  Zap
} from 'lucide-react';

// Import domain types from types.ts
import { 
  Product, 
  Transaction, 
  PackingProduct, 
  PackingTransaction, 
  ProcessEntry, 
  StockSummary,
  Party,
  SeafoodPurchase
} from './types.ts';

import Dashboard from './components/Dashboard.tsx';
import InventoryManager from './components/InventoryManager.tsx';
import TransactionForm from './components/TransactionForm.tsx';
import StockReport from './components/StockReport.tsx';
import PackingInventory from './components/PackingInventory.tsx';
import PackingTransactionForm from './components/PackingTransactionForm.tsx';
import PackingReport from './components/PackingReport.tsx';
import ProcessManager from './components/ProcessManager.tsx';
import ContainerPlanner from './components/ContainerPlanner.tsx';
import PackagingPlanner from './components/PackagingPlanner.tsx';
import PartyManager from './components/PartyManager.tsx';
import ContainerOptimizer from './components/ContainerOptimizer.tsx';
import SeafoodPurchaseForm from './components/SeafoodPurchaseForm.tsx';
import YieldIntelligence from './components/YieldIntelligence.tsx';

const STORAGE_KEY_PRODUCTS = 'st_traders_products';
const STORAGE_KEY_TRANS = 'st_traders_transactions';
const STORAGE_KEY_PACKING_PRODUCTS = 'st_traders_packing_products';
const STORAGE_KEY_PACKING_TRANS = 'st_traders_packing_transactions';
const STORAGE_KEY_PROCESS_ENTRIES = 'st_traders_process_entries';
const STORAGE_KEY_PARTIES = 'st_traders_parties';
const STORAGE_KEY_PURCHASES = 'st_traders_seafood_purchases';
const STORAGE_KEY_SHEET_URL = 'st_traders_sheet_url';

const LOGO_URL = "https://i.ibb.co/fzcFBZXn/Gemini-Generated-Image-joodajjoodajjood.png";
const WRITE_PROTECTION_PASSWORD = "03453058171";
const SYNC_INTERVAL_MS = 10000; // 10 Seconds

type UserRole = 'admin' | 'viewer' | null;
type ActiveTab = 'dashboard' | 'inventory' | 'inward' | 'outward' | 'reports' | 'parties' |
                 'packing-catalog' | 'packing-inward' | 'packing-outward' | 'packing-reports' |
                 'tunnel-process' | 'container-planner' | 'packaging-planner' | 
                 'container-optimizer' | 'seafood-purchase' | 'yield-intelligence';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [packingProducts, setPackingProducts] = useState<PackingProduct[]>([]);
  const [packingTransactions, setPackingTransactions] = useState<PackingTransaction[]>([]);
  const [processEntries, setProcessEntries] = useState<ProcessEntry[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [seafoodPurchases, setSeafoodPurchases] = useState<SeafoodPurchase[]>([]);
  
  const [sheetUrl, setSheetUrl] = useState<string>(localStorage.getItem(STORAGE_KEY_SHEET_URL) || '');
  const [showSyncSettings, setShowSyncSettings] = useState(false);
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [tempSheetUrl, setTempSheetUrl] = useState(sheetUrl);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true); 
  const [isSyncing, setIsSyncing] = useState(false);
  const [initialSyncDone, setInitialSyncDone] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  const [currentTime, setCurrentTime] = useState(new Date());
  const [featureIndex, setFeatureIndex] = useState(0);

  const features = [
    {
      title: "Real-time Stock Positioning",
      desc: "Instant live inventory across Store 1, 2, and ABC stores. Track variety and variant levels in real-time.",
      icon: <Layers className="text-[#0AC4E0]" size={40} />,
      visual: (
        <div className="flex gap-1 items-end h-8 mt-4">
          <div className="w-2 bg-[#0AC4E0] animate-bounce h-[60%]"></div>
          <div className="w-2 bg-white/20 h-[40%]"></div>
          <div className="w-2 bg-[#0AC4E0] animate-bounce h-[90%]" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 bg-white/20 h-[50%]"></div>
          <div className="w-2 bg-[#0AC4E0] animate-bounce h-[70%]" style={{ animationDelay: '0.4s' }}></div>
        </div>
      )
    },
    {
      title: "Strategic Container Planning",
      desc: "Advanced shipment simulation engine to create container load ideas with real-time stock sandbox deduction.",
      icon: <Ship className="text-yellow-400" size={40} />,
      visual: (
        <div className="mt-4 flex items-center space-x-2">
           <div className="px-2 py-1 bg-yellow-400 text-black text-[8px] font-black rounded-sm animate-pulse">PLAN OPTIMIZED</div>
           <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-yellow-400 w-[95%]"></div>
           </div>
        </div>
      )
    },
    {
      title: "Digital Audit Trails",
      desc: "Verify transactions with proof-of-delivery images and generate professional PDF ledger reports instantly.",
      icon: <FileCheck className="text-green-400" size={40} />,
      visual: (
        <div className="mt-4 flex space-x-2">
           <FileText size={16} className="text-green-400 animate-pulse" />
           <div className="w-24 h-4 bg-white/5 rounded border border-white/10"></div>
        </div>
      )
    },
    {
      title: "Production Pipeline",
      desc: "Live monitoring of the 'Tunnel Process'. Track bulk loads before they are finalized into master cartons.",
      icon: <Cpu className="text-purple-400" size={40} />,
      visual: (
        <div className="mt-4 relative">
           <Wind size={24} className="text-purple-400 animate-spin-slow" />
        </div>
      )
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const fTimer = setInterval(() => {
      setFeatureIndex(prev => (prev + 1) % features.length);
    }, 4500);
    return () => {
      clearInterval(timer);
      clearInterval(fTimer);
    };
  }, [features.length]);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    registries: false,
    seafood: false,
    packing: false,
    production: false,
    logistics: false,
    backup: false,
    intelligence: false
  });

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const syncTimerRef = useRef<number | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newState: Record<string, boolean> = { ...prev };
      newState[section] = !prev[section];
      return newState;
    });
  };

  const fetchAllData = useCallback(async (url: string) => {
    if (!url || !url.startsWith('https://script.google.com')) {
      setInitialSyncDone(true);
      return;
    }
    
    setIsSyncing(true);
    try {
      const cacheBuster = `t=${Date.now()}`;
      const finalUrl = url.includes('?') ? `${url}&${cacheBuster}` : `${url}?${cacheBuster}`;
      
      const response = await fetch(finalUrl, { cache: 'no-store' });
      if (!response.ok) throw new Error("Fetch failed");
      const data = await response.json();
      
      if (data.products) {
        const processedProducts = data.products.map((p: any) => ({
          ...p,
          variants: typeof p.variants === 'string' ? JSON.parse(p.variants) : p.variants
        }));
        setProducts(processedProducts);
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(processedProducts));
      }

      if (data.transactions) {
        const transactionsWithIds = data.transactions.map((t: any, i: number) => ({
          ...t,
          id: t.id || `tx-${t.date}-${t.partyName}-${t.productId}-${i}`
        }));
        setTransactions(transactionsWithIds);
        localStorage.setItem(STORAGE_KEY_TRANS, JSON.stringify(transactionsWithIds));
      }

      if (data.packingProducts) {
        setPackingProducts(data.packingProducts);
        localStorage.setItem(STORAGE_KEY_PACKING_PRODUCTS, JSON.stringify(data.packingProducts));
      }

      if (data.packingTransactions) {
        const packingWithIds = data.packingTransactions.map((t: any, i: number) => ({
          ...t,
          id: t.id || `ptx-${t.date}-${t.productId}-${i}`
        }));
        setPackingTransactions(packingWithIds);
        localStorage.setItem(STORAGE_KEY_PACKING_TRANS, JSON.stringify(packingWithIds));
      }

      if (data.processEntries) {
        setProcessEntries(data.processEntries);
        localStorage.setItem(STORAGE_KEY_PROCESS_ENTRIES, JSON.stringify(data.processEntries));
      }

      if (data.parties) {
        setParties(data.parties);
        localStorage.setItem(STORAGE_KEY_PARTIES, JSON.stringify(data.parties));
      }

      if (data.seafoodPurchases) {
        setSeafoodPurchases(data.seafoodPurchases);
        localStorage.setItem(STORAGE_KEY_PURCHASES, JSON.stringify(data.seafoodPurchases));
      }
      
      setSyncStatus('success');
      setInitialSyncDone(true);
    } catch (e) {
      console.error("Fetch Error:", e);
      setSyncStatus('error');
      setInitialSyncDone(true);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (sheetUrl && initialSyncDone && userRole) {
      syncTimerRef.current = window.setInterval(() => {
        fetchAllData(sheetUrl);
      }, SYNC_INTERVAL_MS);
    }
    return () => {
      if (syncTimerRef.current) window.clearInterval(syncTimerRef.current);
    };
  }, [sheetUrl, initialSyncDone, userRole, fetchAllData]);

  useEffect(() => {
    const localProds = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    const localTrans = JSON.parse(localStorage.getItem(STORAGE_KEY_TRANS) || '[]');
    const localPackProds = JSON.parse(localStorage.getItem(STORAGE_KEY_PACKING_PRODUCTS) || '[]');
    const localPackTrans = JSON.parse(localStorage.getItem(STORAGE_KEY_PACKING_TRANS) || '[]');
    const localProcess = JSON.parse(localStorage.getItem(STORAGE_KEY_PROCESS_ENTRIES) || '[]');
    const localParties = JSON.parse(localStorage.getItem(STORAGE_KEY_PARTIES) || '[]');
    const localPurchases = JSON.parse(localStorage.getItem(STORAGE_KEY_PURCHASES) || '[]');
    
    if (localProds.length) setProducts(localProds);
    if (localTrans.length) setTransactions(localTrans);
    if (localPackProds.length) setPackingProducts(localPackProds);
    if (localPackTrans.length) setPackingTransactions(localPackTrans);
    if (localProcess.length) setProcessEntries(localProcess);
    if (localParties.length) setParties(localParties);
    if (localPurchases.length) setSeafoodPurchases(localPurchases);

    if (sheetUrl && userRole) {
      fetchAllData(sheetUrl);
    } else if (!sheetUrl) {
      setInitialSyncDone(true);
    }
  }, [sheetUrl, fetchAllData, userRole]);

  useEffect(() => { localStorage.setItem(STORAGE_KEY_SHEET_URL, sheetUrl); }, [sheetUrl]);

  const stockData = useMemo(() => {
    const summaryMap: Record<string, StockSummary> = {};
    const STORES = ['Store 1', 'Store 2', 'ABC Store'];
    products.forEach(p => p.variants.forEach(v => STORES.forEach(store => {
      const key = `${p.id}-${v.id}-${store}`;
      summaryMap[key] = { productId: p.id, productName: p.name, category: p.category, variantId: v.id, size: v.size, store, totalWeight: 0, totalCartons: 0 };
    })));
    transactions.forEach(t => {
      const key = `${t.productId}-${t.variantId}-${t.store}`;
      if (summaryMap[key]) {
        const weight = Number(t.weightKg) || 0;
        const cartons = Number(t.cartons) || 0;
        if (t.type === 'INWARD') { summaryMap[key].totalWeight += weight; summaryMap[key].totalCartons += cartons; }
        else { summaryMap[key].totalWeight -= weight; summaryMap[key].totalCartons -= cartons; }
      }
    });
    return Object.values(summaryMap);
  }, [products, transactions]);

  const checkWriteAccess = (): boolean => {
    if (userRole === 'admin') return true;
    const pwd = prompt("Security check! Please enter write authorization password to perform this action:");
    if (pwd === WRITE_PROTECTION_PASSWORD) return true;
    alert("Unauthorized! Incorrect password.");
    return false;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (loginUsername === 'aijaz' && loginPassword === '2526') { setUserRole('admin'); }
    else if (loginUsername === 'st' && loginPassword === '5050') { setUserRole('viewer'); setActiveTab('dashboard'); }
    else { setLoginError('System Access Revoked: Invalid Identity Protocol'); }
  };

  const handleLogout = () => {
    setUserRole(null);
    setActiveTab('dashboard');
    setInitialSyncDone(false); // Force re-sync on next login
    setIsSidebarOpen(false);
  };

  const pushToCloud = async (sheetName: string, action: 'APPEND' | 'OVERWRITE' | 'DELETE', data: any[]) => {
    if (!sheetUrl) return;
    try {
      await fetch(sheetUrl, { 
        method: 'POST', 
        mode: 'no-cors', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheetName, action, data }) 
      });
      setTimeout(() => fetchAllData(sheetUrl), 1500);
    } catch (e) { 
      console.error("Cloud push failed", e); 
    }
  };

  const addTransactions = async (ts: Transaction[]) => { 
    if (!checkWriteAccess()) return Promise.reject("Unauthorized");
    const updated = [...transactions, ...ts];
    setTransactions(updated);
    localStorage.setItem(STORAGE_KEY_TRANS, JSON.stringify(updated));
    await pushToCloud("Seafood_Transactions", "APPEND", ts);
  };

  const updateProducts = (newProducts: Product[]) => {
    if (!checkWriteAccess()) return;
    setProducts(newProducts);
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(newProducts));
    const payload = newProducts.map(p => ({ ...p, variants: JSON.stringify(p.variants) }));
    pushToCloud("Seafood_Catalog", "OVERWRITE", payload);
  };

  const addSeafoodPurchase = async (purchase: SeafoodPurchase) => {
    if (!checkWriteAccess()) return;
    
    // 1. Add to purchases
    const updatedPurchases = [...seafoodPurchases, purchase];
    setSeafoodPurchases(updatedPurchases);
    localStorage.setItem(STORAGE_KEY_PURCHASES, JSON.stringify(updatedPurchases));
    pushToCloud("Seafood_Purchases", "APPEND", [purchase]);

    // 2. Extract size name for remarks
    const product = products.find(p => p.id === purchase.productId);
    const variant = product?.variants.find(v => v.id === purchase.variantId);
    const sizeName = variant?.size || 'Unknown';

    // 3. Duplicate to Tunnel / In Process with completely independent UUID
    const processEntry: ProcessEntry = {
      id: crypto.randomUUID(), // Break ID link for independence
      date: purchase.date,
      productId: purchase.productId,
      weightKg: purchase.weightKg,
      status: 'PROCESSING',
      remarks: `Procured: ${purchase.supplierName} | Size: ${sizeName}`
    };
    const updatedProcess = [...processEntries, processEntry];
    setProcessEntries(updatedProcess);
    localStorage.setItem(STORAGE_KEY_PROCESS_ENTRIES, JSON.stringify(updatedProcess));
    pushToCloud("Tunnel_Process", "APPEND", [processEntry]);
  };

  const addPackingTransactions = async (t: PackingTransaction) => { 
    if (!checkWriteAccess()) return;
    const updated = [...packingTransactions, t];
    setPackingTransactions(updated);
    localStorage.setItem(STORAGE_KEY_PACKING_TRANS, JSON.stringify(updated));
    await pushToCloud("Packing_Transactions", "APPEND", [t]);
  };

  const handleUpdatePackingTransaction = (t: PackingTransaction) => {
    if (!checkWriteAccess()) return;
    const updated = packingTransactions.map(tx => tx.id === t.id ? t : tx);
    setPackingTransactions(updated);
    localStorage.setItem(STORAGE_KEY_PACKING_TRANS, JSON.stringify(updated));
    pushToCloud("Packing_Transactions", "OVERWRITE", updated);
  };

  const handleDeletePackingTransaction = (id: string) => {
    if (!checkWriteAccess()) return;
    const updated = packingTransactions.filter(tx => tx.id !== id);
    setPackingTransactions(updated);
    localStorage.setItem(STORAGE_KEY_PACKING_TRANS, JSON.stringify(updated));
    pushToCloud("Packing_Transactions", "OVERWRITE", updated);
  };

  const updatePackingProducts = (newProducts: PackingProduct[]) => {
    if (!checkWriteAccess()) return;
    setPackingProducts(newProducts);
    localStorage.setItem(STORAGE_KEY_PACKING_PRODUCTS, JSON.stringify(newProducts));
    pushToCloud("Packing_Catalog", "OVERWRITE", newProducts);
  };

  const syncProcessEntries = (entries: ProcessEntry[]) => {
    if (!checkWriteAccess()) return;
    setProcessEntries(entries);
    localStorage.setItem(STORAGE_KEY_PROCESS_ENTRIES, JSON.stringify(entries));
    pushToCloud("Tunnel_Process", "OVERWRITE", entries);
  };

  const updateParties = (newParties: Party[]) => {
    if (!checkWriteAccess()) return;
    setParties(newParties);
    localStorage.setItem(STORAGE_KEY_PARTIES, JSON.stringify(newParties));
    pushToCloud("Parties_Registry", "OVERWRITE", newParties);
  };

  const handleUpdateTransaction = (t: Transaction) => {
    if (!checkWriteAccess()) return;
    const updated = transactions.map(tx => tx.id === t.id ? t : tx);
    setTransactions(updated);
    localStorage.setItem(STORAGE_KEY_TRANS, JSON.stringify(updated));
    pushToCloud("Seafood_Transactions", "OVERWRITE", updated);
  };

  const handleDeleteTransaction = (id: string) => {
    if (!checkWriteAccess()) return;
    const updated = transactions.filter(tx => tx.id !== id);
    setTransactions(updated);
    localStorage.setItem(STORAGE_KEY_TRANS, JSON.stringify(updated));
    pushToCloud("Seafood_Transactions", "OVERWRITE", updated);
  };

  const handleSaveSheetUrl = () => {
    setSheetUrl(tempSheetUrl);
    setShowSyncSettings(false);
    setIsEditingUrl(false);
    if (userRole) fetchAllData(tempSheetUrl);
  };

  const exportToCsv = (filename: string, rows: string[][]) => {
    const processRow = (row: string[]) => {
      return row.map(val => {
        let cell = val === null || val === undefined ? '' : val.toString();
        cell = cell.replace(/"/g, '""');
        if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
        return cell;
      }).join(',');
    };

    const csvContent = rows.map(processRow).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleBackupDownload = () => {
    const now = new Date();
    const timestampStr = `Backup Generated On: ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}`;

    const seafoodHeaders = ['Date', 'Party/Client', 'Warehouse Store', 'Size Profile', 'Action Type', 'Weight (KG)', 'Cartons'];
    const seafoodRows: string[][] = [
      ['LifeTime Stock Detail Of SeadFood'],
      [timestampStr],
      [''], 
      seafoodHeaders
    ];

    products.forEach(p => {
      const pTrans = transactions.filter(t => t.productId === p.id);
      if (pTrans.length > 0) {
        seafoodRows.push(['', '', '', '', '', '', '']); 
        seafoodRows.push([`--- VARIETY: ${p.name.toUpperCase()} ---`, '', '', '', '', '', '']);
        pTrans.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).forEach(t => {
          const variant = p.variants.find(v => v.id === t.variantId);
          seafoodRows.push([
            t.date,
            t.partyName,
            t.store,
            variant?.size || 'N/A',
            t.type,
            t.weightKg.toString(),
            t.cartons.toString()
          ]);
        });
      }
    });
    exportToCsv("LifeTime_Stock_Detail_Of_SeadFood.csv", seafoodRows);

    const packingHeaders = ['Date', 'Source/Reference', 'Warehouse Zone', 'Flow Type', 'Quantity'];
    const packingRows: string[][] = [
      ['LifeTime Stock Detail Of PAcking Matrial'],
      [timestampStr],
      [''], 
      packingHeaders
    ];

    packingProducts.forEach(p => {
      const pTrans = packingTransactions.filter(t => t.productId === p.id);
      if (pTrans.length > 0) {
        packingRows.push(['', '', '', '', '']); 
        packingRows.push([`--- MATERIAL: ${p.name.toUpperCase()} ---`, '', '', '', '']);
        pTrans.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).forEach(t => {
          packingRows.push([
            t.date,
            t.source,
            t.store,
            t.type,
            t.qty.toString()
          ]);
        });
      }
    });
    setTimeout(() => exportToCsv("LifeTime_Stock_Detail_Of_Packing_Material.csv", packingRows), 500);
  };

  const NavItem = ({ tab, icon: Icon, label, color = "cyan", active, index }: { tab: ActiveTab, icon: any, label: string, color?: "cyan" | "indigo" | "amber" | "rose", active?: boolean, index: number }) => {
    const activeColors = {
      cyan: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)]',
      indigo: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.15)]',
      amber: 'bg-amber-500/10 text-amber-600 border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.15)]',
      rose: 'bg-rose-500/10 text-rose-600 border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.15)]',
    };

    return (
      <button 
        onClick={() => { setActiveTab(tab); setIsSidebarOpen(false); if(tab === 'dashboard') setIsSidebarVisible(false); }} 
        style={{ animationDelay: `${index * 50}ms` }}
        className={`group relative flex items-center space-x-3 w-full px-4 py-2.5 rounded-2xl transition-all duration-300 border border-transparent font-bold text-[11px] uppercase tracking-wider animate-in slide-in-from-left-4 fade-in ${active ? activeColors[color as keyof typeof activeColors] : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
      >
        {active && <div className={`absolute -left-1 top-2 bottom-2 w-1 rounded-full ${color === 'cyan' ? 'bg-cyan-500' : color === 'indigo' ? 'bg-indigo-500' : color === 'rose' ? 'bg-rose-500' : 'bg-amber-500'}`}></div>}
        <Icon size={14} className={`${active ? (color === 'cyan' ? 'text-cyan-500' : color === 'indigo' ? 'text-indigo-500' : color === 'rose' ? 'text-rose-500' : 'text-amber-500') : 'text-slate-400 transition-colors duration-300'}`} />
        <span className={`flex-1 text-left transition-colors duration-300 ${active ? 'font-black' : 'font-semibold'}`}>{label}</span>
      </button>
    );
  };

  const SectionHeader = ({ id, label, icon: Icon, colorClass, isExpanded, closedBg, openBg }: { id: string, label: string, icon: any, colorClass: string, isExpanded: boolean, closedBg: string, openBg: string }) => (
    <button 
      onClick={() => toggleSection(id)}
      style={{ backgroundColor: isExpanded ? openBg : closedBg }}
      className={`group flex items-center justify-between w-full px-4 py-3 rounded-2xl transition-all duration-500 shadow-sm border border-black/5 mb-1 ${isExpanded ? 'shadow-lg translate-y-[-2px]' : 'hover:brightness-95'}`}
    >
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-xl transition-all duration-700 shadow-md border border-white/20 group-hover:scale-110 ${isExpanded ? 'bg-white/20 rotate-0' : 'bg-white'}`}>
          <Icon size={16} className={`${isExpanded ? 'text-white' : colorClass} transition-transform duration-500 ${isExpanded ? 'scale-110' : ''}`} />
        </div>
        <div className="flex flex-col items-start">
          <span className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${isExpanded ? 'text-white' : 'text-slate-800'}`}>{label}</span>
        </div>
      </div>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-700 ${isExpanded ? 'rotate-180 bg-white/20 text-white' : 'bg-white/40 text-slate-400'}`}>
        <ChevronDown size={12} />
      </div>
    </button>
  );

  // --- LOGIN SCREEN ---
  if (!userRole) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-slate-50 selection:bg-[#0AC4E0] selection:text-white">
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,1) 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
        <div className="relative w-full max-w-6xl animate-in fade-in zoom-in-95 duration-1000 flex flex-col md:flex-row bg-white rounded-[3rem] shadow-[0_60px_120px_rgba(0,0,0,0.12)] overflow-hidden border border-slate-100">
          <div className="w-full md:w-1/2 bg-slate-950 p-12 lg:p-20 flex flex-col justify-between relative overflow-hidden text-white">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute bottom-0 right-0 w-full h-full bg-gradient-to-t from-[#0AC4E0]/40 to-transparent"></div>
              <Network className="absolute -top-20 -right-20 text-white/5 animate-spin-slow" size={400} />
            </div>
            <div className="relative z-10">
               <div className="flex items-center space-x-4 mb-16">
                  <div className="w-16 h-16 bg-white p-3.5 rounded-2xl border-4 border-slate-900 shadow-2xl transition-transform hover:scale-110">
                    <img src={LOGO_URL} alt="ST Logo" className="w-full h-full object-contain" />
                  </div>
                  <div>
                     <h1 className="text-2xl font-black uppercase italic tracking-tighter leading-none">Singularity<br/><span className="text-[#0AC4E0]">Traders</span></h1>
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Intelligence Stock Pro</p>
                  </div>
               </div>
               <div className="space-y-12 min-h-[320px]">
                 <div className="inline-flex items-center space-x-3 px-5 py-2.5 bg-white/5 rounded-full border border-white/10 backdrop-blur-xl">
                    <TrendingUp size={16} className="text-[#0AC4E0] animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400">Core Business Highlights</span>
                 </div>
                 <div className="relative">
                   {features.map((f, i) => (
                     <div key={i} className={`transition-all duration-1000 absolute inset-x-0 ${featureIndex === i ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12 pointer-events-none'}`}>
                       <div className="flex items-start space-x-6">
                          <div className="p-4 bg-white/5 rounded-3xl border border-white/10 shadow-inner">{f.icon}</div>
                          <div>
                            <h2 className="text-3xl lg:text-4xl font-black uppercase italic tracking-tighter leading-tight mb-4">{f.title}</h2>
                            <p className="text-slate-400 text-base font-medium leading-relaxed max-w-sm">{f.desc}</p>
                            {f.visual}
                          </div>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
            </div>
            <div className="relative z-10 pt-20 flex items-center justify-between border-t border-white/5">
               <div className="flex space-x-3">
                  {features.map((_, i) => (
                    <button key={i} onClick={() => setFeatureIndex(i)} className={`h-1.5 rounded-full transition-all duration-700 ${featureIndex === i ? 'w-16 bg-[#0AC4E0]' : 'w-3 bg-white/10 hover:bg-white/30'}`}></button>
                  ))}
               </div>
               <div className="flex items-center space-x-2">
                  <Activity size={12} className="text-green-500 animate-pulse" />
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">System Live: Global Sync</span>
               </div>
            </div>
          </div>
          <div className="w-full md:w-1/2 p-12 lg:p-24 bg-white flex flex-col justify-center relative">
            <div className="max-w-sm mx-auto w-full">
              <div className="mb-12">
                 <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Terminal Auth</h3>
                 <div className="flex items-center space-x-2 mt-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#0AC4E0] animate-ping"></div>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Authorized Access Only</p>
                 </div>
              </div>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-5">
                  <div className="group space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] px-1">Access Protocol ID</label>
                    <div className="relative">
                       <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#0AC4E0] transition-colors"><User size={20} /></div>
                       <input type="text" value={loginUsername} onChange={e => setLoginUsername(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl pl-16 pr-6 py-5 font-bold outline-none focus:border-[#0AC4E0] focus:ring-8 focus:ring-[#0AC4E0]/5 transition-all text-slate-900 placeholder:text-slate-200" placeholder="Terminal Identity" />
                    </div>
                  </div>
                  <div className="group space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] px-1">Secure Keyphrase</label>
                    <div className="relative">
                       <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#0AC4E0] transition-colors"><KeyRound size={20} /></div>
                       <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl pl-16 pr-6 py-5 font-bold outline-none focus:border-[#0AC4E0] focus:ring-8 focus:ring-[#0AC4E0]/5 transition-all text-slate-900 placeholder:text-slate-200" placeholder="••••••••" />
                    </div>
                  </div>
                </div>
                {loginError && (
                  <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-xl flex items-center space-x-4 animate-in slide-in-from-top-2">
                     <ShieldAlert className="text-rose-500" size={24} />
                     <p className="text-[10px] font-black text-rose-700 uppercase tracking-widest">{loginError}</p>
                  </div>
                )}
                <button type="submit" className="w-full bg-slate-900 text-white font-black py-6 rounded-3xl shadow-2xl hover:bg-black transition-all transform active:scale-[0.98] uppercase text-[11px] tracking-[0.4em] flex items-center justify-center space-x-4 group">
                  <span>Authorize Entrance</span>
                  <ChevronRight size={18} className="group-hover:translate-x-2 transition-transform" />
                </button>
                <div className="pt-12 border-t border-slate-50 space-y-4">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 text-slate-400">
                        <Clock size={14} />
                        <span className="text-[9px] font-black uppercase tracking-widest tabular-nums">{currentTime.toLocaleTimeString()} PKT</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Network Verified</span>
                      </div>
                   </div>
                   <p className="text-[8px] font-black text-slate-300 uppercase text-center tracking-[0.5em] pt-4">© 2026 • All rights reserved by Ejaz</p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SECONDARY LOADER FOR SYNC
  if (sheetUrl && !initialSyncDone) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8">
        <div className="relative">
          <div className="absolute inset-0 bg-cyan-500 blur-3xl opacity-20 animate-pulse"></div>
          <div className="relative bg-white/5 backdrop-blur-3xl p-12 rounded-[4rem] border border-white/10 flex flex-col items-center">
            <Loader2 size={64} className="text-[#0AC4E0] animate-spin mb-8" />
            <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-2">Master Operations Sync</h2>
            <div className="flex items-center space-x-2 text-cyan-400">
               <CloudLightning size={16} />
               <p className="text-[10px] font-black uppercase tracking-[0.5em]">Establishing Global Data Stream...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen font-sans bg-slate-50 text-slate-900">
      {/* MOBILE BACKDROP */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[55] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      <aside className={`w-80 bg-white border-r border-slate-100 shadow-[25px_0_60px_rgba(0,0,0,0.03)] flex flex-col fixed h-full z-[60] transition-transform duration-500 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} ${!isSidebarVisible ? 'lg:-translate-x-full' : ''}`}>
          <div className="p-8 pb-2">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="relative group">
                  <div className="absolute inset-0 bg-cyan-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                  <div className="relative w-12 h-12 bg-slate-50 rounded-2xl p-2.5 border border-slate-100 shadow-xl transition-all duration-1000 group-hover:rotate-[360deg] group-hover:scale-110">
                    <img src={LOGO_URL} className="w-full h-full object-contain" alt="Logo" />
                  </div>
                </div>
                <div className="overflow-hidden">
                  <h1 className="text-md font-black bg-gradient-to-br from-slate-900 to-slate-500 bg-clip-text text-transparent leading-tight mb-0.5 italic">SINGULARITY</h1>
                  <p className="text-[8px] text-[#0AC4E0] font-black uppercase tracking-[0.45em]">Master Control</p>
                </div>
              </div>
              
              {/* DESKTOP CLOSE */}
              <button 
                onClick={() => setIsSidebarVisible(false)} 
                className="hidden lg:flex p-1.5 text-slate-300 hover:text-slate-600 transition-colors"
                title="Hide Sidebar"
              >
                <PanelLeftClose size={18} />
              </button>
              
              {/* MOBILE CLOSE */}
              <button 
                onClick={() => setIsSidebarOpen(false)} 
                className="lg:hidden p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-rose-500 transition-all"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100/50 backdrop-blur-md shadow-inner transition-all hover:bg-slate-100/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {isSyncing ? (
                    <RefreshCw size={12} className="text-[#0AC4E0] animate-spin" />
                  ) : (
                    <div className={`w-2 h-2 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.4)] ${syncStatus === 'success' ? 'bg-green-500 animate-pulse' : 'bg-rose-500 shadow-rose-500/40'}`}></div>
                  )}
                  <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${isSyncing ? 'text-[#0AC4E0]' : syncStatus === 'success' ? 'text-slate-600' : 'text-rose-600'}`}>
                    {isSyncing ? 'Syncing...' : syncStatus === 'success' ? 'System Live' : 'Fault Alert'}
                  </span>
                </div>
                <div className="flex items-center space-x-1.5 px-2 py-0.5 bg-white rounded-lg border border-slate-100 shadow-sm">
                  <Activity size={10} className="text-[#0AC4E0] animate-pulse" />
                  <span className="text-[8px] font-black text-slate-400">HQ</span>
                </div>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-5 mt-4 space-y-2.5 overflow-y-auto custom-scrollbar-sidebar pb-10">
            <button 
              onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); if (window.innerWidth < 1024) setIsSidebarOpen(false); }} 
              className={`group flex items-center space-x-4 w-full px-5 py-4 rounded-[1.8rem] transition-all duration-700 mb-4 ${activeTab === 'dashboard' ? 'bg-slate-900 text-white shadow-[0_15px_30px_rgba(0,0,0,0.15)] scale-[1.02] translate-x-1.5' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <div className={`p-2.5 rounded-xl transition-all duration-700 ${activeTab === 'dashboard' ? 'bg-white/10 rotate-12' : 'bg-slate-50 group-hover:bg-white'}`}>
                <LayoutDashboard size={16} className={activeTab === 'dashboard' ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'} />
              </div>
              <span className={`text-[12px] font-black uppercase tracking-[0.2em] ${activeTab === 'dashboard' ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`}>Executive View</span>
            </button>

            <div className="pt-2 space-y-2.5">
              <div className="space-y-1">
                <SectionHeader id="registries" label="Master Registries" icon={ShieldCheck} colorClass="text-indigo-600" isExpanded={expandedSections.registries} closedBg="#EEF2FF" openBg="#4F46E5" />
                <div className={`transition-all duration-700 ease-in-out overflow-hidden px-1 ${expandedSections.registries ? 'max-h-[300px] opacity-100 mt-1 pb-2' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                  <div className="pl-6 space-y-1 py-0.5 relative">
                    <NavItem tab="inventory" icon={Package} label="Product Catalog" color="indigo" active={activeTab === 'inventory'} index={0} />
                    <NavItem tab="parties" icon={Users} label="Party Registry" color="indigo" active={activeTab === 'parties'} index={1} />
                    <NavItem tab="packing-catalog" icon={Package} label="Packing Catalog" color="indigo" active={activeTab === 'packing-catalog'} index={2} />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <SectionHeader id="seafood" label="Seafood Stock" icon={Droplets} colorClass="text-cyan-500" isExpanded={expandedSections.seafood} closedBg="#ECFEFF" openBg="#0891B2" />
                <div className={`transition-all duration-700 ease-in-out overflow-hidden px-1 ${expandedSections.seafood ? 'max-h-[400px] opacity-100 mt-1 pb-2' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                  <div className="pl-6 space-y-1 py-0.5 relative">
                    <NavItem tab="seafood-purchase" icon={ShoppingCart} label="Purchase Entry" color="indigo" active={activeTab === 'seafood-purchase'} index={-1} />
                    <NavItem tab="inward" icon={Warehouse} label="Stock Inward" color="cyan" active={activeTab === 'inward'} index={0} />
                    <NavItem tab="outward" icon={Truck} label="Stock Outward" color="cyan" active={activeTab === 'outward'} index={1} />
                    <NavItem tab="reports" icon={BarChart3} label="Live Stock" color="cyan" active={activeTab === 'reports'} index={2} />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <SectionHeader id="packing" label="Packaging Control" icon={Boxes} colorClass="text-indigo-500" isExpanded={expandedSections.packing} closedBg="#F5F3FF" openBg="#7C3AED" />
                <div className={`transition-all duration-700 ease-in-out overflow-hidden px-1 ${expandedSections.packing ? 'max-h-[400px] opacity-100 mt-1 pb-2' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                  <div className="pl-6 space-y-1 py-0.5 relative">
                    <NavItem tab="packing-inward" icon={Warehouse} label="Purchase Entry" color="indigo" active={activeTab === 'packing-inward'} index={0} />
                    <NavItem tab="packing-outward" icon={ClipboardList} label="Usage Entry" color="indigo" active={activeTab === 'packing-outward'} index={1} />
                    <NavItem tab="packing-reports" icon={BarChart3} label="Live Stock" color="indigo" active={activeTab === 'packing-reports'} index={2} />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <SectionHeader id="production" label="Production In Process" icon={Wind} colorClass="text-amber-500" isExpanded={expandedSections.production} closedBg="#FFFBEB" openBg="#D97706" />
                <div className={`transition-all duration-700 ease-in-out overflow-hidden px-1 ${expandedSections.production ? 'max-h-[200px] opacity-100 mt-1 pb-2' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                  <div className="pl-6 space-y-1 py-0.5 relative">
                    <NavItem tab="tunnel-process" icon={Cpu} label="Tunnel Queue" color="amber" active={activeTab === 'tunnel-process'} index={0} />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <SectionHeader id="intelligence" label="Yield Intelligence" icon={Brain} colorClass="text-blue-600" isExpanded={expandedSections.intelligence} closedBg="#E0F2FE" openBg="#2563EB" />
                <div className={`transition-all duration-700 ease-in-out overflow-hidden px-1 ${expandedSections.intelligence ? 'max-h-[200px] opacity-100 mt-1 pb-2' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                  <div className="pl-6 space-y-1 py-0.5 relative">
                    <NavItem tab="yield-intelligence" icon={Zap} label="Production Efficiency" color="indigo" active={activeTab === 'yield-intelligence'} index={0} />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <SectionHeader id="logistics" label="Smart Planning" icon={Calculator} colorClass="text-slate-900" isExpanded={expandedSections.logistics} closedBg="#FEF9C3" openBg="#EAB308" />
                <div className={`transition-all duration-700 ease-in-out overflow-hidden px-1 ${expandedSections.logistics ? 'max-h-[300px] opacity-100 mt-1 pb-2' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                  <div className="pl-6 space-y-1 py-0.5 relative">
                    <NavItem tab="container-planner" icon={Calculator} label="Export Planner" color="rose" active={activeTab === 'container-planner'} index={0} />
                    <NavItem tab="packaging-planner" icon={Lightbulb} label="Packaging Strategy" color="rose" active={activeTab === 'packaging-planner'} index={1} />
                    <NavItem tab="container-optimizer" icon={BoxSelect} label="Get Capacity Idea" color="rose" active={activeTab === 'container-optimizer'} index={2} />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <SectionHeader id="backup" label="Backup" icon={Database} colorClass="text-slate-600" isExpanded={expandedSections.backup} closedBg="#F8FAFC" openBg="#475569" />
                <div className={`transition-all duration-700 ease-in-out overflow-hidden px-1 ${expandedSections.backup ? 'max-h-[200px] opacity-100 mt-1 pb-2' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                  <div className="pl-6 space-y-1 py-0.5 relative">
                     <button onClick={handleBackupDownload} className="group relative flex items-center space-x-3 w-full px-4 py-2 rounded-2xl transition-all duration-500 border border-transparent font-black text-[11px] uppercase tracking-wider text-slate-500 hover:bg-slate-50 hover:text-slate-900">
                       <Download size={14} className="text-slate-400" />
                       <span className="flex-1 text-left">Security Backup</span>
                       <ChevronRight size={10} className="opacity-0 transition-opacity" />
                     </button>
                  </div>
                </div>
              </div>
            </div>
          </nav>

          <div className="px-5 py-4 border-t border-slate-50 bg-slate-50/20">
             <button onClick={() => { setTempSheetUrl(sheetUrl); setShowSyncSettings(true); setIsEditingUrl(false); }} className="w-full flex items-center justify-between px-5 py-3.5 bg-white hover:bg-white rounded-[1.5rem] transition-all duration-500 group border border-slate-100 hover:border-[#0AC4E0]/40 shadow-sm hover:shadow-xl hover:-translate-y-0.5">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-[#0AC4E0]/10 transition-colors">
                    <Cloud size={16} className="text-slate-400 group-hover:text-[#0AC4E0] transition-colors" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 group-hover:text-slate-900">Database Link</span>
                </div>
                <Settings size={12} className="text-slate-300 group-hover:rotate-180 group-hover:text-[#0AC4E0] transition-all duration-700" />
             </button>
          </div>

          <div className="p-5 pt-0">
            <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2.5 px-5 py-4 rounded-[1.8rem] bg-rose-50/50 text-rose-500 font-black text-[10px] uppercase tracking-[0.25em] transition-all duration-700 hover:bg-rose-500 hover:text-white hover:shadow-[0_15px_30px_rgba(244,63,94,0.2)] hover:scale-[1.01]">
              <LogOut size={16} className="transition-transform duration-500 group-hover:-translate-x-1" />
              <span>Terminate Session</span>
            </button>
          </div>
      </aside>

      <main className={`flex-1 transition-all duration-700 relative overflow-x-hidden ${isSidebarVisible && userRole ? 'lg:ml-80' : 'ml-0'}`}>
        {/* DESKTOP RESTORE SIDEBAR BUTTON */}
        {!isSidebarVisible && userRole && (
          <div className="fixed top-6 left-6 z-[60] hidden lg:flex items-center space-x-3">
             <button 
               onClick={() => setIsSidebarVisible(true)} 
               className="p-4 bg-slate-900 text-white shadow-2xl rounded-3xl hover:bg-black transition-all transform hover:scale-110 active:scale-95 flex items-center gap-2 group"
             >
                <PanelLeftOpen size={20} />
                <span className="text-[10px] font-black uppercase tracking-widest hidden group-hover:block pr-2">Restore Menu</span>
             </button>
          </div>
        )}

        {/* MOBILE MENU TRIGGER BUTTON */}
        {!isSidebarOpen && userRole && (
          <div className="lg:hidden fixed top-5 left-5 z-[60]">
             <button 
                onClick={() => setIsSidebarOpen(true)} 
                className="p-4 bg-white shadow-2xl rounded-[1.8rem] text-[#0AC4E0] border border-slate-100 active:scale-95 transition-all hover:bg-slate-50 flex items-center justify-center"
             >
                <Menu size={24} />
             </button>
          </div>
        )}

        <div className={`flex-1 p-6 md:p-12 transition-all duration-700 ${(!isSidebarVisible && window.innerWidth >= 1024) ? 'pt-24' : (window.innerWidth < 1024 ? 'pt-28' : 'pt-12')}`}>
          <div key={activeTab} className="animate-in fade-in slide-in-from-bottom-12 duration-1000 fill-mode-both">
            {activeTab === 'dashboard' && <Dashboard products={products} transactions={transactions} stock={stockData} processEntries={processEntries} seafoodPurchases={seafoodPurchases} onNavigate={(tab) => { setActiveTab(tab); if (window.innerWidth >= 1024) setIsSidebarVisible(true); }} />}
            {activeTab === 'inventory' && <InventoryManager products={products} onAdd={p => updateProducts([...products, p])} onEdit={p => updateProducts(products.map(oldP => oldP.id === p.id ? p : oldP))} onDelete={id => updateProducts(products.filter(p => p.id !== id))} />}
            {activeTab === 'parties' && <PartyManager parties={parties} onAdd={p => updateParties([...parties, p])} onEdit={p => updateParties(parties.map(oldP => oldP.id === p.id ? p : oldP))} onDelete={id => updateParties(parties.filter(p => p.id !== id))} />}
            {activeTab === 'seafood-purchase' && <SeafoodPurchaseForm products={products} parties={parties} onSave={addSeafoodPurchase} />}
            {activeTab === 'inward' && <TransactionForm type="INWARD" products={products} transactions={transactions} parties={parties} onSaveBulk={addTransactions} />}
            {activeTab === 'outward' && <TransactionForm type="OUTWARD" products={products} transactions={transactions} parties={parties} onSaveBulk={addTransactions} />}
            {activeTab === 'reports' && <StockReport products={products} transactions={transactions} parties={parties} userRole={userRole} onUpdateTransaction={handleUpdateTransaction} onDeleteTransaction={handleDeleteTransaction} />}
            {activeTab === 'packing-catalog' && <PackingInventory products={packingProducts} onAdd={p => updatePackingProducts([...packingProducts, p])} onEdit={p => updatePackingProducts(packingProducts.map(oldP => oldP.id === p.id ? p : oldP))} onDelete={id => updatePackingProducts(products.filter(p => p.id !== id))} />}
            {activeTab === 'packing-inward' && <PackingTransactionForm type="INWARD" products={packingProducts} parties={parties} onSave={addPackingTransactions} />}
            {activeTab === 'packing-outward' && <PackingTransactionForm type="OUTWARD" products={packingProducts} parties={parties} onSave={addPackingTransactions} />}
            {activeTab === 'packing-reports' && <PackingReport products={packingProducts} transactions={packingTransactions} parties={parties} onUpdateTransaction={handleUpdatePackingTransaction} onDeleteTransaction={handleDeletePackingTransaction} />}
            {activeTab === 'tunnel-process' && <ProcessManager products={products} entries={processEntries} onUpdate={syncProcessEntries} />}
            {activeTab === 'yield-intelligence' && <YieldIntelligence products={products} purchases={seafoodPurchases} transactions={transactions} />}
            {activeTab === 'container-planner' && <ContainerPlanner products={products} transactions={transactions} />}
            {activeTab === 'packaging-planner' && <PackagingPlanner products={packingProducts} transactions={packingTransactions} />}
            {activeTab === 'container-optimizer' && <ContainerOptimizer />}
          </div>
        </div>
      </main>

      {showSyncSettings && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-lg shadow-[0_40px_100px_rgba(0,0,0,0.5)] border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 overflow-hidden">
             <div className="bg-slate-900 text-white p-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10"><Cloud size={250} className="animate-pulse" /></div>
                <div className="relative z-10">
                   <h3 className="text-3xl font-black uppercase italic tracking-tighter leading-none">Cloud Database Link</h3>
                   <p className="text-[11px] font-black uppercase tracking-widest text-white/40 mt-3">Secure Connection Protocol</p>
                </div>
             </div>
             <div className="p-12 space-y-10">
                <div className="space-y-4">
                   <div className="flex items-center justify-between px-1">
                      <div className="flex items-center space-x-3 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">
                        <LinkIcon size={16} className="text-[#0AC4E0]" />
                        <span>Script Deployment Signature</span>
                      </div>
                      {sheetUrl && (
                        <button 
                          onClick={() => setIsEditingUrl(!isEditingUrl)} 
                          className="text-[10px] font-black text-[#0AC4E0] uppercase tracking-widest flex items-center gap-1.5 hover:opacity-80"
                        >
                          {isEditingUrl ? <Lock size={12} /> : <Unlock size={12} />}
                          <span>{isEditingUrl ? 'Lock Input' : 'Change Endpoint'}</span>
                        </button>
                      )}
                   </div>

                   {(isEditingUrl || !sheetUrl) ? (
                     <div className="animate-in slide-in-from-top-4 duration-500">
                        <input 
                          type="text" 
                          value={tempSheetUrl} 
                          onChange={e => setTempSheetUrl(e.target.value)} 
                          placeholder="https://script.google.com/macros/s/..." 
                          className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-[1.8rem] px-8 py-6 font-bold text-sm outline-none focus:border-[#0AC4E0] focus:ring-8 focus:ring-[#0AC4E0]/5 dark:text-white transition-all shadow-inner" 
                        />
                     </div>
                   ) : (
                     <div className="bg-slate-50 dark:bg-slate-800/80 p-8 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center space-y-3 animate-in fade-in">
                        <div className="w-14 h-14 bg-green-500/10 text-green-500 rounded-2xl flex items-center justify-center border border-green-500/20">
                          <ShieldCheck size={28} />
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Connection Establish Successfully</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">Endpoint is securely hidden to prevent unauthorized access</p>
                        </div>
                     </div>
                   )}
                </div>

                <div className="flex items-center justify-between p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-inner">
                   <div className="flex items-center space-x-5">
                      <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-md"><Database size={24} className="text-[#0AC4E0]" /></div>
                      <div>
                        <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">State</span>
                        <span className={`text-sm font-black uppercase tracking-tight ${syncStatus === 'success' ? 'text-green-600' : 'text-rose-500'}`}>{syncStatus === 'success' ? 'Operational' : 'Link Disrupted'}</span>
                      </div>
                   </div>
                   <button onClick={() => fetchAllData(sheetUrl)} disabled={isSyncing || !sheetUrl} className="px-8 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center space-x-3 hover:bg-black transition-all disabled:opacity-50 shadow-xl">
                     {isSyncing ? <RefreshCw size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                     <span>Override Sync</span>
                   </button>
                </div>

                <div className="flex gap-5 pt-4">
                   <button onClick={() => { setShowSyncSettings(false); setIsEditingUrl(false); }} className="flex-1 py-6 bg-slate-100 dark:bg-slate-800 text-slate-400 font-black rounded-3xl text-[11px] uppercase tracking-widest transition-all hover:bg-slate-200">Abandon</button>
                   {(isEditingUrl || !sheetUrl) && (
                     <button onClick={handleSaveSheetUrl} className="flex-1 py-6 bg-[#0AC4E0] text-white font-black rounded-3xl text-[11px] uppercase tracking-widest shadow-2xl shadow-[#0AC4E0]/30 transition-all hover:scale-[1.02] active:scale-95">Establish Link</button>
                   )}
                </div>
             </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar-sidebar::-webkit-scrollbar { width: 0px; }
        .custom-scrollbar-sidebar { scrollbar-width: none; -ms-overflow-style: none; }
      `}</style>
    </div>
  );
};

export default App;
