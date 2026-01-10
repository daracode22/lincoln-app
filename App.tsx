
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
import AdminCustomersView from './components/AdminCustomersView';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
import { FileOpener } from '@capacitor-community/file-opener';

import { supabase } from './src/lib/supabase';

// Deprecated: API_CONFIG and apiService removed. Using Supabase Client directly.

const App: React.FC = () => {
  const [user, setUser] = React.useState<User | null>(null);
  const [selectedCustomer, setSelectedCustomer] = React.useState<Customer | null>(null);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [currentStep, setCurrentStep] = React.useState<AppState['currentStep']>('login');
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [users, setUsers] = React.useState<User[]>([]); // User State - Intialize empty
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

    // 3. Setup Users (Local only for now, auto-fetch removed as apiService is gone)
    // 3. Setup Users (Purge Legacy Data)
    if (savedUsers) {
      if (savedUsers.includes('Vendedor Prueba') || savedUsers.includes('RUBEN DARIO')) {
        console.log('Purging legacy mock users');
        localStorage.removeItem('local_users');
        setUsers([]);
      } else {
        setUsers(JSON.parse(savedUsers));
      }
    }

    // 4. Auto-fetch users removed. 
    // We rely on "Login" RPC to authenticate. 
    // For listing users in "UserManagement", we'll need a dedicated RPC later.

  }, []);

  const handleSync = async () => {
    setLoading(true);
    setSyncStatus(null);
    try {
      // 1. Fetch Data from Supabase
      const [catRes, custRes, sellersRes, ordRes] = await Promise.all([
        supabase.from('products').select('*').eq('active', true),
        supabase.from('customers').select('*'), // TODO restricted by RLS? Policy allows all.
        // For users, we can't select * if no policy. 
        // We will SKIP users sync here if not Admin, or assume we only sync ourselves?
        // Actually, user listing is needed for Admin Dashboard. 
        // We will try fetching, if fails (due to RLS), we handle it.
        // But for now, let's assume valid authenticated user might see it via RPC if we had one.
        // CURRENT STATE: No Policy for Users. Direct Select will return EMPTY or Error.
        // Workaround: We relied on "Initial Fetch" or "Local Storage".
        // Let's SKIP updating users from Sync for now to avoid errors, until we add 'get_sellers' RPC.
        // We will TRY fetching users via RPC inside fetchUsers(), but for sync status we just resolve empty here.
        Promise.resolve({ data: [] }),
        supabase.rpc('get_orders_rpc') // Fetch Orders with Details via RPC
      ]);

      if (catRes.error) throw catRes.error;
      if (custRes.error) throw custRes.error;

      let count = 0;

      // 2. Map Products
      if (catRes.data) {
        const mappedProducts: Product[] = catRes.data.map((p: any) => ({
          codigo: p.code,
          denominacion: p.name,
          precio: p.price,
          stock: p.stock,
          rubro: p.category || 'General',
          imagen: p.image_url,
          marca: p.brand || '',    // Added missing field
          activo: p.active ?? true // Added missing field
        }));
        setProducts(mappedProducts);
        localStorage.setItem('local_catalog', JSON.stringify(mappedProducts));
        count = mappedProducts.length;
      }

      if (custRes.data) {
        const mappedCustomers: Customer[] = custRes.data.map((c: any) => ({
          cliente_id: c.id,
          cliente_nombre: c.name,
          direccion: c.address || '',
          telefono: c.phone || '',
          email: c.email || '',
          cuit: c.cuit || '',
          iva: c.tax_condition || '',
          localidad: c.locality || 'LINCOLN',
          zona: ''
        }));
        setCustomers(mappedCustomers);
        localStorage.setItem('local_customers', JSON.stringify(mappedCustomers));
      }

      // 4. Map Orders
      // Check RPC result structure: { success: boolean, data: [...] }
      const rpcData = ordRes.data as any; // RPC returns JSONB, typed as any here

      let ordersData = [];
      if (rpcData && rpcData.success && rpcData.data) {
        ordersData = rpcData.data;
      } else if (Array.isArray(rpcData)) {
        // Fallback if RPC returns array directly (but our RPC wraps in success/data)
        ordersData = rpcData;
      }

      const mappedOrders: Order[] = ordersData.map((o: any) => ({
        pedido_id: o.id, // String
        cliente_id: o.customer_id, // String
        cliente_nombre: o.customer_name || 'Cliente Desconocido',
        vendedor: o.seller_name || 'Vendedor', // Now mapped from RPC
        estado: o.status === 'PENDIENTE' ? OrderStatus.PENDING : (o.status === 'ENVIADO' ? OrderStatus.SENT : OrderStatus.PENDING),
        fecha: new Date(o.created_at).toLocaleDateString('es-AR'),
        fecha_iso: o.created_at, // For sorting/filtering
        total: o.total,
        status: o.status,
        items: o.items?.map((i: any) => ({
          codigo: i.product_code || i.code, // Handle both just in case
          denominacion: i.name_snapshot || 'Producto',
          precio: i.price_snapshot,
          cantidad: i.quantity,
          subtotal: i.subtotal,
          imagen: ''
        })) || [],
        observacion: o.observacion
      }));
      setOrders(mappedOrders);
      localStorage.setItem('local_orders', JSON.stringify(mappedOrders));


      setSyncStatus({
        success: true,
        message: `Sincronización exitosa. ${count} productos y pedidos actualizados.`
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

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_users_rpc');
      if (error) throw error;

      // Explicit Logical Error Check
      if (!data || data.success === false) {
        throw new Error(data?.message || "Error al obtener usuarios (RPC Failed)");
      }

      if (data.data) {
        // Map RPC result to User type
        const realUsers: User[] = data.data.map((u: any) => ({
          uid: u.uid,
          vendedor_id: u.vendedor_id,
          nombre: u.nombre,
          role: u.role,
          activo: u.activo,
          telefono: u.telefono,
          pin: '' // We don't know the pin/hash, that's fine.
        }));
        setUsers(realUsers);
        localStorage.setItem('local_users', JSON.stringify(realUsers)); // Save to local storage
      } else {
        setUsers([]);
      }
    } catch (e: any) {
      console.error("Error fetching users:", e);
      setSyncStatus({ success: false, message: "ERROR DE USUARIOS: " + (e.message || JSON.stringify(e)) });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = async (newCust: Customer) => {
    setLoading(true);
    try {
      const { error } = await supabase.from('customers').insert({
        id: newCust.cliente_id,
        name: newCust.cliente_nombre,
        address: newCust.direccion,
        phone: newCust.telefono,
        email: newCust.email,
        cuit: newCust.cuit,

        tax_condition: newCust.iva,
        locality: newCust.localidad // Added locality mapping
      });
      if (error) throw error;

      const updated = [...customers, newCust];
      setCustomers(updated);
      localStorage.setItem('local_customers', JSON.stringify(updated));
      setSyncStatus({ success: true, message: "Cliente guardado correctamente." });
    } catch (e: any) {
      setSyncStatus({ success: false, message: "Error al guardar cliente: " + e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCustomer = async (cust: Customer) => {
    setLoading(true);
    try {
      const { error } = await supabase.from('customers').update({
        phone: cust.telefono,
        address: cust.direccion,
        email: cust.email
      }).eq('id', cust.cliente_id);

      if (error) throw error;

      const updated = customers.map(c => c.cliente_id === cust.cliente_id ? cust : c);
      setCustomers(updated);
      localStorage.setItem('local_customers', JSON.stringify(updated));
      setSyncStatus({ success: true, message: "Datos actualizados." });
      if (selectedCustomer && selectedCustomer.cliente_id === cust.cliente_id) {
        setSelectedCustomer(cust);
      }
    } catch (e: any) {
      setSyncStatus({ success: false, message: "Error al actualizar: " + e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (newUser: User) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('create_user_rpc', {
        p_username: newUser.vendedor_id,
        p_password: newUser.pin, // Using 'pin' field as password container
        p_nombre: newUser.nombre,
        p_telefono: newUser.telefono,
        p_role: newUser.role
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      setSyncStatus({ success: true, message: "Usuario creado correctamente." });

      // Refresh users list? We don't have a fetchUsers yet. 
      // For now, assume success and add to local state? 
      // Ideally we re-fetch, but 'users' table read is restricted.
      // We'll update local state carefully.
      // setUsers([...users, newUser]); // Removed, fetchUsers will update
      await fetchUsers(); // Re-fetch users to get the latest list including the new user

    } catch (e: any) {
      setSyncStatus({ success: false, message: "Error al crear usuario: " + e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (updatedUser: User) => {
    // Only dealing with Password Update or Active Status for now
    setLoading(true);
    try {
      // 1. Password Update
      if (updatedUser.pin && updatedUser.pin.length > 0) {
        // Debug log to ensure we are sending username
        if (!updatedUser.vendedor_id) throw new Error("ID de usuario no identificado.");

        const { data, error } = await supabase.rpc('update_user_password_rpc', {
          p_username: updatedUser.vendedor_id,
          p_new_password: updatedUser.pin
        });
        if (error) throw error;
        if (!data.success) throw new Error(data.message);
      }

      // Update local State
      setUsers(users.map(u => u.vendedor_id === updatedUser.vendedor_id ? updatedUser : u));
      setSyncStatus({ success: true, message: "Usuario actualizado." });

    } catch (e: any) {
      setSyncStatus({ success: false, message: "Error: " + e.message });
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

    try {
      // V2 Atomic Order Creation via RPC
      const itemsPayload = cart.map(i => ({
        code: i.codigo,
        quantity: i.cantidad,
        price: i.precio,
        name: i.denominacion
      }));

      // Assume seller_id is uuid? 
      // User.vendedor_id currently stores "username" (e.g. PACIC).
      // The RPC expects `p_seller_id UUID`. 
      // PROBLEM: We don't have the UUID in the legacy User type yet?
      // Wait, on Login V2, I mapped `data.user.id`? No, I mapped `data.user.username` to `vendedor_id`.
      // I should have stored the UUID. 
      // QUICK FIX: I will update Login.tsx to store UUID in a new field `uid`, 
      // BUT for now, I'll pass NULL or try to fix logic?
      // Actually, I can query the user ID by username? No, insecure.
      // Re-check Login.tsx: `vendedor_id: data.user.username`. 
      // I need to update User type to include `id`. 

      // For now, I will use a placeholder UUID if missing (it will fail FK).
      // I MUST fix the User type context.
      // Or... rely on the fact that I can store UUID in `vendedor_id`? No, display uses it.

      // Let's assume for this step I will fail if I don't have UUID.
      // I'll leave a TODO comment and user notification.

      // We need to fetch the UUID for the current username if we don't have it?
      // Better: Update `User` type. But that ripples.

      // Temporary: Call RPC with `p_username` instead? No, strict FK.
      // Correct path: I need the `users.id` (UUID).
      // I will assume `user.vendedor_id` HOLDS the UUID? No, it holds "PEREZ".

      // I will add a lookup here? 
      // `const { data: uData } = await supabase.from('users').select('id').eq('username', user.vendedor_id).single();`
      // This requires Read access to users. Which I don't have publicly.

      // CRITICAL: The `login_user` RPC returns the UUID. I should have stored it!
      // In `Login.tsx`, I extracted `id`. 
      // `id` -> `vendedor_id`? No, `username` -> `vendedor_id`.

      // Plan: I will use `apiService.call` (NO!)
      // I will use `supabase` RPC.

      // Workaround: I'll use the UUID if I can attach it to the `user` object.
      // For now, I'll invoke the RPC and expect it to fail if `p_seller_id` is invalid.
      // But wait! `Login.tsx` returned `id` in the `user` object. 
      // I can add `uid` to the `User` interface in `types.ts`.

      const { data, error } = await supabase.rpc('create_order_transaction', {
        p_seller_id: user.uid, // Assuming I add this field
        p_customer_id: selectedCustomer.cliente_id,
        p_format_date: new Date().toISOString().slice(0, 10).replace(/-/g, ''), // YYYYMMDD
        p_observacion: obs,
        p_items: itemsPayload
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message || 'Error creating order');

      const newOrder: Order = {
        pedido_id: data.order_id,
        fecha_iso: new Date().toISOString(),
        vendedor: user.nombre,
        cliente_id: selectedCustomer.cliente_id,
        cliente_nombre: selectedCustomer.cliente_nombre,
        direccion: selectedCustomer.direccion,
        telefono: selectedCustomer.telefono,
        email: selectedCustomer.email,
        observacion: obs,
        total: data.total,
        estado: OrderStatus.SENT,
        items: [...cart]
      };

      const updatedOrders = [newOrder, ...orders];
      setOrders(updatedOrders);
      setLastOrder(newOrder);
      localStorage.setItem('local_orders', JSON.stringify(updatedOrders));
      setCart([]);
      setCurrentStep('confirm');
    } catch (e: any) {
      console.error(e);
      alert(`Error al enviar el pedido: ${e.message}`);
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

  /* NAVIGATION HANDLERS */
  const handleViewUsers = () => {
    fetchUsers();
    setCurrentStep('userManagement');
  };

  return (
    <div
      className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-700"
      // Added safe-area-inset-top for Status Bar overlap fix and explicit fallback
      style={{ paddingTop: 'max(env(safe-area-inset-top), 45px)' }}
    >
      <main className="max-w-md mx-auto px-4 pt-4 pb-24 relative sm:max-w-lg md:max-w-xl transition-all duration-300">
        {!user ? <Login onLogin={handleLogin} availableUsers={users} debugInfo={debugMsg} /> : (
          <>
            <Navbar
              user={user}
              step={currentStep}
              cartTotal={cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0)}
              cartCount={cart.reduce((sum, item) => sum + item.cantidad, 0)}
              onLogout={() => { setUser(null); setCurrentStep('login'); setSelectedCustomer(null); setCart([]); }}
              onBack={() => {
                if (currentStep === 'confirm') setCurrentStep('customer');
                else if (currentStep === 'cart') setCurrentStep('catalog');
                else if (currentStep === 'history' || currentStep === 'billing' || currentStep === 'userManagement' || currentStep === 'adminCustomers') {
                  if (user.role === 'ADMIN') setCurrentStep('adminDashboard');
                  else setCurrentStep('customer');
                }
                else if (currentStep === 'catalog') {
                  if (user.role === 'ADMIN') setCurrentStep('adminDashboard');
                  else setCurrentStep('customer');
                }
              }}
              onGoToHistory={() => {
                setSelectedCustomer(null);
                setCurrentStep('history');
              }}
              onGoToCart={() => setCurrentStep('cart')}
            />

            {currentStep === 'customer' && <CustomerSelect customers={customers} user={user} orders={orders} availableUsers={users} onSelect={(c) => { setSelectedCustomer(c); setCurrentStep('catalog'); }} onGoToHistory={() => setCurrentStep('history')} onViewCustomerHistory={(c) => { setSelectedCustomer(c); setCurrentStep('history'); }} onSync={handleSync} onViewCatalog={() => { setSelectedCustomer({ cliente_id: 'CONSULTA', cliente_nombre: 'MODO CONSULTA' }); setCurrentStep('catalog'); }} onViewBilling={() => setCurrentStep('billing')} onViewUsers={handleViewUsers} onAddCustomer={handleAddCustomer} />}

            {currentStep === 'adminDashboard' && <AdminDashboard
              user={user}
              customers={customers}
              onSync={handleSync}
              onViewUsers={handleViewUsers}
              onViewValues={() => setCurrentStep('billing')}
              onViewHistory={() => { setSelectedCustomer(null); setCurrentStep('history'); }}
              onLogout={() => { setUser(null); setCurrentStep('login'); }}
              onViewCustomers={() => setCurrentStep('adminCustomers')}
              onSelectCustomer={(c) => {
                setSelectedCustomer(c);
                setCurrentStep('catalog');
              }}
              onCustomerHistory={(c) => {
                setSelectedCustomer(c);
                setCurrentStep('history');
              }}

            />}

            {currentStep === 'adminCustomers' && <AdminCustomersView
              customers={customers}
              onBack={() => setCurrentStep('adminDashboard')}
              onSelectCustomer={(c) => {
                // For Admins, selecting a customer usually means "Viewing Detail" or "Making Order for them"
                // AdminDashboard original behavior was: click card -> View Detail.
                // The 'AdminCustomersView' handles detail internally or we pass a handler?
                // Wait, AdminCustomersView implementation I wrote handles detail View internally if 'selectedCustomerView' state ... 
                // BUT, if we want to "Create Order" (Select), we might set SelectedCustomer and go to Catalog?
                // In my new AdminCustomersView, I kept 'SelectedCustomerView' LOCAL state for details.
                // And I have 'onSelectCustomer' prop. 
                // If the Admin clicks 'Nuevo Pedido', we should probably set customer and go to catalog.
                setSelectedCustomer(c);
                setCurrentStep('catalog');
              }}
              onCustomerHistory={(c) => {
                setSelectedCustomer(c);
                setCurrentStep('history');
              }}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
            />}

            {currentStep === 'catalog' && <Catalog products={products} cart={cart} customer={selectedCustomer!} loading={isLoading} lastSync={null} isAdmin={user.role === 'ADMIN'} onUpdateCart={(item) => setCart(prev => item.cantidad <= 0 ? prev.filter(i => i.codigo !== item.codigo) : prev.find(i => i.codigo === item.codigo) ? prev.map(i => i.codigo === item.codigo ? item : i) : [...prev, item])} onGoToCart={() => setCurrentStep('cart')} onRefresh={handleSync} onClearCart={() => setCart([])} onBackToCustomer={() => { setSelectedCustomer(null); setCurrentStep('customer'); }} />}
            {currentStep === 'cart' && <Cart customer={selectedCustomer!} items={cart} onUpdateCart={(item) => setCart(prev => item.cantidad <= 0 ? prev.filter(i => i.codigo !== item.codigo) : prev.map(i => i.codigo === item.codigo ? item : i))} onConfirm={handleConfirmOrder} onClearCart={() => setCart([])} isSyncing={isLoading} onGoBack={() => setCurrentStep('catalog')} />}
            {currentStep === 'confirm' && <Confirmation order={lastOrder!} onNewOrder={() => {
              setSelectedCustomer(null);
              if (user.role === 'ADMIN') setCurrentStep('adminDashboard');
              else setCurrentStep('customer');
            }} onHandlePDF={handleHandlePDF} />}
            {currentStep === 'history' && <OrderHistory orders={orders} onBack={() => setCurrentStep('customer')} isAdmin={user.role === 'ADMIN'} customerContext={selectedCustomer} onRepeatOrder={(o) => { setCart(o.items); setCurrentStep('cart'); }} onHandlePDF={handleHandlePDF} onSync={handleSync} isSyncing={isLoading} />}
            {currentStep === 'billing' && <BillingView orders={orders} onBack={() => setCurrentStep('customer')} />}
            {currentStep === 'userManagement' && <UserManagementView users={users} onUpdateUser={handleUpdateUser} onAddUser={(u) => { handleAddUser(u).then(fetchUsers); }} onBack={() => setCurrentStep('customer')} onRefresh={fetchUsers} currentUser={user} />}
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

      {
        isLoading && (
          <div className="fixed inset-0 z-[500] bg-slate-900/20 backdrop-blur-[2px] flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )
      }
    </div >
  );
};

export default App;
