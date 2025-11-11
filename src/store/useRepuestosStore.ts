import { create } from 'zustand';
import { Repuesto, RepuestoFilters, RepuestoFormData } from '../types/repuesto';

interface RepuestosState {
  repuestos: Repuesto[];
  filteredRepuestos: Repuesto[];
  filters: RepuestoFilters;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setRepuestos: (repuestos: Repuesto[]) => void;
  upsertRepuesto: (repuesto: RepuestoFormData, id?: string) => void;
  removeRepuesto: (id: string) => void;
  duplicateRepuesto: (id: string) => Repuesto | undefined;
  setFilters: (filters: Partial<RepuestoFilters>) => void;
  clearFilters: () => void;
  getRepuestoById: (id: string) => Repuesto | undefined;
  applyFilters: () => void;
}

const mockRepuestos: Repuesto[] = [
  {
    id: '1',
    nombre: 'Pantalla iPhone 12 Pro Max Original OLED',
    tipo: 'Pantalla',
    marca: 'Apple',
    linea: 'iPhone 12',
    modelo: 'A2411',
    compatibilidad: ['iPhone 12 Pro Max'],
    condicion: 'Original',
    color: 'Negro',
    precio: 1250.00,
    precioCosto: 950.00,
    proveedor: 'TechParts Guatemala',
    stock: 5,
    stockMinimo: 2,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['OLED', 'Touch 3D', 'True Tone'],
    activo: true,
    notas: 'Pantalla original con garantía de 3 meses',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    nombre: 'Batería Samsung Galaxy S23 Ultra',
    tipo: 'Batería',
    marca: 'Samsung',
    linea: 'Galaxy S23',
    modelo: 'SM-S918B',
    compatibilidad: ['Galaxy S23 Ultra'],
    condicion: 'OEM',
    precio: 85.00,
    precioCosto: 65.00,
    proveedor: 'Samsung Parts Central',
    stock: 12,
    stockMinimo: 5,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['5000mAh', 'Li-ion'],
    activo: true,
    notas: 'Batería de alta calidad con controlador integrado',
    createdAt: '2024-01-16T10:00:00Z',
    updatedAt: '2024-01-16T10:00:00Z'
  },
  {
    id: '3',
    nombre: 'Pantalla Xiaomi Redmi Note 12 Incell',
    tipo: 'Pantalla',
    marca: 'Xiaomi',
    linea: 'Redmi Note',
    modelo: '2211133C',
    compatibilidad: ['Redmi Note 12', 'Redmi Note 12S'],
    condicion: 'Genérico',
    color: 'Negro',
    precio: 185.00,
    precioCosto: 145.00,
    proveedor: 'Xiaomi Parts GT',
    stock: 8,
    stockMinimo: 3,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['Incell', 'FHD+'],
    activo: true,
    createdAt: '2024-01-17T10:00:00Z',
    updatedAt: '2024-01-17T10:00:00Z'
  },
  {
    id: '4',
    nombre: 'Conector de Carga iPhone 13',
    tipo: 'Conector',
    marca: 'Apple',
    linea: 'iPhone 13',
    compatibilidad: ['iPhone 13', 'iPhone 13 Mini'],
    condicion: 'OEM',
    precio: 45.00,
    precioCosto: 32.00,
    proveedor: 'Apple Components',
    stock: 1,
    stockMinimo: 3,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['Lightning', 'Flex'],
    activo: true,
    notas: 'Incluye flex de micrófono',
    createdAt: '2024-01-18T10:00:00Z',
    updatedAt: '2024-01-18T10:00:00Z'
  },
  {
    id: '5',
    nombre: 'Cámara Trasera Samsung Galaxy A54',
    tipo: 'Cámara',
    marca: 'Samsung',
    linea: 'Galaxy A',
    modelo: 'SM-A546B',
    compatibilidad: ['Galaxy A54 5G'],
    condicion: 'Original',
    precio: 125.00,
    precioCosto: 95.00,
    proveedor: 'Samsung Original Parts',
    stock: 6,
    stockMinimo: 2,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['50MP', 'OIS'],
    activo: true,
    createdAt: '2024-01-19T10:00:00Z',
    updatedAt: '2024-01-19T10:00:00Z'
  },
  {
    id: '6',
    nombre: 'Back Cover iPhone 14 Pro Deep Purple',
    tipo: 'Back Cover',
    marca: 'Apple',
    linea: 'iPhone 14',
    modelo: 'A2890',
    compatibilidad: ['iPhone 14 Pro'],
    condicion: 'Original',
    color: 'Morado Profundo',
    precio: 85.00,
    precioCosto: 68.00,
    proveedor: 'Premium Apple Parts',
    stock: 3,
    stockMinimo: 2,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['Titanio', 'MagSafe'],
    activo: true,
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: '7',
    nombre: 'Altavoz Motorola Edge 40',
    tipo: 'Altavoz',
    marca: 'Motorola',
    linea: 'Edge',
    compatibilidad: ['Edge 40', 'Edge 40 Neo'],
    condicion: 'OEM',
    precio: 25.00,
    precioCosto: 18.00,
    proveedor: 'Motorola Supply',
    stock: 15,
    stockMinimo: 5,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['Estéreo'],
    activo: true,
    createdAt: '2024-01-21T10:00:00Z',
    updatedAt: '2024-01-21T10:00:00Z'
  },
  {
    id: '8',
    nombre: 'Flex de Volumen Huawei P30 Pro',
    tipo: 'Flex',
    marca: 'Huawei',
    linea: 'P Series',
    modelo: 'VOG-L29',
    compatibilidad: ['P30 Pro'],
    condicion: 'Genérico',
    precio: 18.00,
    precioCosto: 12.00,
    proveedor: 'Huawei Compatible',
    stock: 10,
    stockMinimo: 4,
    imagenes: ['/api/placeholder/300/300'],
    tags: ['Botones laterales'],
    activo: true,
    createdAt: '2024-01-22T10:00:00Z',
    updatedAt: '2024-01-22T10:00:00Z'
  }
];

export const useRepuestosStore = create<RepuestosState>((set, get) => ({
  repuestos: mockRepuestos,
  filteredRepuestos: mockRepuestos,
  filters: {},
  isLoading: false,
  error: null,

  setRepuestos: (repuestos) => {
    set({ repuestos, filteredRepuestos: repuestos });
  },

  upsertRepuesto: (repuestoData, id) => {
    const now = new Date().toISOString();
    
    if (id) {
      // Actualizar existente
      set((state) => {
        const updatedRepuestos = state.repuestos.map(rep => 
          rep.id === id 
            ? { ...rep, ...repuestoData, updatedAt: now }
            : rep
        );
        return {
          repuestos: updatedRepuestos,
          filteredRepuestos: updatedRepuestos
        };
      });
    } else {
      // Verificar posibles duplicados antes de crear
      const { repuestos } = get();
      const posibleDuplicado = repuestos.find(rep => 
        rep.nombre.toLowerCase().trim() === repuestoData.nombre.toLowerCase().trim() &&
        rep.marca === repuestoData.marca &&
        rep.linea === repuestoData.linea &&
        rep.modelo === repuestoData.modelo
      );

      // Si hay un posible duplicado, aún permitir la creación (el usuario ya confirmaría en UI)
      const newRepuesto: Repuesto = {
        ...repuestoData,
        // Normalizar strings
        nombre: repuestoData.nombre.trim(),
        color: repuestoData.color?.trim() || '',
        notas: repuestoData.notas?.trim() || '',
        modelo: repuestoData.modelo?.trim() || '',
        linea: repuestoData.linea?.trim() || '',
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: now,
        updatedAt: now
      };
      
      set((state) => {
        const updatedRepuestos = [...state.repuestos, newRepuesto];
        return {
          repuestos: updatedRepuestos,
          filteredRepuestos: updatedRepuestos
        };
      });
    }
    
    // Reaplicar filtros después de modificar
    get().applyFilters();
  },

  removeRepuesto: (id) => {
    set((state) => {
      const filteredRepuestos = state.repuestos.filter(rep => rep.id !== id);
      return {
        repuestos: filteredRepuestos,
        filteredRepuestos: filteredRepuestos
      };
    });
    get().applyFilters();
  },

  duplicateRepuesto: (id) => {
    const original = get().repuestos.find(rep => rep.id === id);
    if (original) {
      const now = new Date().toISOString();
      const duplicated: Repuesto = {
        ...original,
        id: Date.now().toString(),
        nombre: `${original.nombre} (Copia)`,
        createdAt: now,
        updatedAt: now
      };
      
      set((state) => {
        const updatedRepuestos = [...state.repuestos, duplicated];
        return {
          repuestos: updatedRepuestos,
          filteredRepuestos: updatedRepuestos
        };
      });
      get().applyFilters();
      return duplicated;
    }
    return undefined;
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters }
    }));
    get().applyFilters();
  },

  clearFilters: () => {
    set({ filters: {} });
    get().applyFilters();
  },

  getRepuestoById: (id) => {
    return get().repuestos.find(rep => rep.id === id);
  },

  applyFilters: () => {
    const { repuestos, filters } = get();
    
    let filtered = repuestos.filter(rep => rep.activo);

    // Filtro de búsqueda (nombre, modelo, compatibilidad, tags)
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(rep => 
        rep.nombre.toLowerCase().includes(term) ||
        rep.modelo?.toLowerCase().includes(term) ||
        rep.compatibilidad?.some(comp => comp.toLowerCase().includes(term)) ||
        rep.tags?.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Filtro por tipo
    if (filters.tipo) {
      filtered = filtered.filter(rep => rep.tipo === filters.tipo);
    }

    // Filtro por marca
    if (filters.marca) {
      filtered = filtered.filter(rep => rep.marca === filters.marca);
    }

    // Filtro por línea
    if (filters.linea) {
      filtered = filtered.filter(rep => rep.linea === filters.linea);
    }

    // Filtro solo con stock
    if (filters.soloConStock) {
      filtered = filtered.filter(rep => rep.stock > 0);
    }

    // Filtro por rango de precio
    if (filters.precioMin !== undefined) {
      filtered = filtered.filter(rep => rep.precio >= filters.precioMin!);
    }
    if (filters.precioMax !== undefined) {
      filtered = filtered.filter(rep => rep.precio <= filters.precioMax!);
    }

    set({ filteredRepuestos: filtered });
  }
}));