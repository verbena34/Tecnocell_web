export interface Cliente {
  id: string;
  nombre: string;
  telefono?: string;
  correo?: string;
  frecuente?: boolean;
  
  // Campos adicionales extensibles
  nit?: string;
  direccion?: string;
  notas?: string;
  fechaRegistro?: string;
  
  // Para historial de reparaciones si se necesita
  reparacionesAnteriores?: number;
  ultimaReparacion?: string;
  
  // Preferencias de pago si se requieren
  metodoPagoPreferido?: 'efectivo' | 'transferencia' | 'tarjeta';
}

// Tipo para crear nuevos clientes (campos opcionales)
export interface ClienteForm {
  nombre: string;
  telefono?: string;
  correo?: string;
  nit?: string;
  direccion?: string;
  notas?: string;
}