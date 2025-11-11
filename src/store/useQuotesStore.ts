import { create } from 'zustand';
import { Quote, QuoteItem, QuoteType, QuoteStatus } from '../types/quote';

interface QuotesState {
  quotes: Quote[];
  upsertQuote: (quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt' | 'numero'>, id?: string) => Quote;
  removeQuote: (id: string) => void;
  getQuoteById: (id: string) => Quote | undefined;
  updateQuoteStatus: (id: string, estado: QuoteStatus) => void;
}

// TODO: conectar API real
const mockQuotes: Quote[] = [
  {
    id: '1',
    numero: 'COT-2025-001',
    tipo: 'VENTA',
    cliente: {
      id: '1',
      name: 'Juan Pérez',
      email: 'juan@example.com',
      phone: '5555-1234',
      address: 'Ciudad de Guatemala',
      nit: '12345678',
    },
    vigenciaDias: 15,
    items: [
      {
        id: '1',
        source: 'PRODUCTO',
        refId: 'prod-1',
        nombre: 'iPhone 13 Pro Max 256GB',
        cantidad: 1,
        precioUnit: 8500.00,
        subtotal: 8500.00,
      },
      {
        id: '2',
        source: 'PRODUCTO',
        refId: 'prod-2',
        nombre: 'Funda Protectora',
        cantidad: 2,
        precioUnit: 150.00,
        subtotal: 300.00,
      },
    ],
    subtotal: 8800.00,
    impuestos: 0,
    total: 8800.00,
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-01-15T10:00:00Z',
    estado: 'ABIERTA',
    aplicarImpuestos: false,
    observaciones: 'Cliente interesado, seguimiento en 3 días',
  },
  {
    id: '2',
    numero: 'COT-2025-002',
    tipo: 'REPARACION',
    cliente: {
      id: '2',
      name: 'María González',
      email: 'maria@example.com',
      phone: '5555-5678',
      address: 'Zona 10, Guatemala',
      nit: '87654321',
    },
    vigenciaDias: 10,
    items: [
      {
        id: '1',
        source: 'REPUESTO',
        refId: 'rep-1',
        nombre: 'Pantalla iPhone 12 Pro Max Original OLED',
        cantidad: 1,
        precioUnit: 1250.00,
        subtotal: 1250.00,
        notas: 'Incluye instalación',
      },
      {
        id: '2',
        source: 'REPUESTO',
        refId: 'rep-2',
        nombre: 'Batería iPhone 12',
        cantidad: 1,
        precioUnit: 350.00,
        subtotal: 350.00,
      },
    ],
    manoDeObra: 200.00,
    subtotal: 1600.00,
    impuestos: 0,
    total: 1800.00,
    createdAt: '2025-01-16T14:30:00Z',
    updatedAt: '2025-01-16T14:30:00Z',
    estado: 'ABIERTA',
    aplicarImpuestos: false,
    observaciones: 'Garantía de 5 meses en pantalla y batería',
  },
  {
    id: '3',
    numero: 'COT-2025-003',
    tipo: 'VENTA',
    cliente: {
      id: '3',
      name: 'Carlos Rodríguez',
      email: 'carlos@example.com',
      phone: '5555-9012',
      address: 'Mixco, Guatemala',
      nit: '11223344',
    },
    vigenciaDias: 20,
    items: [
      {
        id: '1',
        source: 'PRODUCTO',
        refId: 'prod-3',
        nombre: 'Samsung Galaxy S23 Ultra',
        cantidad: 1,
        precioUnit: 9200.00,
        subtotal: 9200.00,
      },
    ],
    subtotal: 9200.00,
    impuestos: 0,
    total: 9200.00,
    createdAt: '2025-01-14T09:15:00Z',
    updatedAt: '2025-01-14T09:15:00Z',
    estado: 'CERRADA',
    aplicarImpuestos: false,
  },
];

export const useQuotesStore = create<QuotesState>((set, get) => ({
  quotes: mockQuotes,

  upsertQuote: (quoteData, id) => {
    const now = new Date().toISOString();
    
    if (id) {
      // Actualizar existente
      const updatedQuote = {
        ...quoteData,
        id,
        updatedAt: now,
        createdAt: get().quotes.find(q => q.id === id)?.createdAt || now,
        numero: get().quotes.find(q => q.id === id)?.numero || `COT-${new Date().getFullYear()}-${String(get().quotes.length + 1).padStart(3, '0')}`,
      } as Quote;

      set((state) => ({
        quotes: state.quotes.map(q => q.id === id ? updatedQuote : q),
      }));
      
      return updatedQuote;
    } else {
      // Crear nuevo
      const newQuote: Quote = {
        ...quoteData,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        numero: `COT-${new Date().getFullYear()}-${String(get().quotes.length + 1).padStart(3, '0')}`,
        createdAt: now,
        updatedAt: now,
      };
      
      set((state) => ({
        quotes: [newQuote, ...state.quotes],
      }));
      
      return newQuote;
    }
  },

  removeQuote: (id) => {
    set((state) => ({
      quotes: state.quotes.filter(q => q.id !== id),
    }));
  },

  getQuoteById: (id) => {
    return get().quotes.find(q => q.id === id);
  },

  updateQuoteStatus: (id, estado) => {
    set((state) => ({
      quotes: state.quotes.map(q => 
        q.id === id 
          ? { ...q, estado, updatedAt: new Date().toISOString() }
          : q
      ),
    }));
  },
}));
