import * as React from 'react';
import { Product, CartItem, Customer } from '../types';
import SearchBar from './SearchBar';

interface CatalogProps {
  products: Product[];
  cart: CartItem[];
  customer: Customer;
  loading: boolean;
  lastSync: Date | null;
  isAdmin: boolean;
  onUpdateCart: (item: CartItem) => void;
  onGoToCart: () => void;
  onRefresh: () => void;
  onClearCart: () => void;
  onBackToCustomer?: () => void; // Optional, mainly for Sellers to switch client
}

const Catalog: React.FC<CatalogProps> = ({ products, cart, customer, loading, lastSync, isAdmin, onUpdateCart, onGoToCart, onRefresh, onClearCart, onBackToCustomer }) => {
  const [search, setSearch] = React.useState('');
  const [selectedMarca, setSelectedMarca] = React.useState<string | null>(null);
  const [editingPrice, setEditingPrice] = React.useState<string | null>(null);
  const [customPrices, setCustomPrices] = React.useState<Record<string, number>>({});

  const marcas = React.useMemo(() => {
    const list = Array.from(new Set(products.map(p => p.marca))).sort();
    return ['TODAS', ...list];
  }, [products]);

  React.useEffect(() => {
    if (!selectedMarca && marcas.length > 0) setSelectedMarca('TODAS');
  }, [marcas, selectedMarca]);

  // Reset scroll on filter change
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [selectedMarca, search]);

  const filtered = React.useMemo(() => {
    const term = search.toLowerCase().trim();
    if (term) {
      return products.filter(p => p.denominacion.toLowerCase().includes(term) || p.codigo.toLowerCase().includes(term));
    }
    return products.filter(p => {
      const matchesMarca = selectedMarca === 'TODAS' || p.marca === selectedMarca;
      return matchesMarca;
    });
  }, [products, selectedMarca, search]);

  const cartCount = cart.reduce((sum, i) => sum + i.cantidad, 0);
  const cartTotal = cart.reduce((sum, i) => sum + (i.precio * i.cantidad), 0);

  const isSelectionValid = customer?.cliente_id && customer.cliente_id !== 'CONSULTA' && cartCount > 0;

  return (
    <div className="animate-in flex flex-col min-h-full pb-24">

      {/* HEADER STICKY */}
      <div className="sticky top-20 z-40 -mx-4 px-4 bg-slate-50/95 backdrop-blur-md pb-2 pt-2 transition-all shadow-sm">
        <div className="flex flex-col gap-3">

          <div className="px-1 mb-2 animate-in slide-in-from-left-4 fade-in duration-500">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1">Productos</h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SearchBar value={search} onChange={setSearch} placeholder="Buscar producto" />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto py-1 no-scrollbar touch-pan-x">
            {marcas.map(marca => (
              <button
                key={marca}
                onClick={() => setSelectedMarca(marca)}
                className={`px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap transition-all uppercase tracking-widest border ${selectedMarca === marca
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-200'}`}
              >
                {marca}
              </button>
            ))}
          </div>
        </div>
      </div>



      <div className="flex justify-between items-center mt-6 mb-2 px-1">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{filtered.length} productos</span>


      </div>

      <div className="flex flex-col gap-3">
        {filtered.map((product, index) => {
          const qty = cart.find(c => c.codigo === product.codigo)?.cantidad || 0;
          return (
            <div key={`${product.codigo}-${index}`} className={`relative transition-all duration-300 flex flex-col p-3 rounded-2xl ${qty > 0 ? 'bg-white ring-2 ring-brand-500 shadow-xl shadow-brand-500/10 z-10 scale-[1.01]' : 'card-premium hover:scale-[1.005]'}`}>

              {/* Header: Marca & Code */}
              <div className="flex items-center gap-2 -mb-2">
                <div className="bg-slate-100/80 backdrop-blur-sm text-slate-500 text-[8px] font-black px-1.5 py-0.5 rounded-lg uppercase tracking-wider border border-slate-200/50">
                  {product.marca}
                </div>
                <div className="bg-slate-100 text-slate-400 text-[9px] font-black px-1.5 py-0.5 rounded-md border border-slate-200/50">
                  #{product.codigo}
                </div>
              </div>

              {/* Body: Title & Actions */}
              <div className="flex gap-2 items-end">
                <div className="flex-1 min-w-0">
                  {/* Tighter title, less bottom margin */}
                  <h3 className="font-bold text-slate-800 text-[13px] leading-tight mb-1 line-clamp-2 min-h-[2.2em] -mt-1">{product.denominacion}</h3>

                  {/* Price Block */}
                  {editingPrice === product.codigo ? (
                    <div className="flex items-center gap-1 h-7 animate-in fade-in slide-in-from-left-2">
                      <span className="text-[10px] font-bold text-slate-400">$</span>
                      <input
                        type="number"
                        autoFocus
                        className="w-20 bg-brand-50 text-brand-700 font-bold text-lg rounded-lg px-1.5 -ml-1 border border-brand-200 outline-none focus:ring-4 focus:ring-brand-500/20"
                        defaultValue={customPrices[product.codigo] || product.precio}
                        onFocus={(e) => e.target.select()}
                        onBlur={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val >= 0) {
                            setCustomPrices(prev => ({ ...prev, [product.codigo]: val }));
                            if (cart.find(c => c.codigo === product.codigo)) {
                              onUpdateCart({ ...product, precio: val, cantidad: qty });
                            }
                          }
                          setEditingPrice(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur();
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 group cursor-pointer active:scale-95 transition-transform origin-left" onClick={() => setEditingPrice(product.codigo)} title="Editar precio">
                      <div className="flex items-baseline">
                        <span className="text-[10px] font-bold text-slate-400 mr-0.5">$</span>
                        <span className={`text-xl font-black tracking-tighter leading-none ${qty > 0 ? 'text-brand-600' : 'text-slate-900'}`}>
                          {(cart.find(c => c.codigo === product.codigo)?.precio || customPrices[product.codigo] || product.precio).toLocaleString('es-AR')}
                        </span>
                      </div>

                      {/* Explicit Edit Icon - Always Visible but subtle, darker on hover */}
                      <div className="bg-slate-100 p-1 rounded-full text-slate-400 group-hover:text-brand-500 group-hover:bg-brand-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                      </div>

                      {customPrices[product.codigo] !== undefined && (
                        <span className="text-[7px] bg-amber-100 text-amber-700 px-1 py-0.5 rounded font-bold uppercase tracking-wide ml-1">MODIFICADO</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Stepper Actions - Tighter */}
                <div className="flex flex-col gap-0.5 items-center bg-slate-50/50 p-0.5 rounded-xl border border-slate-100 shrink-0">
                  <button
                    onClick={() => onUpdateCart({ ...product, precio: customPrices[product.codigo] || product.precio, cantidad: qty + 1 })}
                    className="w-8 h-8 flex items-center justify-center bg-white text-brand-600 rounded-lg shadow-sm border border-slate-200 active:scale-90 active:bg-brand-600 active:text-white transition-all hover:border-brand-300"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
                  </button>

                  <div className="relative group cursor-pointer" onClick={(e) => {
                    const input = e.currentTarget.querySelector('input');
                    if (input) {
                      input.focus();
                      input.select(); // Select content to mimic price edit behavior
                    }
                  }} title="Editar cantidad">
                    <input
                      type="number"
                      inputMode="numeric"
                      className={`w-12 h-6 text-center text-base font-black focus:outline-none p-0 bg-transparent ${qty > 0 ? 'text-brand-600' : 'text-slate-300'}`}
                      value={qty === 0 ? "" : qty}
                      placeholder="0"
                      onChange={(e) => onUpdateCart({ ...product, precio: customPrices[product.codigo] || product.precio, cantidad: parseInt(e.target.value) || 0 })}
                      onClick={(e) => e.stopPropagation()} // Prevent parent click from re-triggering selector if clicked directly
                      onFocus={(e) => e.target.select()}
                    />
                    <div className="absolute top-1/2 -translate-y-1/2 -right-1 opacity-50 group-hover:opacity-100 group-hover:text-brand-500 transition-all">
                      <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                    </div>
                  </div>

                  <button
                    onClick={() => onUpdateCart({ ...product, precio: customPrices[product.codigo] || product.precio, cantidad: Math.max(0, qty - 1) })}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all active:scale-90 ${qty > 0 ? 'bg-white text-slate-600 shadow-sm border border-slate-200 hover:text-red-500' : 'text-slate-300'}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /></svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-20 opacity-50">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
            </div>
            <p className="font-bold text-slate-400">Sin resultados</p>
          </div>
        )}
      </div>


    </div >
  );
};

export default Catalog;
