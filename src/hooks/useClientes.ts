import { useState, useEffect } from 'react';

// Mock de clientes basado en datos del sistema
let mockClientes: Cliente[] = [
  {
    id: 'c1',
    nombreCompleto: 'Juan Pérez García',
    telefono: '5551-2345',
    email: 'juan.perez@email.com',
    clienteFrecuente: true,
    direccion: 'Zona 10, Ciudad de Guatemala',
    nit: '12345678-9',
    reparacionesAnteriores: 3
  },
  {
    id: 'c2',
    nombreCompleto: 'María García López',
    telefono: '5556-7890',
    email: 'maria.garcia@email.com',
    clienteFrecuente: true,
    direccion: 'Zona 1, Ciudad de Guatemala',
    nit: '98765432-1',
    reparacionesAnteriores: 2
  },
  {
    id: 'c3',
    nombreCompleto: 'Pedro López Mendoza',
    telefono: '5554-3210',
    email: 'pedro.lopez@email.com',
    clienteFrecuente: false,
    direccion: 'Mixco, Guatemala',
    nit: '11223344-5',
    reparacionesAnteriores: 1
  },
  {
    id: 'c4',
    nombreCompleto: 'Ana Martínez Silva',
    telefono: '5559-8765',
    email: 'ana.martinez@email.com',
    clienteFrecuente: false,
    direccion: 'Villa Nueva, Guatemala',
    nit: '55667788-9',
    reparacionesAnteriores: 0
  },
  {
    id: 'c5',
    nombreCompleto: 'Carlos Rodríguez',
    telefono: '5552-1234',
    email: 'carlos.rodriguez@email.com',
    clienteFrecuente: true,
    direccion: 'Zona 7, Ciudad de Guatemala',
    nit: '33445566-7',
    reparacionesAnteriores: 5
  },
  {
    id: 'c6',
    nombreCompleto: 'Lucía Morales',
    telefono: '5558-9876',
    email: 'lucia.morales@email.com',
    clienteFrecuente: false,
    direccion: 'San José Pinula, Guatemala',
    nit: '77889900-1',
    reparacionesAnteriores: 0
  }
];

export interface Cliente {
  id: string;
  nombreCompleto: string;
  telefono: string;
  email: string;
  clienteFrecuente: boolean;
  direccion?: string;
  nit?: string;
  reparacionesAnteriores?: number;
}

export function useClientes(query: string = '') {
  const [data, setData] = useState<Cliente[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);

  useEffect(() => {
    setIsLoading(true);
    
    // Simular delay de API
    const timer = setTimeout(() => {
      if (!query.trim()) {
        setData(mockClientes);
      } else {
        const filtered = mockClientes.filter(cliente =>
          cliente.nombreCompleto.toLowerCase().includes(query.toLowerCase()) ||
          cliente.telefono.includes(query) ||
          cliente.email.toLowerCase().includes(query.toLowerCase())
        );
        setData(filtered);
      }
      setIsLoading(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const onSelect = (cliente: Cliente) => {
    setSelectedCliente(cliente);
  };

  const createCliente = async (nuevoCliente: Omit<Cliente, 'id'>) => {
    // Simular creación en API
    const cliente: Cliente = {
      ...nuevoCliente,
      id: Date.now().toString(),
      direccion: nuevoCliente.direccion || '',
      nit: nuevoCliente.nit || '',
      reparacionesAnteriores: 0
    };
    
    // Agregar al mock temporal
    mockClientes.push(cliente);
    setSelectedCliente(cliente);
    
    return cliente;
  };

  return {
    data,
    isLoading,
    selectedCliente,
    onSelect,
    createCliente
  };
}