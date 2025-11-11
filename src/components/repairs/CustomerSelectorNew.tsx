import React, { useState, useRef, useEffect } from 'react';
import { User, Search, Plus, Star, Phone, Mail, MapPin } from 'lucide-react';
import { useClientes, Cliente } from '../../hooks/useClientes';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';

interface CustomerSelectorProps {
  selectedCustomer?: {
    clienteId?: string;
    clienteNombre: string;
    clienteTelefono?: string;
    clienteEmail?: string;
    clienteFrecuente?: boolean;
  };
  onCustomerChange: (customer: any) => void;
}

export function CustomerSelector({ selectedCustomer, onCustomerChange }: CustomerSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    nombreCompleto: '',
    telefono: '',
    email: '',
    direccion: '',
    nit: ''
  });
  
  const { data: clientes, isLoading, createCliente } = useClientes(searchQuery);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCustomerSelect = (cliente: Cliente) => {
    onCustomerChange({
      clienteId: cliente.id,
      clienteNombre: cliente.nombreCompleto,
      clienteTelefono: cliente.telefono,
      clienteEmail: cliente.email,
      clienteFrecuente: cliente.clienteFrecuente
    });
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleCreateNewCustomer = async () => {
    try {
      const nuevoCliente = await createCliente({
        ...newCustomerData,
        clienteFrecuente: false
      });
      
      handleCustomerSelect(nuevoCliente);
      setShowNewCustomerModal(false);
      setNewCustomerData({
        nombreCompleto: '',
        telefono: '',
        email: '',
        direccion: '',
        nit: ''
      });
    } catch (error) {
      console.error('Error creando cliente:', error);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <User size={20} className="text-blue-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Datos del Cliente</h3>
          <p className="text-sm text-gray-500">Selecciona o crea un nuevo cliente</p>
        </div>
      </div>

      {/* Cliente seleccionado */}
      {selectedCustomer?.clienteNombre ? (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="font-medium text-blue-900">{selectedCustomer.clienteNombre}</h4>
                {selectedCustomer.clienteFrecuente && (
                  <Badge variant="success" className="text-xs">
                    <Star size={12} className="mr-1" />
                    Cliente Frecuente
                  </Badge>
                )}
              </div>
              
              <div className="space-y-1 text-sm text-blue-700">
                {selectedCustomer.clienteTelefono && (
                  <div className="flex items-center gap-2">
                    <Phone size={14} />
                    <span>{selectedCustomer.clienteTelefono}</span>
                  </div>
                )}
                {selectedCustomer.clienteEmail && (
                  <div className="flex items-center gap-2">
                    <Mail size={14} />
                    <span>{selectedCustomer.clienteEmail}</span>
                  </div>
                )}
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="text-blue-600"
            >
              Cambiar
            </Button>
          </div>
        </div>
      ) : (
        /* Selector de cliente */
        <div className="relative" ref={dropdownRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="Buscar cliente por nombre, teléfono o email..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setSearchQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="pl-10 h-12 rounded-xl border-2 border-gray-200 focus:border-blue-500"
            />
          </div>

          {/* Dropdown de resultados */}
          {isOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-80 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-center text-gray-500">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                  Buscando clientes...
                </div>
              ) : clientes.length > 0 ? (
                <div className="p-2">
                  {clientes.map((cliente) => (
                    <button
                      key={cliente.id}
                      onClick={() => handleCustomerSelect(cliente)}
                      className="w-full p-3 text-left hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{cliente.nombreCompleto}</span>
                            {cliente.clienteFrecuente && (
                              <Badge variant="success" className="text-xs">
                                <Star size={10} className="mr-1" />
                                Frecuente
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-gray-500 space-y-1 mt-1">
                            <div className="flex items-center gap-4">
                              {cliente.telefono && (
                                <span className="flex items-center gap-1">
                                  <Phone size={12} />
                                  {cliente.telefono}
                                </span>
                              )}
                              {cliente.email && (
                                <span className="flex items-center gap-1">
                                  <Mail size={12} />
                                  {cliente.email}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : searchQuery.length > 0 ? (
                <div className="p-4 text-center">
                  <p className="text-gray-500 mb-3">No se encontraron clientes</p>
                  <Button
                    onClick={() => {
                      setShowNewCustomerModal(true);
                      setIsOpen(false);
                      setNewCustomerData(prev => ({ ...prev, nombreCompleto: searchQuery }));
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus size={16} className="mr-2" />
                    Crear nuevo cliente
                  </Button>
                </div>
              ) : (
                <div className="p-4 text-center">
                  <p className="text-gray-500 mb-3">Escribe para buscar clientes</p>
                  <Button
                    onClick={() => {
                      setShowNewCustomerModal(true);
                      setIsOpen(false);
                    }}
                    variant="ghost"
                    className="text-blue-600"
                  >
                    <Plus size={16} className="mr-2" />
                    Crear nuevo cliente
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal para crear nuevo cliente */}
      <Modal
        open={showNewCustomerModal}
        onClose={() => setShowNewCustomerModal(false)}
        title="Crear Nuevo Cliente"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre completo *
            </label>
            <Input
              value={newCustomerData.nombreCompleto}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setNewCustomerData(prev => ({ ...prev, nombreCompleto: e.target.value }))
              }
              placeholder="Ej: Juan Pérez García"
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <Input
                value={newCustomerData.telefono}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setNewCustomerData(prev => ({ ...prev, telefono: e.target.value }))
                }
                placeholder="5551-2345"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <Input
                type="email"
                value={newCustomerData.email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setNewCustomerData(prev => ({ ...prev, email: e.target.value }))
                }
                placeholder="cliente@email.com"
                className="w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dirección
            </label>
            <Input
              value={newCustomerData.direccion}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setNewCustomerData(prev => ({ ...prev, direccion: e.target.value }))
              }
              placeholder="Zona, Ciudad, Departamento"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              NIT (opcional)
            </label>
            <Input
              value={newCustomerData.nit}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setNewCustomerData(prev => ({ ...prev, nit: e.target.value }))
              }
              placeholder="12345678-9"
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="ghost"
              onClick={() => setShowNewCustomerModal(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateNewCustomer}
              disabled={!newCustomerData.nombreCompleto.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Crear Cliente
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}