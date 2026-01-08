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

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SearchBar value={search} onChange={setSearch} placeholder="Buscar productos..." />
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

      <div className="flex justify-between items-center mt-4 mb-2 px-1">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{filtered.length} productos</span>
        {isAdmin && (
          <button
            onClick={onRefresh}
            disabled={loading}
            className={`text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full uppercase flex items-center gap-1.5 active:scale-95 transition-all ${loading ? 'opacity-50' : ''}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            Sync
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map((product, index) => {
          const qty = cart.find(c => c.codigo === product.codigo)?.cantidad || 0;
          return (
            <div key={`${product.codigo}-${index}`} className={`bg-white p-3 pr-2 rounded-2xl transition-all duration-300 flex gap-3 border ${qty > 0 ? 'border-indigo-600 ring-4 ring-indigo-50 shadow-xl' : 'border-slate-100 shadow-sm'}`}>

              <div className="flex-1 min-w-0 py-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="bg-slate-100 text-slate-500 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                    {product.marca}
                  </div>
                  <span className="text-xs font-black text-slate-400">
                    #{product.codigo}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm leading-tight pr-1 mb-2">{product.denominacion}</h3>
                {editingPrice === product.codigo ? (
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-xs font-bold text-slate-400">$</span>
                    <input
                      type="number"
                      autoFocus
                      className="w-20 bg-emerald-50 text-emerald-700 font-bold text-lg rounded px-1 -ml-1 border border-emerald-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
                      // Default to effective price but handle defaultValue carefully (key is nice but component remounts anyway)
                      defaultValue={customPrices[product.codigo] || product.precio}
                      onFocus={(e) => e.target.select()}
                      // Save on Blur (clicking away)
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
                        if (e.key === 'Enter') {
                          e.currentTarget.blur(); // Trigger blur to save
                        }
                      }}
                    />
                  </div>
                ) : (
                  <p className="text-xl font-black text-emerald-600 tracking-tighter leading-none inline-flex items-baseline gap-0.5 group-hover:text-emerald-700">
                    <span className="text-xs font-bold opacity-60">$</span>
                    {
                      // CHECK IF CART HAS CUSTOM PRICE, ELSE PRODUCT PRICE
                      // CHECK IF CART HAS CUSTOM PRICE, ELSE CHECK LOCAL CUSTOM PRICE, ELSE PRODUCT PRICE
                      (cart.find(c => c.codigo === product.codigo)?.precio || customPrices[product.codigo] || product.precio).toLocaleString('es-AR')
                    }
                    <button
                      onClick={() => setEditingPrice(product.codigo)}
                      className="ml-1 text-slate-400 hover:text-indigo-600 transition-colors p-1"
                      title="Editar precio"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                    </button>
                    {customPrices[product.codigo] !== undefined && (
                      <span className="text-[9px] bg-red-100 text-red-700 px-1 rounded ml-1 font-bold">MOD</span>
                    )}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-center justify-center bg-slate-50 rounded-xl p-1 border border-slate-100 shrink-0 w-11">
                <button
                  onClick={() => onUpdateCart({ ...product, precio: customPrices[product.codigo] || product.precio, cantidad: qty + 1 })}
                  className="w-9 h-9 flex items-center justify-center bg-white text-indigo-600 rounded-lg shadow-sm border border-slate-200 active:scale-90 active:bg-indigo-600 active:text-white transition-all z-10"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
                </button>

                <div className="h-8 flex items-center justify-center relative">
                  <input
                    type="number"
                    inputMode="numeric"
                    className={`w-full text-center text-lg font-black focus:outline-none p-0 rounded-md transition-all ${qty > 0 ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-white text-slate-800 border-2 border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'}`}
                    value={qty === 0 ? "" : qty}
                    placeholder="0"
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => onUpdateCart({ ...product, precio: customPrices[product.codigo] || product.precio, cantidad: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <button
                  onClick={() => onUpdateCart({ ...product, precio: customPrices[product.codigo] || product.precio, cantidad: Math.max(0, qty - 1) })}
                  className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all active:scale-90 ${qty > 0 ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-300'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /></svg>
                </button>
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


    </div>
  );
};

export default Catalog;
