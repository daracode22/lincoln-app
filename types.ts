
export enum OrderStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  ERROR = 'ERROR'
}

export interface Product {
  codigo: string;
  denominacion: string;
  precio: number;
  marca: string;
  activo: boolean;
  descripcion?: string;
}

export interface Customer {
  cliente_id: string;
  cliente_nombre: string;
  direccion?: string;
  email?: string;
  telefono?: string;
  cuit?: string;
  iva?: string;
  localidad?: string;
  zona?: string;
}

export interface CartItem extends Product {
  cantidad: number;
}

export interface Order {
  pedido_id: string;
  fecha_iso: string;
  vendedor: string;
  cliente_id: string;
  cliente_nombre: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  observacion: string;
  total: number;
  pdf_url?: string;
  estado: OrderStatus;
  items: CartItem[];
}

export type UserRole = 'VENDEDOR' | 'ADMIN';

export interface User {
  uid?: string; // Supabase UUID
  vendedor_id?: string;
  nombre: string;
  pin: string;
  role: UserRole;
  activo: boolean;
  telefono?: string;
}

export interface AppState {
  user: User | null;
  selectedCustomer: Customer | null;
  cart: CartItem[];
  currentStep: 'login' | 'customer' | 'catalog' | 'cart' | 'confirm' | 'history' | 'billing' | 'userManagement' | 'adminDashboard' | 'adminCustomers';
}
