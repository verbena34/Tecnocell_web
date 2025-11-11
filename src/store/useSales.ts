import { create } from 'zustand';
import { Sale, SaleStatus } from '../types/sale';

interface SalesState {
  sales: Sale[];
  upsertSale: (sale: Omit<Sale, 'id' | 'numero' | 'createdAt' | 'updatedAt'>, id?: string) => Sale;
  removeSale: (id: string) => void;
  getSaleById: (id: string) => Sale | undefined;
  updateSaleStatus: (id: string, estado: SaleStatus) => void;
  getTodaySales: () => Sale[];
  getCompletedSales: () => Sale[];
  getTotalRevenue: () => number;
}

// TODO: conectar API real - datos mock
const mockSales: Sale[] = [
  {
    id: '1',
    numero: 'V001',
    quoteId: '1', // COT-2025-001
    cliente: {
      id: '1',
      name: 'Juan Pérez',
      phone: '5555-1234',
      email: 'juan@example.com',
      nit: '12345678',
      address: 'Ciudad de Guatemala',
    },
    items: [
      {
        refId: 'prod-1',
        source: 'PRODUCTO',
        nombre: 'iPhone 13 Pro Max 256GB',
        cantidad: 1,
        precioUnit: 8500.00,
        subtotal: 8500.00,
      },
      {
        refId: 'prod-2',
        source: 'PRODUCTO',
        nombre: 'Funda Protectora',
        cantidad: 2,
        precioUnit: 150.00,
        subtotal: 300.00,
      },
    ],
    subtotal: 8800.00,
    impuestos: 0,
    total: 8800.00,
    payments: [
      {
        metodo: 'EFECTIVO',
        monto: 8800.00,
        fecha: '2025-01-15T14:30:00Z',
      },
    ],
    estado: 'PAGADA',
    createdAt: '2025-01-15T14:30:00Z',
    updatedAt: '2025-01-15T14:30:00Z',
  },
  {
    id: '2',
    numero: 'V002',
    quoteId: '3', // COT-2025-003
    cliente: {
      id: '3',
      name: 'Pedro Ramírez',
      phone: '5555-9012',
      email: 'pedro@example.com',
      address: 'Antigua Guatemala',
    },
    items: [
      {
        refId: 'prod-3',
        source: 'PRODUCTO',
        nombre: 'Samsung Galaxy S23 Ultra',
        cantidad: 1,
        precioUnit: 7200.00,
        subtotal: 7200.00,
      },
    ],
    subtotal: 7200.00,
    impuestos: 0,
    total: 7200.00,
    payments: [
      {
        metodo: 'TARJETA',
        monto: 7200.00,
        referencia: '4532',
        fecha: '2025-01-16T10:15:00Z',
      },
    ],
    estado: 'PAGADA',
    createdAt: '2025-01-16T10:15:00Z',
    updatedAt: '2025-01-16T10:15:00Z',
  },
];

export const useSales = create<SalesState>((set, get) => ({
  sales: mockSales,

  upsertSale: (saleData, id) => {
    const now = new Date().toISOString();
    
    if (id) {
      // Actualizar existente
      const updatedSale = {
        ...saleData,
        id,
        updatedAt: now,
        createdAt: get().sales.find(s => s.id === id)?.createdAt || now,
        numero: get().sales.find(s => s.id === id)?.numero || `V${String(get().sales.length + 1).padStart(3, '0')}`,
      } as Sale;

      set((state) => ({
        sales: state.sales.map(s => s.id === id ? updatedSale : s),
      }));
      
      return updatedSale;
    } else {
      // Crear nuevo
      const newSale: Sale = {
        ...saleData,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        numero: `V${String(get().sales.length + 1).padStart(3, '0')}`,
        createdAt: now,
        updatedAt: now,
      };
      
      set((state) => ({
        sales: [newSale, ...state.sales],
      }));
      
      return newSale;
    }
  },

  removeSale: (id) => {
    set((state) => ({
      sales: state.sales.filter(s => s.id !== id),
    }));
  },

  getSaleById: (id) => {
    return get().sales.find(s => s.id === id);
  },

  updateSaleStatus: (id, estado) => {
    set((state) => ({
      sales: state.sales.map(s => 
        s.id === id 
          ? { ...s, estado, updatedAt: new Date().toISOString() }
          : s
      ),
    }));
  },

  getTodaySales: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().sales.filter(s => {
      const saleDate = s.createdAt.split('T')[0];
      return saleDate === today && s.estado === 'PAGADA';
    });
  },

  getCompletedSales: () => {
    return get().sales.filter(s => s.estado === 'PAGADA');
  },

  getTotalRevenue: () => {
    return get().sales
      .filter(s => s.estado === 'PAGADA')
      .reduce((sum, sale) => sum + sale.total, 0);
  },
}));