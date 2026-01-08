
import { Product, Customer, User } from './types';

export const VENDEDORES_INICIALES: User[] = [
  { nombre: 'Juan Pérez', pin: '1234', role: 'VENDEDOR', activo: true },
  { nombre: 'María García', pin: '4321', role: 'VENDEDOR', activo: true },
  { nombre: 'Administrador', pin: '0000', role: 'ADMIN', activo: true }
];

export const MOCK_CLIENTES: Customer[] = [
  { cliente_id: 'CL0001', cliente_nombre: 'Almacén Don Tito', direccion: 'Calle Falsa 123' },
  { cliente_id: 'CL0002', cliente_nombre: 'Supermercado Sol', direccion: 'Av. Libertador 4500' },
  { cliente_id: 'CL0003', cliente_nombre: 'Kiosco El Paso', direccion: 'Ruta 9 Km 20' },
  { cliente_id: 'CL0004', cliente_nombre: 'MiniMarket Express', direccion: 'Belgrano 890' }
];

export const MOCK_CATALOGO: Product[] = [
  { 
    codigo: '101', 
    denominacion: 'DULCE DE LECHE ILOLAY CLASICO 400 GR', 
    precio: 1540.00, 
    marca: 'ILOLAY', 
    activo: true,
    descripcion: 'El clásico dulce de leche argentino con la receta tradicional de Ilolay.'
  },
  { 
    codigo: '102', 
    denominacion: 'LECHE ENTERA ILOLAY LARGA VIDA 1 LT', 
    precio: 1250.00, 
    marca: 'ILOLAY', 
    activo: true
  },
  { 
    codigo: '201', 
    denominacion: 'QUESO ADLER CLASICO TRIANGULITO 100 GR', 
    precio: 1890.00, 
    marca: 'ADLER', 
    activo: true
  },
  { codigo: '202', denominacion: 'QUESO ADLER SALAMI TRIANGULITO 100 GR', precio: 1890.00, marca: 'ADLER', activo: true },
  { codigo: '301', denominacion: 'SALAME MILAN BAVARIA X KG', precio: 12500.00, marca: 'BAVARIA', activo: true },
  { codigo: '501', denominacion: 'QUESO REGGIANITO PUNTA DEL AGUA X KG', precio: 14500.00, marca: 'PUNTA DEL AGUA', activo: true },
];

export const MARCAS = Array.from(new Set(MOCK_CATALOGO.map(p => p.marca)));
