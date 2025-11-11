import React, { useState, useEffect, useRef } from 'react';
import { Search, User, Plus, Phone, Mail, Star, Users, Edit3, X } from 'lucide-react';
import { Cliente, ClienteForm } from '../../types/client';
import { useClientes } from '../../stores/useClientesStore';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';

interface CustomerPickerProps {
  value?: Cliente;
  onChange: (cliente: Cliente) => void;
  allowCreate?: boolean;
  placeholder?: string;
  className?: string;
}

interface ClienteCardProps {
  cliente: Cliente;
  onEdit?: () => void;
  showEdit?: boolean;
  className?: string;
}

// Subcomponente para mostrar la ficha del cliente seleccionado
export function ClienteCard({ cliente, onEdit, showEdit = true, className = '' }: ClienteCardProps) {
  return (
    <Card className={`bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 p-4 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <User size={20} className="text-blue-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-semibold text-blue-900">{cliente.nombre}</h4>
              {cliente.frecuente && (
                <Badge color="yellow" className="text-xs flex items-center">
                  <Star size={10} className="mr-1" />
                  Frecuente
                </Badge>
              )}
            </div>
            <div className="space-y-1">
              {cliente.telefono && (
                <div className="flex items-center gap-1 text-sm text-blue-700">
                  <Phone size={12} />
                  <span>{cliente.telefono}</span>
                </div>
              )}
              {cliente.correo && (
                <div className="flex items-center gap-1 text-sm text-blue-700">
                  <Mail size={12} />
                  <span>{cliente.correo}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {showEdit && onEdit && (
          <Button
            variant="ghost"
            onClick={onEdit}
            className="text-blue-600 hover:text-blue-800 hover:bg-blue-100"
          >
            <Edit3 size={16} className="mr-1" />
            Cambiar
          </Button>
        )}
      </div>
      
      {cliente.reparacionesAnteriores !== undefined && cliente.reparacionesAnteriores > 0 && (
        <div className="mt-3 pt-3 border-t border-blue-200">
          <div className="text-xs text-blue-600">
            {cliente.reparacionesAnteriores} reparaciones anteriores
            {cliente.ultimaReparacion && (
              <span className="ml-2">• Última: {new Date(cliente.ultimaReparacion).toLocaleDateString()}</span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

export default function CustomerPicker({ 
  value, 
  onChange, 
  allowCreate = true, 
  placeholder = "Buscar cliente por nombre, teléfono o email...",
  className = '' 
}: CustomerPickerProps) {
  
  const { 
    clientes, 
    searchClientes, 
    upsertCliente, 
    getClientesFrecuentes,
    initializeFromMockData,
    isLoaded 
  } = useClientes();
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredClientes, setFilteredClientes] = useState<Cliente[]>([]);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  
  // Form para nuevo cliente
  const [newClientForm, setNewClientForm] = useState<ClienteForm>({
    nombre: '',
    telefono: '',
    correo: '',
    nit: '',
    direccion: ''
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounce para la búsqueda (250ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Filtrar clientes cuando cambia la query
  useEffect(() => {
    if (!isLoaded) {
      initializeFromMockData();
      return;
    }

    if (debouncedQuery.trim()) {
      const results = searchClientes(debouncedQuery);
      setFilteredClientes(results);
    } else {
      // Si no hay búsqueda, mostrar clientes frecuentes primero
      const frecuentes = getClientesFrecuentes();
      const otros = clientes.filter(c => !c.frecuente).slice(0, 6);
      setFilteredClientes([...frecuentes, ...otros]);
    }
  }, [debouncedQuery, clientes, isLoaded, searchClientes, getClientesFrecuentes, initializeFromMockData]);

  // Focus management
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Manejar ESC para cerrar
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClienteSelect = (cliente: Cliente) => {
    onChange(cliente);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleCreateNewClient = () => {
    if (!newClientForm.nombre.trim()) {
      alert('El nombre es requerido');
      return;
    }

    const nuevoCliente = upsertCliente(newClientForm);
    handleClienteSelect(nuevoCliente);
    setShowNewClientModal(false);
    setNewClientForm({
      nombre: '',
      telefono: '',
      correo: '',
      nit: '',
      direccion: ''
    });
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={index} className="bg-yellow-200 text-yellow-900 rounded px-1">
          {part}
        </span>
      ) : part
    );
  };

  return (
    <div className={`relative ${className}`}>
      {/* Cliente seleccionado */}
      {value ? (
        <ClienteCard 
          cliente={value} 
          onEdit={() => setIsOpen(true)}
        />
      ) : (
        /* Input de búsqueda cuando no hay cliente seleccionado */
        <div 
          className="cursor-pointer"
          onClick={() => setIsOpen(true)}
        >
          <Card className="p-4 border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
            <div className="flex items-center gap-3 text-gray-500">
              <User size={20} />
              <span>Seleccionar cliente...</span>
              <Search size={16} className="ml-auto" />
            </div>
          </Card>
        </div>
      )}

      {/* Dropdown de búsqueda */}
      {isOpen && (
        <div 
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 max-h-96 overflow-hidden"
        >
          {/* Header de búsqueda */}
          <div className="p-4 border-b border-gray-100 bg-gray-50">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                placeholder={placeholder}
                className="pl-10 pr-10 rounded-xl border-2 border-gray-200 focus:border-blue-500"
              />
              <Button
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </Button>
            </div>
          </div>

          {/* Lista de resultados */}
          <div className="max-h-64 overflow-y-auto">
            {filteredClientes.length > 0 ? (
              <div className="p-2">
                {!searchQuery && (
                  <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Clientes {getClientesFrecuentes().length > 0 ? 'Frecuentes' : 'Recientes'}
                  </div>
                )}
                
                <div className="space-y-1">
                  {filteredClientes.map((cliente) => (
                    <div
                      key={cliente.id}
                      onClick={() => handleClienteSelect(cliente)}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50 cursor-pointer transition-colors group"
                    >
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                        <User size={16} className="text-blue-600" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900 truncate">
                            {highlightMatch(cliente.nombre, searchQuery)}
                          </span>
                          {cliente.frecuente && (
                            <Badge color="yellow" className="text-xs flex items-center flex-shrink-0">
                              <Star size={10} className="mr-1" />
                              Frecuente
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {cliente.telefono && (
                            <span className="flex items-center gap-1">
                              <Phone size={12} />
                              {highlightMatch(cliente.telefono, searchQuery)}
                            </span>
                          )}
                          {cliente.correo && (
                            <span className="flex items-center gap-1 truncate">
                              <Mail size={12} />
                              {highlightMatch(cliente.correo, searchQuery)}
                            </span>
                          )}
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
              </div>
            ) : (
              /* Empty state */
              <div className="p-8 text-center">
                <Users size={48} className="text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchQuery ? 'No se encontraron clientes' : 'No hay clientes'}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchQuery 
                    ? `No hay resultados para "${searchQuery}"`
                    : 'Agrega tu primer cliente para comenzar'
                  }
                </p>
                {allowCreate && (
                  <Button
                    onClick={() => {
                      setShowNewClientModal(true);
                      setNewClientForm(prev => ({ 
                        ...prev, 
                        nombre: searchQuery.trim()
                      }));
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus size={16} className="mr-2" />
                    Crear cliente{searchQuery ? ` "${searchQuery}"` : ''}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Footer con botón crear */}
          {allowCreate && filteredClientes.length > 0 && (
            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowNewClientModal(true);
                  setNewClientForm(prev => ({ 
                    ...prev, 
                    nombre: searchQuery.trim()
                  }));
                }}
                className="w-full justify-center border-2 border-dashed border-gray-300 hover:border-blue-400 text-gray-600 hover:text-blue-600"
              >
                <Plus size={16} className="mr-2" />
                Crear nuevo cliente
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Modal para crear nuevo cliente */}
      <Modal
        open={showNewClientModal}
        onClose={() => setShowNewClientModal(false)}
        title="Nuevo Cliente"
      >
        <div className="space-y-4">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Users size={24} className="text-green-600" />
            </div>
            <p className="text-gray-600">
              Agrega los datos del nuevo cliente
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre Completo *
              </label>
              <Input
                value={newClientForm.nombre}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setNewClientForm({ ...newClientForm, nombre: e.target.value })
                }
                placeholder="Nombre completo del cliente"
                className="w-full"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teléfono
                </label>
                <Input
                  value={newClientForm.telefono}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setNewClientForm({ ...newClientForm, telefono: e.target.value })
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
                  value={newClientForm.nit}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setNewClientForm({ ...newClientForm, nit: e.target.value })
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
                value={newClientForm.correo}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setNewClientForm({ ...newClientForm, correo: e.target.value })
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
                value={newClientForm.direccion}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setNewClientForm({ ...newClientForm, direccion: e.target.value })
                }
                placeholder="Zona, Ciudad"
                className="w-full"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              variant="ghost"
              onClick={() => setShowNewClientModal(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateNewClient}
              disabled={!newClientForm.nombre.trim()}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus size={16} className="mr-2" />
              Crear Cliente
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}