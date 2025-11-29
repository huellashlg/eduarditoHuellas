import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Package, 
  DollarSign, 
  BarChart2, 
  Settings, 
  ArrowRightLeft, 
  Image as ImageIcon, 
  Undo,
  Edit2,
  X,
  Calendar,
  Wallet,
  TrendingUp,
  Plane,    
  Anchor,   
  Users
} from 'lucide-react';

// --- COLORES ---
const COLORS = {
  dark: "text-[#112b3c]",     
  medium: "text-[#205375]",   
  orange: "bg-[#f66b0e]",     
  orangeText: "text-[#f66b0e]",
  blue: "bg-[#205375]",       
  bg: "bg-[#efefef]",         
  white: "bg-white"
};

// --- UI COMPONENTS ---

const Card = ({ children, className = "" }) => (
  <div className={`${COLORS.white} rounded-xl shadow-sm border border-gray-200 p-4 ${className}`}>
    {children}
  </div>
);

const StatBlock = ({ title, valUSD, valCUP, desc, colorClass, defaultIsUSD = false, isRemesa = false }) => {
  const [isUSD, setIsUSD] = useState(defaultIsUSD);
  return (
    <button 
      onClick={() => setIsUSD(!isUSD)}
      className={`${colorClass} p-5 rounded-2xl text-white text-left shadow-lg transform transition-all active:scale-95 w-full flex flex-col justify-between h-40 relative overflow-hidden group`}
    >
      <div className="relative z-10">
        <h3 className="text-xs font-black uppercase tracking-wider opacity-90 mb-1">{title}</h3>
        <p className="text-3xl font-black tracking-tight">
          {isUSD 
            ? `$${valUSD.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` 
            : `${Math.floor(valCUP).toLocaleString()} ${isRemesa ? 'CUP' : 'MN'}`
          }
        </p>
        <p className="text-[10px] font-bold opacity-80 mt-1 bg-black/10 inline-block px-2 py-0.5 rounded">
          {isUSD ? 'USD' : (isRemesa ? 'CUP' : 'MN')} (Toca para cambiar)
        </p>
      </div>
      <p className="relative z-10 text-[11px] font-medium leading-tight opacity-90 border-t border-white/20 pt-2 mt-2">{desc}</p>
      <div className="absolute -bottom-4 -right-4 text-white opacity-10 transform rotate-12 group-hover:scale-110 transition-transform"><DollarSign size={80} /></div>
    </button>
  );
};

const Button = ({ children, onClick, variant = "primary", className = "", size = "md" }) => {
  const bases = "font-medium rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg";
  const variants = {
    primary: `${COLORS.orange} text-white hover:opacity-90 shadow-orange-200`,
    secondary: `${COLORS.blue} text-white hover:opacity-90 shadow-blue-200`,
    outline: "border-2 border-[#205375] text-[#205375] bg-transparent shadow-none",
    danger: "bg-red-500 text-white shadow-red-200",
  };
  const sizes = { sm: "px-2 py-1 text-xs", md: "px-4 py-3 text-base" };
  return <button onClick={onClick} className={`${bases} ${variants[variant]} ${sizes[size]} ${className}`}>{children}</button>;
};

const Input = ({ label, type = "text", value, onChange, placeholder, className = "" }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    {label && <label className={`text-xs font-bold uppercase tracking-wider ${COLORS.medium}`}>{label}</label>}
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 ${COLORS.dark} font-medium focus:outline-none focus:ring-2 focus:ring-[#f66b0e] transition-all`}
    />
  </div>
);

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#112b3c]/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl relative animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h3 className={`text-xl font-black ${COLORS.dark}`}>{title}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 text-gray-500"><X size={24} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl">
        <h3 className={`text-xl font-bold ${COLORS.dark} mb-2`}>{title}</h3>
        <p className={`${COLORS.medium} mb-6`}>{message}</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancelar</Button>
          <Button variant="danger" onClick={onConfirm} className="flex-1">Borrar</Button>
        </div>
      </div>
    </div>
  );
};

// --- APP PRINCIPAL ---

export default function HuellasApp() {
  const [activeTab, setActiveTab] = useState('inventory');
  
  // AJUSTES
  const [settings, setSettings] = useState({ 
    usdRate: 320, 
    shippingCostAir: 3,   
    shippingCostSea: 1.5, 
    zelleDiff: 10 
  });
  
  const [products, setProducts] = useState([]);
  const [remesas, setRemesas] = useState([]);
  
  // UI States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [productForm, setProductForm] = useState({ 
    name: '', quantity: 1, weightLb: 0, costUSD: 0, profitPercent: 50, image: null,
    shippingType: 'air',
    storedShippingPrice: 3
  });
  
  const [isRemesaModalOpen, setIsRemesaModalOpen] = useState(false);
  const [editingRemesa, setEditingRemesa] = useState(null);
  const [remesaForm, setRemesaForm] = useState({ operator: 'Eduardo', clientName: '', usdReceived: '', cupGiven: '', manualRate: false });

  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, type: null });
  const [undoState, setUndoState] = useState({ show: false, item: null, type: null });
  const undoTimerRef = useRef(null);

  // Persistence
  useEffect(() => {
    const savedProd = localStorage.getItem('huellas_v5_products');
    const savedRemesas = localStorage.getItem('huellas_v5_remesas');
    const savedSettings = localStorage.getItem('huellas_v5_settings');
    if (savedProd) setProducts(JSON.parse(savedProd));
    if (savedRemesas) setRemesas(JSON.parse(savedRemesas));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  }, []);

  useEffect(() => {
    localStorage.setItem('huellas_v5_products', JSON.stringify(products));
    localStorage.setItem('huellas_v5_remesas', JSON.stringify(remesas));
    localStorage.setItem('huellas_v5_settings', JSON.stringify(settings));
  }, [products, remesas, settings]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProductForm({ ...productForm, image: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ 
      name: '', quantity: 1, weightLb: 0, costUSD: 0, profitPercent: 50, image: null,
      shippingType: 'air',
      storedShippingPrice: settings.shippingCostAir
    });
    setIsProductModalOpen(true);
  };

  const openEditProduct = (e, prod) => {
    e.stopPropagation();
    setEditingProduct(prod.id);
    setProductForm({ ...prod });
    setIsProductModalOpen(true);
  };

  const handleShippingTypeChange = (type) => {
    const newPrice = type === 'air' ? settings.shippingCostAir : settings.shippingCostSea;
    setProductForm({ 
      ...productForm, 
      shippingType: type, 
      storedShippingPrice: newPrice 
    });
  };

  const saveProduct = () => {
    if (!productForm.name) return;
    const finalForm = {
      ...productForm,
      storedShippingPrice: productForm.storedShippingPrice || (productForm.shippingType === 'sea' ? settings.shippingCostSea : settings.shippingCostAir)
    };
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct ? { ...finalForm, id: editingProduct } : p));
    } else {
      setProducts([{ id: Date.now(), ...finalForm, dateAdded: new Date().toLocaleDateString() }, ...products]);
    }
    setIsProductModalOpen(false);
  };

  const calculateStats = (prod) => {
    const shippingPriceToUse = prod.storedShippingPrice !== undefined 
      ? prod.storedShippingPrice 
      : (prod.shippingType === 'sea' ? settings.shippingCostSea : settings.shippingCostAir);

    const shippingCostUnit = Number(prod.weightLb) * Number(shippingPriceToUse);
    const totalCostUnit = Number(prod.costUSD) + shippingCostUnit;
    
    let margin = Number(prod.profitPercent);
    if (margin >= 99) margin = 99;
    
    const sellPriceUSD = totalCostUnit / (1 - (margin / 100));
    const profitUnit = sellPriceUSD - totalCostUnit;
    const sellPriceCUP = sellPriceUSD * settings.usdRate;
    
    return { 
      shippingCostUnit, 
      totalCostUnit, 
      sellPriceUSD, 
      sellPriceCUP, 
      profitUnit, 
      totalInvested: totalCostUnit * prod.quantity,
      totalProfit: profitUnit * prod.quantity,
      totalRevenue: sellPriceUSD * prod.quantity,
      productCostOnly: Number(prod.costUSD),
      usedShippingPrice: shippingPriceToUse
    };
  };

  const getRemesaRate = () => settings.usdRate - settings.zelleDiff;
  const handleRemesaCalc = (field, value) => {
    const rate = getRemesaRate();
    let updates = { ...remesaForm, [field]: value };
    if (field === 'usdReceived' && !remesaForm.manualRate) {
      updates.cupGiven = (Number(value) * rate).toFixed(0);
    }
    setRemesaForm(updates);
  };
  const saveRemesa = () => {
    if (!remesaForm.clientName || !remesaForm.usdReceived) return;
    if (editingRemesa) {
      setRemesas(remesas.map(r => r.id === editingRemesa ? { ...r, ...remesaForm, isEdited: true } : r));
      setIsRemesaModalOpen(false); setEditingRemesa(null);
    } else {
      setRemesas([{ id: Date.now(), ...remesaForm, date: new Date().toLocaleDateString(), isEdited: false }, ...remesas]);
      setRemesaForm({ operator: 'Eduardo', clientName: '', usdReceived: '', cupGiven: '', manualRate: false });
    }
  };
  const openEditRemesa = (remesa) => { setEditingRemesa(remesa.id); setRemesaForm({ ...remesa }); setIsRemesaModalOpen(true); };
  const initiateDelete = (e, id, type) => { if(e) e.stopPropagation(); setDeleteModal({ show: true, id, type }); };
  const confirmDelete = () => {
    const { id, type } = deleteModal;
    let deletedItem = null;
    if (type === 'product') { deletedItem = products.find(p => p.id === id); setProducts(products.filter(p => p.id !== id)); }
    else { deletedItem = remesas.find(r => r.id === id); setRemesas(remesas.filter(r => r.id !== id)); }
    setDeleteModal({ show: false, id: null, type: null });
    if (deletedItem) { setUndoState({ show: true, item: deletedItem, type }); if (undoTimerRef.current) clearTimeout(undoTimerRef.current); undoTimerRef.current = setTimeout(() => setUndoState({ show: false, item: null, type: null }), 3000); }
  };
  const executeUndo = () => { const { item, type } = undoState; if (!item) return; if (type === 'product') setProducts([item, ...products]); else setRemesas([item, ...remesas]); setUndoState({ show: false, item: null, type: null }); };

  // --- RENDERS ---

  const renderInventory = () => (
    <div className="space-y-4 pb-24">
      <div className="flex justify-between items-end px-1">
         <h3 className={`text-sm font-bold uppercase tracking-widest ${COLORS.medium}`}>Inventario ({products.length})</h3>
      </div>
      {products.length === 0 && <div className="text-center py-10 opacity-50"><Package size={48} className={`mx-auto mb-2 ${COLORS.medium}`} /><p className={COLORS.dark}>Inventario vacío.</p></div>}
      
      {products.map(p => {
        const s = calculateStats(p);
        const isSea = p.shippingType === 'sea';
        
        return (
          <div key={p.id} onClick={() => setViewingProduct(p)} className={`${COLORS.white} p-3 rounded-xl shadow-sm border border-gray-200 flex gap-3 relative overflow-hidden group active:scale-[0.98] transition-transform cursor-pointer`}>
            <div className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden border border-gray-100 relative">
              {p.image ? <img src={p.image} className="w-full h-full object-cover" alt={p.name} /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><Package size={24} /></div>}
              <div className="absolute top-0 left-0 bg-[#205375] text-white text-xs font-bold px-2 py-1 rounded-br-lg shadow-sm z-10">x{p.quantity}</div>
              <div className={`absolute bottom-0 right-0 p-1 rounded-tl-lg text-white ${isSea ? 'bg-cyan-600' : 'bg-orange-500'}`}>
                {isSea ? <Anchor size={12}/> : <Plane size={12}/>}
              </div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <div className="flex justify-between items-start mb-1">
                <h4 className={`font-black text-lg leading-tight ${COLORS.dark} truncate pr-8`}>{p.name}</h4>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                 <p className={COLORS.medium}>Costo: <span className="font-semibold">${s.totalCostUnit.toFixed(1)}</span></p>
                 <p className={`${COLORS.orangeText} font-bold`}>{p.profitPercent}% mg</p>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                 <span className={`${COLORS.dark} text-xl font-bold`}>${s.sellPriceUSD.toFixed(2)}</span>
                 <span className={`${COLORS.medium} text-xs font-medium`}>{Math.floor(s.sellPriceCUP).toLocaleString()} MN</span>
              </div>
            </div>
            <div className="absolute top-2 right-2 flex flex-col gap-2 z-20">
              <button onClick={(e) => openEditProduct(e, p)} className="p-1.5 bg-gray-100 rounded-full text-blue-600 hover:bg-blue-50 shadow-sm"><Edit2 size={16} /></button>
              <button onClick={(e) => initiateDelete(e, p.id, 'product')} className="p-1.5 bg-gray-100 rounded-full text-red-500 hover:bg-red-50 shadow-sm"><Trash2 size={16} /></button>
            </div>
          </div>
        );
      })}
      <button onClick={openAddProduct} className={`fixed bottom-24 right-6 w-14 h-14 ${COLORS.orange} text-white rounded-full shadow-xl shadow-orange-300 flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-40`}><Plus size={32} /></button>
    </div>
  );

  const renderProductDetails = () => {
    if (!viewingProduct) return null;
    const s = calculateStats(viewingProduct);
    const isSea = viewingProduct.shippingType === 'sea';

    return (
      <Modal isOpen={!!viewingProduct} onClose={() => setViewingProduct(null)} title="Detalle Financiero">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
               {viewingProduct.image ? <img src={viewingProduct.image} className="w-full h-full object-cover"/> : <Package className="m-auto mt-6 text-gray-300"/>}
             </div>
             <div>
               <h2 className={`text-xl font-black ${COLORS.dark} leading-tight`}>{viewingProduct.name}</h2>
               <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                 <Calendar size={12}/> Agregado: {viewingProduct.dateAdded || "N/A"}
               </div>
               <div className="mt-1 flex gap-2">
                  <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded">Stock: {viewingProduct.quantity}</span>
                  <span className={`text-white text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1 ${isSea ? 'bg-cyan-600' : 'bg-orange-500'}`}>
                    {isSea ? <Anchor size={10}/> : <Plane size={10}/>} {isSea ? 'Marítimo' : 'Avión'}
                  </span>
               </div>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-1"><Wallet size={12}/> Inversión Total</p>
                <p className={`text-lg font-black ${COLORS.dark}`}>${s.totalInvested.toFixed(2)}</p>
                <p className="text-[10px] text-gray-500">Todo el lote</p>
             </div>
             <div className="bg-green-50 p-3 rounded-xl border border-green-100">
                <p className="text-[10px] uppercase font-bold text-green-600 mb-1 flex items-center gap-1"><TrendingUp size={12}/> Ganancia Total</p>
                <p className="text-lg font-black text-green-700">${s.totalProfit.toFixed(2)}</p>
                <p className="text-[10px] text-green-600">Beneficio Neto</p>
             </div>
          </div>

          <div className="border rounded-xl overflow-hidden text-sm">
             <div className="bg-gray-100 p-2 font-bold text-gray-600 flex justify-between"><span>Concepto</span><span>Unitario</span></div>
             <div className="divide-y">
                <div className="p-2 flex justify-between"><span className="text-gray-500">Costo Fábrica</span><span className="font-medium">${Number(viewingProduct.costUSD).toFixed(2)}</span></div>
                <div className="p-2 flex justify-between">
                   <span className="text-gray-500">Envío ({viewingProduct.weightLb}lb a ${s.usedShippingPrice})</span>
                   <span className="font-medium text-red-400">+ ${s.shippingCostUnit.toFixed(2)}</span>
                </div>
                <div className="p-2 flex justify-between bg-gray-50"><span className="font-bold text-gray-700">Costo Real</span><span className="font-bold text-gray-700">${s.totalCostUnit.toFixed(2)}</span></div>
                <div className="p-2 flex justify-between bg-blue-50"><span className="font-black text-blue-800">VENTA</span><span className="font-black text-blue-800">${s.sellPriceUSD.toFixed(2)}</span></div>
             </div>
          </div>
          <Button onClick={() => setViewingProduct(null)} variant="outline" className="w-full">Cerrar</Button>
        </div>
      </Modal>
    );
  };

  const renderStats = () => {
    const prodStats = products.reduce((acc, curr) => {
        const calcs = calculateStats(curr);
        acc.totalRevenueUSD += calcs.totalRevenue;
        acc.totalProfitUSD += calcs.totalProfit;
        acc.totalShippingUSD += (calcs.shippingCostUnit * curr.quantity);
        acc.totalInventoryValueUSD += (calcs.productCostOnly * curr.quantity);
        return acc;
    }, { totalRevenueUSD: 0, totalProfitUSD: 0, totalShippingUSD: 0, totalInventoryValueUSD: 0 });

    const remStats = remesas.reduce((acc, r) => {
        const usd = Number(r.usdReceived);
        const cup = Number(r.cupGiven);
        acc.totalUSD += usd;
        acc.totalCUP += cup;
        if(r.operator === 'Eduardo') acc.eduardoUSD += usd;
        if(r.operator === 'Kenia') acc.keniaUSD += usd;
        return acc;
    }, { totalUSD: 0, totalCUP: 0, eduardoUSD: 0, keniaUSD: 0 });

    const convert = (usd) => usd * settings.usdRate;

    return (
      <div className="space-y-6 pb-24">
        <div>
          <h3 className={`text-sm font-bold uppercase tracking-widest ${COLORS.medium} ml-1 mb-2`}>Finanzas Inventario</h3>
          <div className="grid grid-cols-1 gap-4">
            <StatBlock title="VENTAS TOTALES" valUSD={prodStats.totalRevenueUSD} valCUP={convert(prodStats.totalRevenueUSD)} desc="Ingresos brutos estimados." colorClass="bg-emerald-500"/>
            <StatBlock title="GANANCIA NETA" valUSD={prodStats.totalProfitUSD} valCUP={convert(prodStats.totalProfitUSD)} desc="Beneficio Limpio (Ventas - Costos)." colorClass="bg-blue-500"/>
            <StatBlock title="GASTOS ENVÍOS" valUSD={prodStats.totalShippingUSD} valCUP={convert(prodStats.totalShippingUSD)} desc="Pagado en Avión/Marítimo." colorClass="bg-red-500" defaultIsUSD={true}/>
            <StatBlock title="VALOR INVENTARIO" valUSD={prodStats.totalInventoryValueUSD} valCUP={convert(prodStats.totalInventoryValueUSD)} desc="Costo de mercancía (sin envío)." colorClass="bg-amber-500" defaultIsUSD={true}/>
          </div>
        </div>

        <div>
          <h3 className={`text-sm font-bold uppercase tracking-widest ${COLORS.medium} ml-1 mb-2 mt-4 pt-4 border-t border-gray-200`}>Resumen Remesas</h3>
          <div className="grid grid-cols-1 gap-4">
             <div className="bg-purple-600 p-5 rounded-2xl text-white shadow-lg">
                <h3 className="text-xs font-black uppercase tracking-wider opacity-90 mb-2">Total Remesas</h3>
                <div className="flex justify-between items-end mb-2">
                    <div>
                        <p className="text-2xl font-black">${remStats.totalUSD.toLocaleString()}</p>
                        <p className="text-[10px] opacity-80">USD Recibidos</p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-black">{remStats.totalCUP.toLocaleString()}</p>
                        <p className="text-[10px] opacity-80">CUP Entregados</p>
                    </div>
                </div>
                <div className="h-1 bg-white/20 rounded-full mt-2"></div>
             </div>

             <div className="grid grid-cols-2 gap-3">
                <div className={`${COLORS.orange} p-4 rounded-2xl text-white shadow-md`}>
                    <p className="text-[10px] uppercase font-bold opacity-80 mb-1">Eduardo (USD)</p>
                    <p className="text-xl font-black">${remStats.eduardoUSD.toLocaleString()}</p>
                </div>
                <div className={`${COLORS.blue} p-4 rounded-2xl text-white shadow-md`}>
                    <p className="text-[10px] uppercase font-bold opacity-80 mb-1">Kenia (USD)</p>
                    <p className="text-xl font-black">${remStats.keniaUSD.toLocaleString()}</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  const renderRemesas = () => (
    <div className="space-y-6 pb-24">
      <Card>
        <h3 className={`text-sm font-bold uppercase mb-3 ${COLORS.dark}`}>Nueva Remesa</h3>
        <div className="flex gap-2 mb-4">
          {['Eduardo', 'Kenia'].map(op => (
            <button key={op} onClick={() => setRemesaForm({...remesaForm, operator: op})} className={`flex-1 py-3 rounded-lg text-sm font-black transition-all border-2 ${remesaForm.operator === op ? (op === 'Eduardo' ? `${COLORS.orange} border-[#f66b0e] text-white shadow-lg` : `${COLORS.blue} border-[#205375] text-white shadow-lg`) : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'}`}>{op}</button>
          ))}
        </div>
        <div className="space-y-3">
          <Input label="Cliente" value={remesaForm.clientName} onChange={e => handleRemesaCalc('clientName', e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Recibes (USD)" type="number" value={remesaForm.usdReceived} onChange={e => handleRemesaCalc('usdReceived', e.target.value)} />
            <Input label="Entregas (CUP)" type="number" value={remesaForm.cupGiven} onChange={e => setRemesaForm({...remesaForm, cupGiven: e.target.value, manualRate: true})} />
          </div>
          <div className={`text-xs text-center ${COLORS.medium} mt-2`}>Tasa Zelle: <span className="font-bold">{getRemesaRate()} CUP</span></div>
          <Button onClick={saveRemesa} className="w-full mt-2">Registrar</Button>
        </div>
      </Card>
      <div className="space-y-3">
        <h3 className={`text-sm font-bold uppercase tracking-widest ${COLORS.medium} ml-1`}>Historial</h3>
        {remesas.map(r => (
          <div key={r.id} className={`${COLORS.white} p-4 rounded-xl shadow-sm border-l-4 flex justify-between items-center`} style={{ borderLeftColor: r.operator === 'Eduardo' ? '#f66b0e' : '#205375' }}>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-bold px-2 py-0.5 rounded text-white ${r.operator === 'Eduardo' ? COLORS.orange : COLORS.blue}`}>{r.operator}</span>
                <span className={`text-xs ${COLORS.medium} flex items-center gap-1`}><Calendar size={10} /> {r.date}</span>
                {r.isEdited && <span className="text-[10px] bg-gray-200 text-gray-600 px-1 rounded border border-gray-300">Editado</span>}
              </div>
              <h4 className={`font-black ${COLORS.dark} text-lg`}>{r.clientName}</h4>
              <div className="text-sm mt-1 flex items-center gap-2">
                <span className="text-green-600 font-bold bg-green-50 px-1 rounded">+{r.usdReceived} USD</span>
                <span className={`${COLORS.medium}`}>→</span>
                <span className="text-red-500 font-bold bg-red-50 px-1 rounded">-{Number(r.cupGiven).toLocaleString()} CUP</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
                <button onClick={() => openEditRemesa(r)} className="text-blue-400 hover:text-blue-600 p-2 bg-blue-50 rounded-full"><Edit2 size={18} /></button>
                <button onClick={(e) => initiateDelete(e, r.id, 'remesa')} className="text-red-300 hover:text-red-500 p-2 bg-red-50 rounded-full"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`${COLORS.bg} min-h-screen font-sans max-w-md mx-auto shadow-2xl overflow-hidden relative selection:bg-[#f66b0e] selection:text-white`}>
      <header className="bg-white px-6 py-5 shadow-sm sticky top-0 z-30 border-b border-gray-100">
        <h1 className={`text-xl font-black ${COLORS.dark} tracking-tight flex items-center gap-2`}>
          <div className={`w-9 h-9 ${COLORS.orange} rounded-lg flex items-center justify-center text-white shadow-lg shadow-orange-200`}><Package size={20} /></div>
          Huellas - Envíos
        </h1>
      </header>
      <main className="p-4 min-h-[85vh]">
        {activeTab === 'inventory' && renderInventory()}
        {activeTab === 'remesas' && renderRemesas()}
        {activeTab === 'stats' && renderStats()}
        {activeTab === 'settings' && (
           <div className="space-y-6 pb-24">
            <Card><h3 className={`font-black ${COLORS.dark} mb-4 flex items-center gap-2`}><DollarSign size={20} className="text-green-600"/> Moneda</h3><div className="space-y-4"><Input label="Tasa (1 USD = ? CUP)" type="number" value={settings.usdRate} onChange={e => setSettings({...settings, usdRate: Number(e.target.value)})} /><Input label="Diferencia Zelle" type="number" value={settings.zelleDiff} onChange={e => setSettings({...settings, zelleDiff: Number(e.target.value)})} /></div></Card>
            
            {/* CARD MANUAL DE ENVÍOS ARREGLADA */}
            <Card>
              <h3 className={`font-black ${COLORS.dark} mb-4 flex items-center gap-2`}><Package size={20} className={COLORS.medium}/> Costos de Envíos (USD/lb)</h3>
              <div className="space-y-4">
                 {/* Input Manual Avión */}
                 <div className="flex flex-col gap-1">
                   <label className={`text-xs font-bold uppercase tracking-wider ${COLORS.medium}`}>Avión</label>
                   <div className="relative">
                     <div className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-500 pointer-events-none">
                       <Plane size={20} />
                     </div>
                     <input 
                        type="number" 
                        value={settings.shippingCostAir}
                        onChange={e => setSettings({...settings, shippingCostAir: Number(e.target.value)})}
                        className={`w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 ${COLORS.dark} font-medium focus:outline-none focus:ring-2 focus:ring-[#f66b0e] transition-all`}
                     />
                   </div>
                 </div>

                 {/* Input Manual Marítimo */}
                 <div className="flex flex-col gap-1">
                   <label className={`text-xs font-bold uppercase tracking-wider ${COLORS.medium}`}>Marítimo</label>
                   <div className="relative">
                     <div className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-600 pointer-events-none">
                       <Anchor size={20} />
                     </div>
                     <input 
                        type="number" 
                        value={settings.shippingCostSea}
                        onChange={e => setSettings({...settings, shippingCostSea: Number(e.target.value)})}
                        className={`w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 ${COLORS.dark} font-medium focus:outline-none focus:ring-2 focus:ring-[#f66b0e] transition-all`}
                     />
                   </div>
                 </div>
              </div>
            </Card>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 pb-4 pt-3 flex justify-between items-center z-30 max-w-md mx-auto shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
        {[{ id: 'inventory', icon: Package, label: 'Inventario' }, { id: 'remesas', icon: ArrowRightLeft, label: 'Remesas' }, { id: 'stats', icon: BarChart2, label: 'Stats' }, { id: 'settings', icon: Settings, label: 'Ajustes' }].map(tab => (
           <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center gap-1 p-2 transition-all duration-300 ${activeTab === tab.id ? '-translate-y-1' : ''}`}>
             <div className={`transition-colors duration-300 ${activeTab === tab.id ? COLORS.orangeText : 'text-gray-300'}`}><tab.icon size={activeTab === tab.id ? 26 : 24} strokeWidth={activeTab === tab.id ? 2.5 : 2} /></div>
             <span className={`text-[10px] font-black tracking-wide transition-colors duration-300 ${activeTab === tab.id ? COLORS.dark : 'text-gray-300'}`}>{tab.label}</span>
           </button>
        ))}
      </nav>

      {/* MODALES y COMPONENTES GLOBALES */}
      <ConfirmModal isOpen={deleteModal.show} onClose={() => setDeleteModal({ ...deleteModal, show: false })} onConfirm={confirmDelete} title="¿Estás seguro?" message="Se moverá a la papelera." />
      {undoState.show && (<div className="fixed bottom-24 left-4 right-4 z-50 animate-in slide-in-from-bottom-10 duration-300"><div className={`bg-[#112b3c] text-white p-4 rounded-xl shadow-2xl flex items-center justify-between`}><span className="text-sm truncate mr-2">Eliminado</span><button onClick={executeUndo} className="text-[#f66b0e] font-black text-xs flex items-center gap-1 hover:text-white transition-colors"><Undo size={16} /> DESHACER</button></div></div>)}
      {renderProductDetails()}

      {/* MODAL AGREGAR/EDITAR PRODUCTO */}
      <Modal isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)} title={editingProduct ? "Editar Producto" : "Nuevo Producto"}>
        <div className="space-y-4">
            <div className="flex justify-center"><label className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">{productForm.image ? (<img src={productForm.image} alt="Preview" className="h-full object-contain rounded-lg" />) : (<><ImageIcon className="text-gray-400 mb-2" size={32} /><span className={`text-xs ${COLORS.medium} font-bold`}>FOTO</span></>)}<input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} /></label></div>
            <Input label="Nombre" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
            
            {/* SELECTOR TIPO DE ENVÍO */}
            <div>
               <label className={`text-xs font-bold uppercase tracking-wider ${COLORS.medium} mb-1 block`}>Método de Envío</label>
               <div className="flex gap-2">
                  <button 
                    onClick={() => handleShippingTypeChange('air')}
                    className={`flex-1 py-3 rounded-lg border-2 flex items-center justify-center gap-2 transition-all ${productForm.shippingType === 'air' ? 'border-orange-500 bg-orange-50 text-orange-600 font-bold' : 'border-gray-200 text-gray-400'}`}
                  >
                    <Plane size={18}/> Avión (${settings.shippingCostAir})
                  </button>
                  <button 
                    onClick={() => handleShippingTypeChange('sea')}
                    className={`flex-1 py-3 rounded-lg border-2 flex items-center justify-center gap-2 transition-all ${productForm.shippingType === 'sea' ? 'border-cyan-600 bg-cyan-50 text-cyan-700 font-bold' : 'border-gray-200 text-gray-400'}`}
                  >
                    <Anchor size={18}/> Marítimo (${settings.shippingCostSea})
                  </button>
               </div>
               <p className="text-[10px] text-gray-400 mt-1 text-center">
                 Precio guardado: ${productForm.storedShippingPrice}/lb
               </p>
            </div>

            <div className="grid grid-cols-2 gap-3"><Input label="Cantidad" type="number" value={productForm.quantity} onChange={e => setProductForm({...productForm, quantity: e.target.value})} /><Input label="Peso (lb)" type="number" value={productForm.weightLb} onChange={e => setProductForm({...productForm, weightLb: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-3"><Input label="Costo ($)" type="number" value={productForm.costUSD} onChange={e => setProductForm({...productForm, costUSD: e.target.value})} /><div className="relative"><Input label="Margen %" type="number" value={productForm.profitPercent} onChange={e => setProductForm({...productForm, profitPercent: e.target.value})} />{productForm.costUSD > 0 && (<div className="absolute top-7 right-2 text-xs font-bold text-green-600 bg-green-100 px-1 rounded">Venta: ${(Number(productForm.costUSD) + (productForm.weightLb * productForm.storedShippingPrice)) / (1 - (productForm.profitPercent/100)) | 0}</div>)}</div></div>
            <Button onClick={saveProduct} className="w-full mt-2">Guardar Producto</Button>
        </div>
      </Modal>

      {/* MODAL REMESA */}
      <Modal isOpen={isRemesaModalOpen} onClose={() => setIsRemesaModalOpen(false)} title="Editar Remesa">
         <div className="space-y-4">
            <div className="flex gap-2"><div className={`flex-1 py-2 text-center text-sm font-bold rounded ${remesaForm.operator === 'Eduardo' ? COLORS.orange + ' text-white' : 'bg-gray-100 text-gray-400'}`}>Eduardo</div><div className={`flex-1 py-2 text-center text-sm font-bold rounded ${remesaForm.operator === 'Kenia' ? COLORS.blue + ' text-white' : 'bg-gray-100 text-gray-400'}`}>Kenia</div></div>
            <Input label="Cliente" value={remesaForm.clientName} onChange={e => handleRemesaCalc('clientName', e.target.value)} />
            <div className="grid grid-cols-2 gap-3"><Input label="Recibes (USD)" type="number" value={remesaForm.usdReceived} onChange={e => handleRemesaCalc('usdReceived', e.target.value)} /><Input label="Entregas (CUP)" type="number" value={remesaForm.cupGiven} onChange={e => setRemesaForm({...remesaForm, cupGiven: e.target.value, manualRate: true})} /></div>
            <Button onClick={saveRemesa} className="w-full">Guardar Cambios</Button>
         </div>
      </Modal>
    </div>
  );
}