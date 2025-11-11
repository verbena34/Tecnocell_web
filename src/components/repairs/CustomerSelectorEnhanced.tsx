import React, { useState, useEffect } from 'react';
import { Search, User, Plus, Phone, Mail, MapPin, Star, Users } from 'lucide-react';
import { useClientes, Cliente } from '../../hooks/useClientes';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

interface CustomerSelectorEnhancedProps {
  selectedCustomer: {
    clienteId?: string;
    clienteNombre: string;
    clienteTelefono?: string;
    clienteEmail?: string;
    clienteFrecuente?: boolean;
  };
  onCustomerChange: (customer: {
    clienteId?: string;
    clienteNombre: string;
    clienteTelefono?: string;
    clienteEmail?: string;
    clienteFrecuente?: boolean;
  }) => void;
  className?: string;
}

export function CustomerSelectorEnhanced({ selectedCustomer, onCustomerChange, className = '' }: CustomerSelectorEnhancedProps) {
  const { data: clientes, isLoading, createCliente } = useClientes();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredClientes, setFilteredClientes] = useState<Cliente[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  
  // Form para nuevo cliente
  const [newCustomerForm, setNewCustomerForm] = useState({
    nombreCompleto: '',
    telefono: '',
    email: '',
    direccion: '',
    nit: ''
  });

  // Filtrar clientes basado en búsqueda
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = clientes.filter(cliente =>
        cliente.nombreCompleto.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cliente.telefono.includes(searchQuery) ||
        cliente.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredClientes(filtered);
      setShowDropdown(filtered.length > 0);
    } else {
      setFilteredClientes([]);
      setShowDropdown(false);
    }
  }, [searchQuery, clientes]);

  // Actualizar el campo de búsqueda cuando se selecciona un cliente
  useEffect(() => {
    if (selectedCustomer.clienteNombre && !showDropdown) {
      setSearchQuery(selectedCustomer.clienteNombre);
    }
  }, [selectedCustomer.clienteNombre, showDropdown]);

  const handleCustomerSelect = (cliente: Cliente) => {
    onCustomerChange({
      clienteId: cliente.id,
      clienteNombre: cliente.nombreCompleto,
      clienteTelefono: cliente.telefono,
      clienteEmail: cliente.email,
      clienteFrecuente: cliente.clienteFrecuente
    });
    setSearchQuery(cliente.nombreCompleto);
    setShowDropdown(false);
  };

  const handleCreateNewCustomer = async () => {
    if (!newCustomerForm.nombreCompleto.trim() || !newCustomerForm.telefono.trim()) {
      alert('Nombre completo y teléfono son requeridos');
      return;
    }

    try {
      const nuevoCliente = await createCliente({
        nombreCompleto: newCustomerForm.nombreCompleto,
        telefono: newCustomerForm.telefono,
        email: newCustomerForm.email,
        direccion: newCustomerForm.direccion,
        nit: newCustomerForm.nit,
        clienteFrecuente: false
      });

      handleCustomerSelect(nuevoCliente);
      setShowNewCustomerModal(false);
      setNewCustomerForm({
        nombreCompleto: '',
        telefono: '',
        email: '',
        direccion: '',
        nit: ''
      });
    } catch (error) {
      alert('Error al crear el cliente');
    }
  };

  const handleSearchFocus = () => {
    if (searchQuery.trim()) {
      setShowDropdown(filteredClientes.length > 0);
    }
  };

  const clearSelection = () => {
    onCustomerChange({
      clienteId: '',
      clienteNombre: '',
      clienteTelefono: '',
      clienteEmail: '',
      clienteFrecuente: false
    });
    setSearchQuery('');
    setShowDropdown(false);
  };

  return (
    <Card className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 ${className}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <User size={16} className="text-blue-600" />
        </div>
        <h4 className="text-lg font-semibold text-gray-900">Datos del Cliente</h4>
        <span className="text-sm text-gray-500">Selecciona un cliente existente o agrega uno nuevo</span>
      </div>

      {/* Búsqueda de cliente */}
      <div className="relative">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            onFocus={handleSearchFocus}
            placeholder="Buscar cliente por nombre, teléfono o email..."
            className="pl-10 pr-20 h-12 rounded-xl border-2 border-gray-200 focus:border-blue-500"
          />
          {selectedCustomer.clienteNombre && (
            <Button
              variant="ghost"
              onClick={clearSelection}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ×
            </Button>
          )}
        </div>

        {/* Dropdown de resultados */}
        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto">
            {filteredClientes.map((cliente) => (
              <div
                key={cliente.id}
                onClick={() => handleCustomerSelect(cliente)}
                className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <User size={16} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{cliente.nombreCompleto}</span>
                    {cliente.clienteFrecuente && (
                      <Badge color="yellow" className="text-xs flex items-center">
                        <Star size={10} className="mr-1" />
                        Frecuente
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Phone size={12} />
                      {cliente.telefono}
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail size={12} />
                      {cliente.email}
                    </span>
                  </div>
                  {cliente.reparacionesAnteriores !== undefined && cliente.reparacionesAnteriores > 0 && (
                    <div className="text-xs text-blue-600 mt-1">
                      {cliente.reparacionesAnteriores} reparaciones anteriores
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Botón para agregar nuevo cliente */}
      <div className="mt-4">
        <Button
          variant="ghost"
          onClick={() => setShowNewCustomerModal(true)}
          className="w-full justify-center border-2 border-dashed border-gray-300 hover:border-blue-400 h-12 rounded-xl text-gray-600 hover:text-blue-600"
        >
          <Plus size={16} className="mr-2" />
          Agregar cliente manualmente
        </Button>
      </div>

      {/* Información del cliente seleccionado */}
      {selectedCustomer.clienteNombre && (
        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <User size={16} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-blue-900">{selectedCustomer.clienteNombre}</span>
                {selectedCustomer.clienteFrecuente && (
                  <Badge color="yellow" className="text-xs flex items-center">
                    <Star size={10} className="mr-1" />
                    Frecuente
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {selectedCustomer.clienteTelefono && (
              <div className="flex items-center gap-2 text-blue-800">
                <Phone size={14} />
                <span>{selectedCustomer.clienteTelefono}</span>
              </div>
            )}
            {selectedCustomer.clienteEmail && (
              <div className="flex items-center gap-2 text-blue-800">
                <Mail size={14} />
                <span>{selectedCustomer.clienteEmail}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal para nuevo cliente */}
      {showNewCustomerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md mx-4 w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Users size={20} className="text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Nuevo Cliente</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre Completo *
                </label>
                <Input
                  value={newCustomerForm.nombreCompleto}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setNewCustomerForm({ ...newCustomerForm, nombreCompleto: e.target.value })
                  }
                  placeholder="Ej: Juan Pérez García"
                  className="w-full"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono *
                  </label>
                  <Input
                    value={newCustomerForm.telefono}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      setNewCustomerForm({ ...newCustomerForm, telefono: e.target.value })
                    }
                    placeholder="5555-1234"
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NIT
                  </label>
                  <Input
                    value={newCustomerForm.nit}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      setNewCustomerForm({ ...newCustomerForm, nit: e.target.value })
                    }
                    placeholder="12345678-9"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  value={newCustomerForm.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setNewCustomerForm({ ...newCustomerForm, email: e.target.value })
                  }
                  placeholder="cliente@email.com"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección
                </label>
                <Input
                  value={newCustomerForm.direccion}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setNewCustomerForm({ ...newCustomerForm, direccion: e.target.value })
                  }
                  placeholder="Zona X, Ciudad de Guatemala"
                  className="w-full"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                variant="ghost"
                onClick={() => setShowNewCustomerModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateNewCustomer}
                disabled={!newCustomerForm.nombreCompleto.trim() || !newCustomerForm.telefono.trim()}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                Crear Cliente
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}