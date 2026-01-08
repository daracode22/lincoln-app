
import * as React from 'react';
import { User, Customer, CartItem, Order, AppState, OrderStatus, Product } from './types';
import { VENDEDORES_INICIALES, MOCK_CATALOGO, MOCK_CLIENTES } from './constants';
import Navbar from './components/Navbar';
import Login from './components/Login';
import CustomerSelect from './components/CustomerSelect';
import Catalog from './components/Catalog';
import Cart from './components/Cart';
import Confirmation from './components/Confirmation';
import OrderHistory from './components/OrderHistory';
import BillingView from './components/BillingView';
import UserManagementView from './components/UserManagementView';
import AdminDashboard from './components/AdminDashboard';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
import { FileOpener } from '@capacitor-community/file-opener';

const API_CONFIG = {
  URL: 'https://script.google.com/macros/s/AKfycbyk8G09vsuAdMipkql7OWcDhGRAe7OGhLvEi15SrrgAlLXAomAVmzcc_qka9g4iOzrRTA/exec',
  TOKEN: 'DISTRI_MOVIL_SECRET_2025_#99'
};

const apiService = {
  call: async (action: string, payload: any = null) => {
    try {
      const url = new URL(API_CONFIG.URL);
      if (!payload) {
        url.searchParams.set('action', action);
        url.searchParams.set('token', API_CONFIG.TOKEN);
        url.searchParams.set('_t', Date.now().toString());
        const response = await fetch(url.toString());
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
      } else {
        const res = await fetch(API_CONFIG.URL, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ action, payload, token: API_CONFIG.TOKEN })
        });
        return { status: 'sent' };
      }
    } catch (e) {
      console.error(`API Error [${action}]:`, e);
      throw e;
    }
  }
};

const App: React.FC = () => {
  const [user, setUser] = React.useState<User | null>(null);
  const [selectedCustomer, setSelectedCustomer] = React.useState<Customer | null>(null);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [currentStep, setCurrentStep] = React.useState<AppState['currentStep']>('login');
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [users, setUsers] = React.useState<User[]>(VENDEDORES_INICIALES);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [lastOrder, setLastOrder] = React.useState<Order | null>(null);
  const [isLoading, setLoading] = React.useState(false);
  const [syncStatus, setSyncStatus] = React.useState<{ success: boolean; message: string } | null>(null);
  const [debugMsg, setDebugMsg] = React.useState<string>(""); // Debugging state


  React.useEffect(() => {
    // 1. Configure Status Bar to NOT overlay content
    if (Capacitor.isNativePlatform()) {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => { });
      StatusBar.setBackgroundColor({ color: '#f8fafc' }).catch(() => { }); // Match app bg
      StatusBar.setStyle({ style: Style.Light }).catch(() => { });
    }

    // 2. Load Local Data
    const savedCatalog = localStorage.getItem('local_catalog');
    const savedCustomers = localStorage.getItem('local_customers');
    const savedOrders = localStorage.getItem('local_orders');
    const savedUsers = localStorage.getItem('local_users');

    if (savedCatalog) {
      const parsed = JSON.parse(savedCatalog);
      const unique = Array.from(new Map(parsed.map((item: Product) => [item.codigo, item])).values());
      setProducts(unique as Product[]);
    }
    if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
    if (savedOrders) setOrders(JSON.parse(savedOrders));

    // 3. Setup Users (Local + Auto-fetch)
    if (savedUsers) {
      const parsedUsers: User[] = JSON.parse(savedUsers);
      const adminExists = parsedUsers.some(u => u.role === 'ADMIN');
      if (!adminExists) {
        const adminUser = VENDEDORES_INICIALES.find(u => u.role === 'ADMIN');
        if (adminUser) parsedUsers.push(adminUser);
      }
      setUsers(parsedUsers);
    } else {
      setUsers(VENDEDORES_INICIALES);
    }

    // 4. Auto-fetch users for first login
    apiService.call('getUsers').then((sellers: any) => {
      if (Array.isArray(sellers)) {
        const newUsers: User[] = sellers.map((s: any) => ({
          vendedor_id: String(s.VENDEDOR_ID || s.vendedor_id || ''),
          nombre: String(s.NOMBRE || s.nombre || ''),
          pin: String(s.PIN || s.pin || '0000'),
          telefono: String(s.TELEFONO || s.telefono || ''),
          role: ((String(s.ROL || s.role || 'VENDEDOR').toUpperCase()) === 'ADMIN' ? 'ADMIN' : 'VENDEDOR') as 'ADMIN' | 'VENDEDOR',
          activo: true
        })).filter(u => u.vendedor_id && u.vendedor_id.length > 0);

        if (newUsers.length > 0) {
          const adminExists = newUsers.some(u => u.role === 'ADMIN');
          if (!adminExists) {
            const adminUser = VENDEDORES_INICIALES.find(u => u.role === 'ADMIN');
            if (adminUser) newUsers.push(adminUser);
          }
          setUsers(newUsers);
          localStorage.setItem('local_users', JSON.stringify(newUsers));
        }
      }
    }).catch(e => console.error("Auto-fetch users failed:", e));

  }, []);

  const handleSync = async () => {
    setLoading(true);
    setSyncStatus(null);
    // DEBUG: Capture response type
    let debugType = "Sin respuesta";
    try {
      if (user?.role === 'ADMIN') {
        await apiService.call('syncCatalog');
      }

      const [cat, cust, ord, sellers] = await Promise.all([
        apiService.call('getCatalog'),
        apiService.call('getCustomers'),
        apiService.call('getOrders'),
        apiService.call('getUsers')
      ]);

      let count = 0;
      if (Array.isArray(cat)) {
        // Deduplicate products by code
        const uniqueProducts = Array.from(new Map(cat.map(item => [item.codigo, item])).values());
        setProducts(uniqueProducts);
        localStorage.setItem('local_catalog', JSON.stringify(uniqueProducts));
        count = uniqueProducts.length;
      }
      if (Array.isArray(cust)) {
        const newCustomers: Customer[] = cust.map((c: any) => ({
          cliente_id: String(c.ID || c.id || c.cliente_id || c.CLIENTE_ID || c.CLIENTE_ID || ''),
          cliente_nombre: String(c.NOMBRE || c.nombre || c.cliente_nombre || c.Cliente || c.CLIENTE || ''),
          direccion: String(c.DIRECCION || c.direccion || c.Direccion || ''),
          telefono: String(c.TELEFONO || c.telefono || c.Telefono || c.CELULAR || c.Celular || ''),
          email: String(c.EMAIL || c.email || ''),
          cuit: String(c.CUIL || c.cuil || c.CUIT || c.cuit || ''),
          iva: String(c.IVA || c.iva || ''),
          localidad: String(c.LOCALIDAD || c.localidad || ''),
          zona: String(c.ZONA || c.zona || '')
        }));
        setCustomers(newCustomers);
        localStorage.setItem('local_customers', JSON.stringify(newCustomers));
      }
      if (Array.isArray(ord)) { setOrders(ord); localStorage.setItem('local_orders', JSON.stringify(ord)); }
      if (Array.isArray(sellers)) {
        debugType = `LISTA (${sellers.length})`;
        // Map backend sellers to internal User type
        const newUsers: User[] = sellers.map((s: any) => ({
          vendedor_id: String(s.VENDEDOR_ID || s.vendedor_id || '').trim(),
          nombre: String(s.NOMBRE || s.nombre || '').trim(),
          pin: String(s.PIN || s.pin || '0000').trim(),
          telefono: String(s.TELEFONO || s.telefono || ''),
          role: (String(s.ROL || s.role || 'VENDEDOR').toUpperCase()) as 'ADMIN' | 'VENDEDOR',
          activo: true
        })).filter(u => u.vendedor_id && u.vendedor_id.length > 0);

        // Merge with existing Admin if needed, or just trust the sheet. 
        // We'll trust the sheet but ensure Admin exists if not in sheet? 
        // Actually, let's just use what comes from sheet + local fallback if empty.
        if (newUsers.length > 0) {
          // Ensure Admin exists
          const adminExists = newUsers.some(u => u.role === 'ADMIN');
          if (!adminExists) {
            const adminUser = VENDEDORES_INICIALES.find(u => u.role === 'ADMIN');
            if (adminUser) newUsers.push(adminUser);
          }
          setUsers(newUsers);
          localStorage.setItem('local_users', JSON.stringify(newUsers));
        }
      }

      setSyncStatus({
        success: true,
        message: `Sincronización exitosa. ${count} productos actualizados.`
      });
    } catch (e: any) {
      console.error(e);
      setSyncStatus({
        success: false,
        message: `Error: ${e.message || JSON.stringify(e)}`
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = async (newCust: Customer) => {
    setLoading(true);
    try {
      await apiService.call('createCustomer', newCust);
      const updated = [...customers, newCust];
      setCustomers(updated);
      localStorage.setItem('local_customers', JSON.stringify(updated));
      setSyncStatus({ success: true, message: "Cliente guardado correctamente." });
    } catch (e) {
      setSyncStatus({ success: false, message: "Error al guardar cliente." });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCustomer = async (cust: Customer) => {
    setLoading(true);
    try {
      await apiService.call('updateCustomer', cust);
      const updated = customers.map(c => c.cliente_id === cust.cliente_id ? cust : c);
      setCustomers(updated);
      localStorage.setItem('local_customers', JSON.stringify(updated));
      setSyncStatus({ success: true, message: "Teléfono actualizado." });
      if (selectedCustomer && selectedCustomer.cliente_id === cust.cliente_id) {
        setSelectedCustomer(cust);
      }
    } catch (e) {
      setSyncStatus({ success: false, message: "Error al actualizar teléfono." });
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (newUser: User) => {
    setLoading(true);
    try {
      // Generate ID if missing (Simple timestamp based)
      const userWithId = { ...newUser, vendedor_id: newUser.vendedor_id || `V${Date.now().toString().slice(-4)}` };

      await apiService.call('createUser', userWithId);

      const updated = [...users, userWithId];
      setUsers(updated);
      localStorage.setItem('local_users', JSON.stringify(updated));
      setSyncStatus({ success: true, message: "Vendedor guardado correctamente." });
    } catch (e) {
      setSyncStatus({ success: false, message: "Error al guardar vendedor." });
    } finally {
      setLoading(false);
    }
  };

  /* 
   * NEW: Generate Order ID in format YYYYMMDD-XXXX (YearMonthDay-Sequence)
   */
  const generateOrderId = (allOrders: Order[]): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const datePrefix = `${year}${month}${day}`;

    // Find all orders with this date prefix
    const todaysOrders = allOrders.filter(o => o.pedido_id.startsWith(datePrefix));

    let maxSeq = 0;
    todaysOrders.forEach(o => {
      const parts = o.pedido_id.split('-');
      if (parts.length === 2) {
        const seq = parseInt(parts[1], 10);
        if (!isNaN(seq) && seq > maxSeq) {
          maxSeq = seq;
        }
      }
    });

    const nextSeq = String(maxSeq + 1).padStart(4, '0');
    return `${datePrefix}-${nextSeq}`;
  };

  const handleConfirmOrder = async (obs: string) => {
    if (!user || !selectedCustomer || cart.length === 0) return;
    setLoading(true);
    const orderTotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

    const newOrderId = generateOrderId(orders);

    const newOrder: Order = {
      pedido_id: newOrderId,
      fecha_iso: new Date().toISOString(),
      vendedor: user.nombre,
      cliente_id: selectedCustomer.cliente_id,
      cliente_nombre: selectedCustomer.cliente_nombre,
      direccion: selectedCustomer.direccion,
      telefono: selectedCustomer.telefono,
      email: selectedCustomer.email,
      observacion: obs,
      total: orderTotal,
      estado: OrderStatus.SENT,
      items: [...cart]
    };
    try {
      await apiService.call('createOrder', newOrder);
      const updatedOrders = [newOrder, ...orders];
      setOrders(updatedOrders);
      setLastOrder(newOrder);
      localStorage.setItem('local_orders', JSON.stringify(updatedOrders));
      setCart([]);
      setCurrentStep('confirm');
    } catch (e) {
      alert("Error al enviar el pedido. Por favor, intente nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleHandlePDF = async (order: Order, mode: 'download' | 'share') => {
    const doc = new jsPDF();
    const purple = [79, 70, 229];
    const black = [30, 41, 59];
    const gray = [100, 116, 139];

    doc.setFillColor(purple[0], purple[1], purple[2]);
    doc.rect(0, 0, 210, 25, 'F'); // Restored original height

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('PROVEEDURÍA DE ALIMENTOS LINCOLN', 15, 12);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text('DISTRIBUCIÓN MAYORISTA - COMPROBANTE DE PEDIDO INTERNO', 15, 17);

    let y = 35;
    doc.setTextColor(purple[0], purple[1], purple[2]);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('CLIENTE', 15, y);
    doc.setTextColor(black[0], black[1], black[2]);
    doc.setFontSize(10);
    doc.text(order.cliente_nombre.toUpperCase(), 15, y + 5);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(gray[0], gray[1], gray[2]);
    doc.text(`Dirección: ${order.direccion || 'S/D'}`, 15, y + 10);
    if (order.telefono) doc.text(`Tel: ${order.telefono}`, 15, y + 14);

    doc.setTextColor(purple[0], purple[1], purple[2]);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('PEDIDO', 120, y);
    doc.setTextColor(black[0], black[1], black[2]);
    doc.setFontSize(9);
    doc.text(`NÚMERO: #${order.pedido_id}`, 120, y + 5);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha: ${new Date(order.fecha_iso).toLocaleDateString('es-AR')}`, 120, y + 9);
    doc.text(`Vendedor: ${order.vendedor.toUpperCase()}`, 120, y + 13);

    y += 22;
    doc.setFillColor(248, 250, 252);
    doc.rect(15, y, 180, 10, 'F');
    doc.setFontSize(7);
    doc.setTextColor(gray[0], gray[1], gray[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTAS:', 18, y + 6);
    doc.setTextColor(black[0], black[1], black[2]);
    doc.setFont('helvetica', 'italic');
    doc.text(order.observacion || 'Sin observaciones', 30, y + 6);

    autoTable(doc, {
      startY: y + 14,
      head: [['CANT', 'CÓD', 'DESCRIPCIÓN PRODUCTO', 'P. UNIT', 'SUBTOTAL']],
      body: order.items.map(i => [
        i.cantidad,
        i.codigo,
        i.denominacion.toUpperCase(),
        `$${i.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
        `$${(i.cantidad * i.precio).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`
      ]),
      headStyles: { fillColor: [51, 65, 85], fontSize: 8, halign: 'center', cellPadding: 2 },
      styles: { fontSize: 7, cellPadding: 2, font: 'helvetica' },
      columnStyles: {
        0: { halign: 'center', cellWidth: 15 },
        1: { halign: 'center', cellWidth: 15 },
        3: { halign: 'right', cellWidth: 30 },
        4: { halign: 'right', cellWidth: 30 }
      },
      margin: { left: 15, right: 15, bottom: 20 },
      didDrawPage: (data) => {
        doc.setFontSize(6);
        doc.setTextColor(150);
        doc.text(`Página ${data.pageNumber}`, 105, 290, { align: 'center' } as any);
      }
    });

    let finalY = (doc as any).lastAutoTable.finalY;
    if (finalY > 260) { doc.addPage(); finalY = 20; } else { finalY += 10; }

    doc.setFillColor(purple[0], purple[1], purple[2]);
    doc.rect(130, finalY, 65, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL:', 135, finalY + 7.5);
    doc.setFontSize(11);
    doc.text(`$${order.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`, 190, finalY + 8, { align: 'right' } as any);

    if (Capacitor.isNativePlatform()) {
      try {
        const base64Data = doc.output('datauristring').split(',')[1];
        const fileName = `Lincoln_Pedido_${order.pedido_id}.pdf`;

        if (mode === 'share') {
          const savedFile = await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Cache
          });

          await Share.share({
            title: `Pedido ${order.pedido_id}`,
            text: `Adjunto comprobante de pedido ${order.pedido_id} - Cliente: ${order.cliente_nombre}`,
            url: savedFile.uri,
            dialogTitle: 'Compartir Pedido'
          });
        } else {
          // Download Mode: Save to Documents
          await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Documents
          });

          if (confirm(`PDF guardado en Documentos.\n¿Desea abrir el archivo ahora?`)) {
            try {
              // We need the absolute path to open it
              const result = await Filesystem.getUri({
                path: fileName,
                directory: Directory.Documents
              });

              await FileOpener.open({
                filePath: result.uri,
                contentType: 'application/pdf',
              });
            } catch (openerError) {
              console.error("Error opening file:", openerError);
              alert("No se pudo abrir el archivo automáticamente. Búsquelo en Documentos.");
            }
          }
        }

      } catch (e) {
        console.error("Error PDF native:", e);
        alert("No se pudo procesar el PDF.");
      }
    } else {
      // Web fallback
      if (mode === 'download') {
        doc.save(`Lincoln_Pedido_${order.pedido_id}.pdf`);
      } else {
        const text = `*Proveeduría Lincoln*\nPedido: #${order.pedido_id}\nCliente: ${order.cliente_nombre}\nTotal: $${order.total.toLocaleString('es-AR')}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
      }
    }
  };

  const handleLogin = async (u: User) => {
    setUser(u);
    if (u.role === 'ADMIN') {
      setCurrentStep('adminDashboard');
    } else {
      setCurrentStep('customer');
    }
    await handleSync();
  };

  return (
    <div
      className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-700"
      // Added safe-area-inset-top for Status Bar overlap fix and explicit fallback
      style={{ paddingTop: 'max(env(safe-area-inset-top), 45px)' }}
    >
      {user && (
        <Navbar
          user={user}
          step={currentStep}
          cartTotal={cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0)}
          cartCount={cart.reduce((sum, item) => sum + item.cantidad, 0)}
          onLogout={() => { setUser(null); setCurrentStep('login'); setSelectedCustomer(null); setCart([]); }}
          onBack={() => {
            if (currentStep === 'confirm') setCurrentStep('customer');
            else if (currentStep === 'cart') setCurrentStep('catalog');
            else if (currentStep === 'history' || currentStep === 'billing' || currentStep === 'userManagement') {
              if (user.role === 'ADMIN') setCurrentStep('adminDashboard');
              else setCurrentStep('customer');
            }
            else if (currentStep === 'catalog') {
              if (selectedCustomer?.cliente_id === 'CONSULTA' && user.role === 'ADMIN') setCurrentStep('adminDashboard');
              else setCurrentStep('customer');
            }
            else if (currentStep === 'adminDashboard') {
              // Should logout or stay? The logout button is separate, but back here could do nothing or logout.
              // Let's assume onLogout handles logout, back here does nothing or confirm logout?
              // The navbar default back button might hide if we are at root level (like customer select).
              // For Admin, adminDashboard IS the root.
            }
            else setCurrentStep('customer');
          }}
          onGoToHistory={() => { setSelectedCustomer(null); setCurrentStep('history'); }}
          onGoToCart={() => setCurrentStep('cart')}
        />
      )}

      <main className="max-w-md mx-auto px-4 pt-4 pb-24 relative sm:max-w-lg md:max-w-xl transition-all duration-300">
        {!user ? <Login onLogin={handleLogin} availableUsers={users} debugInfo={debugMsg} /> : (
          <>
            {currentStep === 'customer' && <CustomerSelect customers={customers} user={user} orders={orders} availableUsers={users} onSelect={(c) => { setSelectedCustomer(c); setCurrentStep('catalog'); }} onGoToHistory={() => setCurrentStep('history')} onViewCustomerHistory={(c) => { setSelectedCustomer(c); setCurrentStep('history'); }} onSync={handleSync} onViewCatalog={() => { setSelectedCustomer({ cliente_id: 'CONSULTA', cliente_nombre: 'MODO CONSULTA' }); setCurrentStep('catalog'); }} onViewBilling={() => setCurrentStep('billing')} onViewUsers={() => setCurrentStep('userManagement')} onAddCustomer={handleAddCustomer} />}
            {currentStep === 'adminDashboard' && <AdminDashboard
              user={user}
              customers={customers}
              onSync={handleSync}
              onViewUsers={() => setCurrentStep('userManagement')}
              onViewValues={() => setCurrentStep('billing')}
              onViewHistory={() => setCurrentStep('history')}
              onLogout={() => { setUser(null); setCurrentStep('login'); }}
              onSelectCustomer={(c) => {
                // Admin selecting a customer from their list -> Go to catalog acting as that customer?
                // Or just "View History"? The user said "listamos los clientes". 
                // Let's assume view history or catalog for now. The previous CustomerSelect let them "Armar Pedido".
                // Let's allow "Armar Pedido" behavior:
                setSelectedCustomer(c);
                setCurrentStep('catalog');
              }}
              onCustomerHistory={(c) => {
                setSelectedCustomer(c);
                setCurrentStep('history');
              }}
              onUpdateCustomer={handleUpdateCustomer}
            />}
            {currentStep === 'catalog' && <Catalog products={products} cart={cart} customer={selectedCustomer!} loading={isLoading} lastSync={null} isAdmin={user.role === 'ADMIN'} onUpdateCart={(item) => setCart(prev => item.cantidad <= 0 ? prev.filter(i => i.codigo !== item.codigo) : prev.find(i => i.codigo === item.codigo) ? prev.map(i => i.codigo === item.codigo ? item : i) : [...prev, item])} onGoToCart={() => setCurrentStep('cart')} onRefresh={handleSync} onClearCart={() => setCart([])} onBackToCustomer={() => { setSelectedCustomer(null); setCurrentStep('customer'); }} />}
            {currentStep === 'cart' && <Cart customer={selectedCustomer!} items={cart} onUpdateCart={(item) => setCart(prev => item.cantidad <= 0 ? prev.filter(i => i.codigo !== item.codigo) : prev.map(i => i.codigo === item.codigo ? item : i))} onConfirm={handleConfirmOrder} onClearCart={() => setCart([])} isSyncing={isLoading} onGoBack={() => setCurrentStep('catalog')} />}
            {currentStep === 'confirm' && <Confirmation order={lastOrder!} onNewOrder={() => { setSelectedCustomer(null); setCurrentStep('customer'); }} onHandlePDF={handleHandlePDF} />}
            {currentStep === 'history' && <OrderHistory orders={orders} onBack={() => setCurrentStep('customer')} isAdmin={user.role === 'ADMIN'} customerContext={selectedCustomer} onRepeatOrder={(o) => { setCart(o.items); setCurrentStep('cart'); }} onHandlePDF={handleHandlePDF} onSync={handleSync} isSyncing={isLoading} />}
            {currentStep === 'billing' && <BillingView orders={orders} onBack={() => setCurrentStep('customer')} />}
            {currentStep === 'userManagement' && <UserManagementView users={users} onUpdateUser={async (u) => {
              setLoading(true);
              try {
                await apiService.call('updateUser', u);
                const updated = users.map(old => old.vendedor_id === u.vendedor_id ? u : old);
                setUsers(updated);
                localStorage.setItem('local_users', JSON.stringify(updated));
                setSyncStatus({ success: true, message: 'Usuario actualizado correctamente' });
              } catch (e) {
                setSyncStatus({ success: false, message: 'Error al actualizar usuario' });
              } finally {
                setLoading(false);
              }
            }} onAddUser={handleAddUser} onBack={() => setCurrentStep('customer')} />}
          </>
        )}
      </main>

      {syncStatus && (
        <div className="fixed inset-0 z-[600] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-6 animate-in">
          <div className="bg-white w-full max-w-xs rounded-[2rem] p-8 shadow-2xl text-center border border-white">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${syncStatus.success ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
              {syncStatus.success ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              )}
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">{syncStatus.success ? 'Sincronizado' : 'Error'}</h3>
            <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest leading-relaxed mb-6">{syncStatus.message}</p>
            <button
              onClick={() => setSyncStatus(null)}
              className="w-full bg-slate-900 text-white h-12 rounded-full font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all shadow-lg"
            >
              ENTENDIDO
            </button>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="fixed inset-0 z-[500] bg-slate-900/20 backdrop-blur-[2px] flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};

export default App;
