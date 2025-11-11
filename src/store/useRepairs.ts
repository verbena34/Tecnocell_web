import { create } from 'zustand';
import { Repair, RepairFormData, RepairStatus, RepairPriority, StateChangeRequest, StateHistoryEntry } from '../types/repair';

interface RepairState {
  repairs: Repair[];
  selectedRepair: Repair | null;
  isLoading: boolean;
  error: string | null;
  usedStickerNumbers: Set<string>; // Para validar unicidad
  
  // Actions
  setRepairs: (repairs: Repair[]) => void;
  addRepair: (repairData: RepairFormData) => Promise<string>;
  updateRepair: (id: string, updates: Partial<Repair>) => Promise<void>;
  deleteRepair: (id: string) => Promise<void>;
  setSelectedRepair: (repair: Repair | null) => void;
  changeRepairState: (id: string, stateChange: StateChangeRequest) => Promise<void>;
  validateStickerUniqueness: (sticker: string, excludeId?: string) => boolean;
  
  // Getters
  getRepairsByStatus: (status: RepairStatus) => Repair[];
  getRepairsByTechnician: (technicianId: string) => Repair[];
  searchRepairs: (query: string) => Repair[];
}

// Datos mock iniciales actualizados
const mockRepairs: Repair[] = [
  {
    id: "REP001",
    clienteNombre: "Juan Pérez",
    clienteTelefono: "5551-2345",
    recepcion: {
      tipoEquipo: "Telefono",
      marca: "Apple",
      modelo: "iPhone 12 Pro Max",
      color: "Azul Pacífico",
      imeiSerie: "123456789012345",
      accesoriosRecibidos: {
        chip: true,
        estuche: true,
        memoriaSD: false,
        cargador: false,
        otrosAccesorios: "Protector de pantalla"
      },
      estadoFisico: "Pantalla rota en esquina superior derecha, funciona el tactil",
      diagnosticoInicial: "Pantalla rota, tactil responde correctamente",
      fotosRecepcion: ["/mock/repair1_front.jpg", "/mock/repair1_back.jpg"],
      fechaRecepcion: new Date().toISOString().split('T')[0],
      userRecepcion: "Ana López"
    },
    estado: "EN_PROCESO",
    subEtapa: "DIAGNOSTICO",
    prioridad: "ALTA",
    tecnicoAsignado: "Carlos Mendoza",
    fechaIngreso: new Date().toISOString().split('T')[0],
    garantiaDias: 30,
    historialEstados: [
      {
        id: "hist1",
        estado: "RECIBIDA",
        nota: "Equipo recibido con pantalla rota",
        fotos: ["/mock/repair1_received.jpg"],
        timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 horas atrás
        user: "Ana López"
      },
      {
        id: "hist2",
        estado: "EN_PROCESO",
        subEtapa: "DIAGNOSTICO",
        nota: "Iniciando diagnóstico completo del dispositivo",
        fotos: [],
        timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hora atrás
        user: "Carlos Mendoza"
      }
    ],
    items: [
      {
        id: "1",
        productId: "P001",
        nombre: "Pantalla iPhone 12 Pro Max Original",
        cantidad: 1,
        precioUnit: 280.00,
        subtotal: 280.00
      }
    ],
    manoDeObra: 50.00,
    subtotal: 280.00,
    impuestos: 39.60,
    total: 369.60,
    saldoAnticipo: 50.00, // Ejemplo: anticipo Q300, gastó Q250 en repuestos
    totalInvertido: 250.00, // Total gastado en repuestos
    totalGanancia: 119.60, // Ganancia después de costos
    fotosFinales: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "REP002", 
    clienteNombre: "María García",
    clienteTelefono: "5555-6789",
    recepcion: {
      tipoEquipo: "Telefono",
      marca: "Samsung",
      modelo: "Galaxy S21",
      color: "Negro",
      imeiSerie: "987654321098765",
      accesoriosRecibidos: {
        chip: true,
        estuche: false,
        memoriaSD: true,
        cargador: true
      },
      estadoFisico: "Buen estado físico, no enciende",
      diagnosticoInicial: "No enciende, posible problema de batería",
      fotosRecepcion: ["/mock/repair2_front.jpg"],
      fechaRecepcion: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      userRecepcion: "Pedro Ramírez"
    },
    estado: "RECIBIDA",
    prioridad: "MEDIA",
    fechaIngreso: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    garantiaDias: 30,
    historialEstados: [
      {
        id: "hist3",
        estado: "RECIBIDA",
        nota: "Equipo recibido para diagnóstico de batería",
        fotos: ["/mock/repair2_received.jpg"],
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        user: "Pedro Ramírez"
      }
    ],
    items: [
      {
        id: "2",
        nombre: "Diagnóstico inicial",
        cantidad: 1,
        precioUnit: 25.00,
        subtotal: 25.00
      }
    ],
    manoDeObra: 0.00,
    subtotal: 25.00,
    impuestos: 3.00,
    total: 28.00,
    saldoAnticipo: 100.00, // Ejemplo: anticipo Q150, gastó Q50 en diagnóstico
    totalInvertido: 50.00,
    totalGanancia: 128.00, // Q150 + Q28 - Q50
    fotosFinales: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: "REP003",
    clienteNombre: "Roberto Silva",
    clienteTelefono: "5556-1234",
    recepcion: {
      tipoEquipo: "Telefono",
      marca: "Xiaomi",
      modelo: "Redmi Note 11",
      color: "Azul",
      accesoriosRecibidos: {
        chip: false,
        estuche: false,
        memoriaSD: false,
        cargador: false
      },
      estadoFisico: "Excelente estado físico",
      diagnosticoInicial: "Cambio de cristal templado y aplicación de funda",
      fotosRecepcion: ["/mock/repair3_front.jpg", "/mock/repair3_back.jpg"],
      fechaRecepcion: new Date(Date.now() - 172800000).toISOString().split('T')[0],
      userRecepcion: "Ana López"
    },
    estado: "ENTREGADA",
    prioridad: "BAJA",
    tecnicoAsignado: "Ana López",
    fechaIngreso: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    fechaCierre: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    garantiaDias: 15,
    stickerSerieInterna: "EMR001",
    stickerUbicacion: "chasis",
    historialEstados: [
      {
        id: "hist4",
        estado: "RECIBIDA",
        nota: "Equipo para mantenimiento preventivo",
        fotos: [],
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        user: "Ana López"
      },
      {
        id: "hist5",
        estado: "EN_PROCESO",
        subEtapa: "PRUEBAS",
        nota: "Aplicando cristal templado y funda protectora",
        fotos: ["/mock/repair3_process.jpg"],
        timestamp: new Date(Date.now() - 129600000).toISOString(),
        user: "Ana López"
      },
      {
        id: "hist6",
        estado: "COMPLETADA",
        nota: "Trabajo completado exitosamente",
        fotos: ["/mock/repair3_completed.jpg"],
        timestamp: new Date(Date.now() - 90000000).toISOString(),
        user: "Ana López"
      },
      {
        id: "hist7",
        estado: "ENTREGADA",
        nota: "Equipo entregado al cliente con garantía de 15 días",
        fotos: [],
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        user: "Ana López"
      }
    ],
    items: [
      {
        id: "3",
        productId: "P015",
        nombre: "Cristal Templado Redmi Note 11",
        cantidad: 1,
        precioUnit: 15.00,
        subtotal: 15.00
      },
      {
        id: "4",
        nombre: "Funda Transparente",
        cantidad: 1,
        precioUnit: 8.00,
        subtotal: 8.00
      }
    ],
    manoDeObra: 10.00,
    subtotal: 23.00,
    impuestos: 3.96,
    total: 36.96,
    saldoAnticipo: 30.00, // Ejemplo: trabajo completado y entregado
    totalInvertido: 23.00, // Costo de materiales
    totalGanancia: 13.96, // Ganancia neta
    fotosFinales: ["/mock/repair3_final1.jpg", "/mock/repair3_final2.jpg"],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  }
];

export const useRepairs = create<RepairState>((set, get) => ({
  repairs: mockRepairs,
  selectedRepair: null,
  isLoading: false,
  error: null,
  usedStickerNumbers: new Set(["EMR001"]), // Inicializar con stickers usados

  setRepairs: (repairs) => {
    // Actualizar set de stickers usados
    const usedStickers = new Set(
      repairs
        .filter(r => r.stickerSerieInterna)
        .map(r => r.stickerSerieInterna!)
    );
    set({ repairs, usedStickerNumbers: usedStickers });
  },

  addRepair: async (repairData) => {
    set({ isLoading: true, error: null });
    
    try {
      const newRepair: Repair = {
        id: `REP${Date.now()}`,
        ...repairData,
        fechaIngreso: new Date().toISOString().split('T')[0],
        garantiaDias: repairData.garantiaMeses * 30, // Convertir meses a días
        subtotal: repairData.items.reduce((sum, item) => sum + item.subtotal, 0),
        impuestos: (repairData.items.reduce((sum, item) => sum + item.subtotal, 0) + repairData.manoDeObra) * 0.12,
        total: (repairData.items.reduce((sum, item) => sum + item.subtotal, 0) + repairData.manoDeObra) * 1.12,
        saldoAnticipo: repairData.recepcion.montoAnticipo || 0, // Inicializar saldo del anticipo
        totalInvertido: 0, // Inicializar sin inversión
        totalGanancia: undefined, // Se calculará al entregar
        historialEstados: repairData.historialEstados && repairData.historialEstados.length > 0 
          ? repairData.historialEstados 
          : [{
              id: `hist-${Date.now()}`,
              estado: repairData.estado,
              subEtapa: repairData.subEtapa,
              nota: repairData.recepcion.montoAnticipo 
                ? `Reparación creada. Anticipo recibido: Q${repairData.recepcion.montoAnticipo.toFixed(2)} (${repairData.recepcion.metodoAnticipo})`
                : "Reparación creada",
              fotos: [],
              timestamp: new Date().toISOString(),
              user: "Sistema"
            }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      set(state => ({
        repairs: [newRepair, ...state.repairs],
        isLoading: false
      }));

      return newRepair.id;
    } catch (error) {
      set({ error: 'Error al crear la reparación', isLoading: false });
      throw error;
    }
  },

  updateRepair: async (id, updates) => {
    set({ isLoading: true, error: null });
    
    try {
      set(state => {
        const repairToUpdate = state.repairs.find(r => r.id === id);
        const newUsedStickers = new Set(state.usedStickerNumbers);
        
        // Actualizar stickers usados si hay cambio
        if (updates.stickerSerieInterna && repairToUpdate) {
          if (repairToUpdate.stickerSerieInterna) {
            newUsedStickers.delete(repairToUpdate.stickerSerieInterna);
          }
          newUsedStickers.add(updates.stickerSerieInterna);
        }
        
        const updatedRepairs = state.repairs.map(repair => {
          if (repair.id === id) {
            return {
              ...repair,
              ...updates,
              updatedAt: new Date().toISOString()
            };
          }
          return repair;
        });
        
        return { 
          repairs: updatedRepairs, 
          usedStickerNumbers: newUsedStickers,
          isLoading: false 
        };
      });
    } catch (error) {
      set({ error: 'Error al actualizar la reparación', isLoading: false });
      throw error;
    }
  },

  deleteRepair: async (id) => {
    set({ isLoading: true, error: null });
    
    try {
      set(state => {
        const repairToDelete = state.repairs.find(r => r.id === id);
        const updatedStickers = new Set(state.usedStickerNumbers);
        
        if (repairToDelete?.stickerSerieInterna) {
          updatedStickers.delete(repairToDelete.stickerSerieInterna);
        }
        
        return {
          repairs: state.repairs.filter(repair => repair.id !== id),
          selectedRepair: state.selectedRepair?.id === id ? null : state.selectedRepair,
          usedStickerNumbers: updatedStickers,
          isLoading: false
        };
      });
    } catch (error) {
      set({ error: 'Error al eliminar la reparación', isLoading: false });
      throw error;
    }
  },

  setSelectedRepair: (repair) => set({ selectedRepair: repair }),

  changeRepairState: async (id, stateChange) => {
    const { estado, subEtapa, nota, fotos = [], piezaNecesaria, proveedor, costoRepuesto, stickerNumero, stickerUbicacion, diferenciaReparacion } = stateChange;
    
    const currentRepair = get().repairs.find(r => r.id === id);
    if (!currentRepair) return;
    
    const newHistoryEntry: StateHistoryEntry = {
      id: `hist-${Date.now()}`,
      estado,
      subEtapa,
      nota,
      fotos,
      timestamp: new Date().toISOString(),
      user: "Usuario Actual", // En implementación real, obtener del auth
      piezaNecesaria,
      proveedor
    };
    
    const updates: Partial<Repair> = {
      estado,
      subEtapa,
      historialEstados: [...currentRepair.historialEstados, newHistoryEntry]
    };
    
    // Si hay costo de repuesto, actualizar el saldo del anticipo y total invertido
    if (costoRepuesto && costoRepuesto > 0) {
      const saldoActual = currentRepair.saldoAnticipo ?? currentRepair.recepcion.montoAnticipo ?? 0;
      const totalInvertidoActual = currentRepair.totalInvertido || 0;
      
      updates.saldoAnticipo = saldoActual - costoRepuesto;
      updates.totalInvertido = totalInvertidoActual + costoRepuesto;
      
      // Agregar información del costo al historial
      newHistoryEntry.nota += ` | Costo repuesto: Q${costoRepuesto.toFixed(2)} - Nuevo saldo: Q${updates.saldoAnticipo.toFixed(2)} - Total invertido: Q${updates.totalInvertido.toFixed(2)}`;
    }
    
    // Si se está completando la reparación, agregar información del sticker
    if (estado === "COMPLETADA" && stickerNumero) {
      updates.stickerSerieInterna = stickerNumero;
      updates.stickerUbicacion = stickerUbicacion;
      
      // Agregar el sticker al conjunto de stickers usados
      const newUsedStickers = new Set(get().usedStickerNumbers);
      newUsedStickers.add(stickerNumero);
      
      // Agregar información del sticker al historial
      newHistoryEntry.nota += ` | Sticker asignado: ${stickerNumero} (${stickerUbicacion})`;
      
      // Actualizar el conjunto de stickers usados
      set(state => ({
        ...state,
        usedStickerNumbers: newUsedStickers
      }));
    }
    
    // Si se está entregando la reparación, manejar la diferencia y calcular ganancia
    if (estado === "ENTREGADA") {
      updates.fechaCierre = new Date().toISOString().split('T')[0];
      
      if (diferenciaReparacion !== undefined) {
        updates.diferenciaReparacion = diferenciaReparacion;
        
        // Calcular el saldo final: saldo actual + diferencia de reparación
        const saldoActual = currentRepair.saldoAnticipo ?? (currentRepair.recepcion.montoAnticipo || 0);
        const saldoFinal = saldoActual + diferenciaReparacion;
        
        // Calcular ganancia total: (Anticipo + Diferencia) - Total Invertido
        const anticipoOriginal = currentRepair.recepcion.montoAnticipo || 0;
        const totalInvertido = currentRepair.totalInvertido || 0;
        const totalGanancia = (anticipoOriginal + diferenciaReparacion) - totalInvertido;
        
        updates.totalGanancia = totalGanancia;
        
        // Agregar información de la entrega al historial
        newHistoryEntry.nota += ` | Diferencia: +Q${diferenciaReparacion.toFixed(2)}`;
        newHistoryEntry.nota += ` | Saldo final: Q${saldoFinal.toFixed(2)}`;
        newHistoryEntry.nota += ` | Ganancia total: Q${totalGanancia.toFixed(2)}`;
        
        if (saldoFinal > 0) {
          newHistoryEntry.nota += ` - Saldo a favor del cliente`;
        } else if (saldoFinal < 0) {
          newHistoryEntry.nota += ` - Cobrar adicional: Q${Math.abs(saldoFinal).toFixed(2)}`;
        } else {
          newHistoryEntry.nota += ` - Cuenta saldada`;
        }
        
        // Actualizar el saldo final en la reparación
        updates.saldoAnticipo = saldoFinal;
      }
    }
    
    await get().updateRepair(id, updates);
  },

  validateStickerUniqueness: (sticker, excludeId) => {
    const state = get();
    
    // Si estamos editando, excluir el ID actual
    if (excludeId) {
      const currentRepair = state.repairs.find(r => r.id === excludeId);
      if (currentRepair?.stickerSerieInterna === sticker) {
        return true; // Es el mismo sticker del mismo repair
      }
    }
    
    return !state.usedStickerNumbers.has(sticker);
  },

  getRepairsByStatus: (status) => {
    return get().repairs.filter(repair => repair.estado === status);
  },

  getRepairsByTechnician: (technicianId) => {
    return get().repairs.filter(repair => repair.tecnicoAsignado === technicianId);
  },

  searchRepairs: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().repairs.filter(repair =>
      repair.clienteNombre.toLowerCase().includes(lowerQuery) ||
      repair.recepcion.marca?.toLowerCase().includes(lowerQuery) ||
      repair.recepcion.modelo?.toLowerCase().includes(lowerQuery) ||
      repair.recepcion.imeiSerie?.toLowerCase().includes(lowerQuery) ||
      repair.id.toLowerCase().includes(lowerQuery) ||
      repair.stickerSerieInterna?.toLowerCase().includes(lowerQuery)
    );
  }
}));