import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Smartphone, FileText, Save } from 'lucide-react';
import { Cliente } from '../../types/client';
import { RepairFormData } from '../../types/repair';
import { useRepairs } from '../../store/useRepairs';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import CustomerPicker from '../../components/customers/CustomerPicker';

type Step = 'cliente' | 'equipo' | 'resumen';

interface EquipmentData {
  tipo: string;
  marca: string;
  modelo: string;
  color: string;
  diagnostico: string;
}

interface AnticipoData {
  monto: number;
  metodo: 'efectivo' | 'transferencia' | '';
  comprobanteImagen?: File;
  comprobanteUrl?: string;
}

// Datos de marcas y modelos por tipo de equipo
const EQUIPMENT_DATA = {
  Telefono: {
    Samsung: [
      'Galaxy S24 Ultra', 'Galaxy S24+', 'Galaxy S24', 'Galaxy S23 Ultra', 'Galaxy S23+', 'Galaxy S23',
      'Galaxy S22 Ultra', 'Galaxy S22+', 'Galaxy S22', 'Galaxy S21 Ultra', 'Galaxy S21+', 'Galaxy S21',
      'Galaxy Note 20 Ultra', 'Galaxy Note 20', 'Galaxy A54', 'Galaxy A34', 'Galaxy A24', 'Galaxy A14',
      'Galaxy Z Fold 5', 'Galaxy Z Fold 4', 'Galaxy Z Flip 5', 'Galaxy Z Flip 4'
    ],
    Apple: [
      'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15 Plus', 'iPhone 15',
      'iPhone 14 Pro Max', 'iPhone 14 Pro', 'iPhone 14 Plus', 'iPhone 14',
      'iPhone 13 Pro Max', 'iPhone 13 Pro', 'iPhone 13', 'iPhone 13 mini',
      'iPhone 12 Pro Max', 'iPhone 12 Pro', 'iPhone 12', 'iPhone 12 mini',
      'iPhone 11 Pro Max', 'iPhone 11 Pro', 'iPhone 11', 'iPhone SE (3ra gen)', 'iPhone SE (2da gen)'
    ],
    Xiaomi: [
      'Xiaomi 14 Ultra', 'Xiaomi 14 Pro', 'Xiaomi 14', 'Xiaomi 13 Ultra', 'Xiaomi 13 Pro', 'Xiaomi 13',
      'Redmi Note 13 Pro+', 'Redmi Note 13 Pro', 'Redmi Note 13', 'Redmi Note 12 Pro+', 'Redmi Note 12 Pro',
      'POCO X6 Pro', 'POCO X6', 'POCO F6', 'POCO M6 Pro'
    ],
    Huawei: [
      'P60 Pro', 'P60', 'Mate 60 Pro+', 'Mate 60 Pro', 'Mate 60', 'P50 Pro', 'P50',
      'Nova 12 Ultra', 'Nova 12 Pro', 'Nova 12', 'Y90', 'Y70'
    ],
    Motorola: [
      'Edge 50 Ultra', 'Edge 50 Pro', 'Edge 50', 'Edge 40 Pro', 'Edge 40',
      'Moto G84', 'Moto G54', 'Moto G34', 'Moto G14', 'Moto E14'
    ],
    OnePlus: [
      'OnePlus 12', 'OnePlus 11', 'OnePlus 10 Pro', 'OnePlus 10T',
      'OnePlus Nord 4', 'OnePlus Nord CE 4', 'OnePlus Nord N30'
    ]
  },
  Laptop: {
    HP: [
      'Pavilion 15', 'Pavilion 14', 'Envy 13', 'Envy 15', 'Envy x360', 'Spectre x360',
      'EliteBook 840', 'EliteBook 850', 'ProBook 450', 'ProBook 650', 'Omen 15', 'Omen 16'
    ],
    Dell: [
      'XPS 13', 'XPS 15', 'XPS 17', 'Inspiron 15 3000', 'Inspiron 15 5000', 'Inspiron 15 7000',
      'Latitude 5430', 'Latitude 7430', 'Vostro 3510', 'Vostro 5510', 'G15 Gaming', 'Alienware m15'
    ],
    Lenovo: [
      'ThinkPad X1 Carbon', 'ThinkPad T14', 'ThinkPad T15', 'ThinkPad E14', 'ThinkPad E15',
      'IdeaPad 3', 'IdeaPad 5', 'IdeaPad Gaming 3', 'Legion 5', 'Legion 7', 'Yoga 7i', 'Yoga 9i'
    ],
    Asus: [
      'ZenBook 14', 'ZenBook 15', 'VivoBook 15', 'VivoBook S15', 'ROG Strix G15', 'ROG Zephyrus G14',
      'TUF Gaming A15', 'TUF Gaming F15', 'ExpertBook B1', 'ExpertBook B5'
    ],
    Acer: [
      'Aspire 5', 'Aspire 7', 'Swift 3', 'Swift 5', 'Nitro 5', 'Nitro 7',
      'Predator Helios 300', 'Predator Triton 300', 'TravelMate P2', 'TravelMate P6'
    ],
    Apple: [
      'MacBook Air M3 (13")', 'MacBook Air M2 (13")', 'MacBook Air M1 (13")',
      'MacBook Pro M3 Max (16")', 'MacBook Pro M3 Pro (14")', 'MacBook Pro M3 (14")',
      'MacBook Pro M2 Max (16")', 'MacBook Pro M2 Pro (14")', 'MacBook Pro M1 Max (16")'
    ]
  },
  Tablet: {
    Apple: [
      'iPad Pro 12.9" (6ta gen)', 'iPad Pro 11" (4ta gen)', 'iPad Air (5ta gen)', 'iPad (10ma gen)',
      'iPad mini (6ta gen)'
    ],
    Samsung: [
      'Galaxy Tab S9 Ultra', 'Galaxy Tab S9+', 'Galaxy Tab S9', 'Galaxy Tab S8 Ultra',
      'Galaxy Tab A9+', 'Galaxy Tab A9', 'Galaxy Tab Active 4 Pro'
    ],
    Huawei: [
      'MatePad Pro 12.6', 'MatePad Pro 11', 'MatePad 11.5', 'MatePad SE'
    ]
  },
  Consola: {
    Sony: [
      'PlayStation 5', 'PlayStation 5 Digital', 'PlayStation 4 Pro', 'PlayStation 4 Slim',
      'PlayStation Portal'
    ],
    Microsoft: [
      'Xbox Series X', 'Xbox Series S', 'Xbox One X', 'Xbox One S'
    ],
    Nintendo: [
      'Nintendo Switch OLED', 'Nintendo Switch', 'Nintendo Switch Lite', 'Nintendo 3DS XL'
    ]
  }
};

export default function RepairFormSimple() {
  const navigate = useNavigate();
  const { addRepair } = useRepairs();
  const [currentStep, setCurrentStep] = useState<Step>('cliente');
  const [selectedClient, setSelectedClient] = useState<Cliente | undefined>();
  const [equipmentData, setEquipmentData] = useState<EquipmentData>({
    tipo: 'Telefono',
    marca: '',
    modelo: '',
    color: '',
    diagnostico: ''
  });
  const [anticipoData, setAnticipoData] = useState<AnticipoData>({
    monto: 0,
    metodo: '',
    comprobanteImagen: undefined,
    comprobanteUrl: ''
  });
  const [isCreatingRepair, setIsCreatingRepair] = useState(false);

  const handleNext = () => {
    if (currentStep === 'cliente' && selectedClient) {
      setCurrentStep('equipo');
    } else if (currentStep === 'equipo') {
      setCurrentStep('resumen');
    }
  };

  const handleBack = () => {
    if (currentStep === 'equipo') {
      setCurrentStep('cliente');
    } else if (currentStep === 'resumen') {
      setCurrentStep('equipo');
    }
  };

  const handleSubmit = () => {
    createRepair();
  };

  const isStepCompleted = (step: Step) => {
    switch (step) {
      case 'cliente':
        return !!selectedClient;
      case 'equipo':
        return equipmentData.marca && equipmentData.modelo;
      case 'resumen':
        return true;
      default:
        return false;
    }
  };

  const getStepNumber = (step: Step) => {
    switch (step) {
      case 'cliente': return 1;
      case 'equipo': return 2;
      case 'resumen': return 3;
      default: return 1;
    }
  };

  const canContinue = () => {
    switch (currentStep) {
      case 'cliente':
        return !!selectedClient;
      case 'equipo':
        return equipmentData.marca.trim() && equipmentData.modelo.trim();
      case 'resumen':
        return anticipoData.monto > 0 && anticipoData.metodo !== '';
      default:
        return false;
    }
  };

  // Obtener marcas disponibles para el tipo de equipo seleccionado
  const getAvailableBrands = () => {
    const equipmentType = equipmentData.tipo as keyof typeof EQUIPMENT_DATA;
    return Object.keys(EQUIPMENT_DATA[equipmentType] || {});
  };

  // Obtener modelos disponibles para la marca seleccionada
  const getAvailableModels = () => {
    const equipmentType = equipmentData.tipo as keyof typeof EQUIPMENT_DATA;
    const brandData = EQUIPMENT_DATA[equipmentType];
    if (!brandData || !equipmentData.marca) return [];
    return brandData[equipmentData.marca as keyof typeof brandData] || [];
  };

  // Manejar cambio de tipo de equipo
  const handleEquipmentTypeChange = (newType: string) => {
    setEquipmentData({
      ...equipmentData,
      tipo: newType,
      marca: '', // Reset marca cuando cambia el tipo
      modelo: '' // Reset modelo cuando cambia el tipo
    });
  };

  // Manejar cambio de marca
  const handleBrandChange = (newBrand: string) => {
    setEquipmentData({
      ...equipmentData,
      marca: newBrand,
      modelo: '' // Reset modelo cuando cambia la marca
    });
  };

  // Manejar cambio de método de pago del anticipo
  const handleAnticipoMethodChange = (method: 'efectivo' | 'transferencia') => {
    setAnticipoData({
      ...anticipoData,
      metodo: method,
      comprobanteImagen: undefined,
      comprobanteUrl: ''
    });
  };

  // Manejar carga de imagen de comprobante
  const handleComprobanteUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAnticipoData({
        ...anticipoData,
        comprobanteImagen: file,
        comprobanteUrl: url
      });
    }
  };

  // Crear la nueva reparación
  const createRepair = async () => {
    if (!selectedClient || !anticipoData.monto) return;

    setIsCreatingRepair(true);
    
    try {
      // Generar ID único con timestamp
      const repairId = `REP${String(Date.now()).slice(-6)}`;
      
      // Preparar datos de la reparación según el tipo RepairFormData
      const repairData: RepairFormData = {
        // Datos del cliente
        clienteNombre: selectedClient.nombre,
        clienteTelefono: selectedClient.telefono,
        clienteEmail: selectedClient.correo,
        clienteId: selectedClient.id?.toString(),
        clienteFrecuente: selectedClient.frecuente || false,
        
        // Recepción del equipo
        recepcion: {
          tipoEquipo: equipmentData.tipo as any,
          marca: equipmentData.marca,
          modelo: equipmentData.modelo,
          color: equipmentData.color,
          diagnosticoInicial: equipmentData.diagnostico,
          estadoFisico: "Pendiente revisión física",
          accesoriosRecibidos: {
            chip: false,
            estuche: false,
            memoriaSD: false,
            cargador: false
          },
          fotosRecepcion: [],
          fechaRecepcion: new Date().toISOString().split('T')[0],
          userRecepcion: "Sistema",
          
          // Datos del anticipo
          montoAnticipo: anticipoData.monto,
          metodoAnticipo: anticipoData.metodo as 'efectivo' | 'transferencia',
          comprobanteTransferencia: anticipoData.comprobanteUrl
        },
        
        // Estado inicial
        estado: "RECIBIDA",
        prioridad: "MEDIA",
        garantiaMeses: 1, // 1 mes de garantía por defecto
        
        // Items vacíos inicialmente (se agregarán durante el diagnóstico)
        items: [],
        manoDeObra: 0,
        fotosFinales: [],
        
        // Historial inicial
        historialEstados: [{
          id: `hist-${Date.now()}`,
          estado: "RECIBIDA",
          nota: `Equipo recibido. Anticipo: Q${anticipoData.monto.toFixed(2)} (${anticipoData.metodo})`,
          fotos: anticipoData.comprobanteUrl ? [anticipoData.comprobanteUrl] : [],
          timestamp: new Date().toISOString(),
          user: "Sistema"
        }]
      };

      // Guardar en el store
      const newRepairId = await addRepair(repairData);
      
      // Mostrar mensaje de éxito y navegar
      alert(`Reparación ${newRepairId} creada exitosamente`);
      navigate('/reparaciones');
      
    } catch (error) {
      console.error('Error creating repair:', error);
      alert('Error al crear la reparación');
    } finally {
      setIsCreatingRepair(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/reparaciones')}
              className="text-gray-600"
            >
              <ArrowLeft size={20} className="mr-2" />
              Volver
            </Button>
            <PageHeader
              title="Nueva Reparación"
              subtitle="Crear una nueva orden de reparación"
            />
          </div>
        </div>

        {/* Progress Steps */}
        <Card className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            {/* Step 1: Cliente */}
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 'cliente' 
                  ? 'bg-blue-500 text-white' 
                  : isStepCompleted('cliente')
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                {isStepCompleted('cliente') && currentStep !== 'cliente' ? '✓' : '1'}
              </div>
              <span className={`font-medium ${
                currentStep === 'cliente' 
                  ? 'text-blue-600' 
                  : isStepCompleted('cliente')
                  ? 'text-green-600'
                  : 'text-gray-500'
              }`}>
                Cliente
              </span>
            </div>
            
            <div className={`flex-1 h-0.5 mx-4 ${
              isStepCompleted('cliente') ? 'bg-green-500' : 'bg-gray-200'
            }`}></div>
            
            {/* Step 2: Equipo */}
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 'equipo' 
                  ? 'bg-blue-500 text-white' 
                  : isStepCompleted('equipo')
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                {isStepCompleted('equipo') && currentStep !== 'equipo' ? '✓' : '2'}
              </div>
              <span className={`font-medium ${
                currentStep === 'equipo' 
                  ? 'text-blue-600' 
                  : isStepCompleted('equipo')
                  ? 'text-green-600'
                  : 'text-gray-500'
              }`}>
                Equipo
              </span>
            </div>
            
            <div className={`flex-1 h-0.5 mx-4 ${
              isStepCompleted('equipo') ? 'bg-green-500' : 'bg-gray-200'
            }`}></div>
            
            {/* Step 3: Resumen */}
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 'resumen' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-500'
              }`}>
                3
              </div>
              <span className={`font-medium ${
                currentStep === 'resumen' ? 'text-blue-600' : 'text-gray-500'
              }`}>
                Resumen
              </span>
            </div>
          </div>
        </Card>

        {/* Step Content */}
        {currentStep === 'cliente' && (
          <Card className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <User size={16} className="text-blue-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900">Datos del Cliente</h4>
              <span className="text-sm text-gray-500">Selecciona el cliente para esta reparación</span>
            </div>
            
            <CustomerPicker
              value={selectedClient}
              onChange={setSelectedClient}
              allowCreate={true}
              placeholder="Buscar cliente por nombre, teléfono o email..."
            />
          </Card>
        )}

        {currentStep === 'equipo' && (
          <Card className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Smartphone size={16} className="text-green-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900">Datos del Equipo</h4>
              <span className="text-sm text-gray-500">Información del dispositivo a reparar</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Equipo
                </label>
                <Select
                  value={equipmentData.tipo}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => 
                    handleEquipmentTypeChange(e.target.value)
                  }
                  className="w-full"
                >
                  <option value="Telefono">Teléfono</option>
                  <option value="Tablet">Tablet</option>
                  <option value="Laptop">Laptop</option>
                  <option value="Consola">Consola</option>
                  <option value="Otro">Otro</option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marca *
                </label>
                {equipmentData.tipo === 'Otro' ? (
                  <Input
                    value={equipmentData.marca}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      setEquipmentData({ ...equipmentData, marca: e.target.value })
                    }
                    placeholder="Escribe la marca..."
                    className="w-full"
                  />
                ) : (
                  <Select
                    value={equipmentData.marca}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => 
                      handleBrandChange(e.target.value)
                    }
                    className="w-full"
                  >
                    <option value="">Seleccionar marca...</option>
                    {getAvailableBrands().map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </Select>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Modelo *
                </label>
                {equipmentData.tipo === 'Otro' || !equipmentData.marca ? (
                  <Input
                    value={equipmentData.modelo}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      setEquipmentData({ ...equipmentData, modelo: e.target.value })
                    }
                    placeholder="Escribe el modelo..."
                    className="w-full"
                    disabled={equipmentData.tipo !== 'Otro' && !equipmentData.marca}
                  />
                ) : (
                  <Select
                    value={equipmentData.modelo}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => 
                      setEquipmentData({ ...equipmentData, modelo: e.target.value })
                    }
                    className="w-full"
                  >
                    <option value="">Seleccionar modelo...</option>
                    {getAvailableModels().map(model => (
                      <option key={model} value={model}>{model}</option>
                    ))}
                  </Select>
                )}
                {equipmentData.tipo !== 'Otro' && !equipmentData.marca && (
                  <p className="text-xs text-gray-500 mt-1">
                    Selecciona una marca primero para ver los modelos disponibles
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <Input
                  value={equipmentData.color}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setEquipmentData({ ...equipmentData, color: e.target.value })
                  }
                  placeholder="Ej: Negro, Blanco, Azul"
                  className="w-full"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Diagnóstico Inicial
              </label>
              <textarea
                value={equipmentData.diagnostico}
                onChange={(e) => setEquipmentData({ ...equipmentData, diagnostico: e.target.value })}
                placeholder="Describe el problema reportado por el cliente..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={4}
              />
            </div>
          </Card>
        )}

        {currentStep === 'resumen' && (
          <Card className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <FileText size={16} className="text-purple-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900">Resumen de la Reparación</h4>
              <span className="text-sm text-gray-500">Revisa los datos antes de crear la orden</span>
            </div>
            
            <div className="space-y-6">
              {/* Cliente */}
              <div>
                <h5 className="font-medium text-gray-700 mb-3">Cliente</h5>
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <User size={20} className="text-blue-600" />
                    <div>
                      <p className="font-medium text-blue-900">{selectedClient?.nombre}</p>
                      <div className="flex gap-4 text-sm text-blue-700 mt-1">
                        {selectedClient?.telefono && <span>📞 {selectedClient.telefono}</span>}
                        {selectedClient?.correo && <span>✉️ {selectedClient.correo}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Equipo */}
              <div>
                <h5 className="font-medium text-gray-700 mb-3">Equipo</h5>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <Smartphone size={20} className="text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">
                        {equipmentData.tipo} {equipmentData.marca} {equipmentData.modelo}
                      </p>
                      {equipmentData.color && (
                        <p className="text-sm text-green-700 mt-1">Color: {equipmentData.color}</p>
                      )}
                      {equipmentData.diagnostico && (
                        <p className="text-sm text-green-700 mt-2">
                          <strong>Problema:</strong> {equipmentData.diagnostico}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Anticipo */}
              <div>
                <h5 className="font-medium text-gray-700 mb-3">Anticipo</h5>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="space-y-4">
                    {/* Monto del anticipo */}
                    <div>
                      <label className="block text-sm font-medium text-orange-800 mb-2">
                        Monto del Anticipo *
                      </label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={anticipoData.monto}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          setAnticipoData({ ...anticipoData, monto: parseFloat(e.target.value) || 0 })
                        }
                        placeholder="0.00"
                        className="w-full"
                      />
                    </div>

                    {/* Método de pago */}
                    <div>
                      <label className="block text-sm font-medium text-orange-800 mb-2">
                        Método de Pago *
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="metodo-pago"
                            value="efectivo"
                            checked={anticipoData.metodo === 'efectivo'}
                            onChange={() => handleAnticipoMethodChange('efectivo')}
                            className="mr-2"
                          />
                          <span className="text-sm text-orange-800">Efectivo</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="metodo-pago"
                            value="transferencia"
                            checked={anticipoData.metodo === 'transferencia'}
                            onChange={() => handleAnticipoMethodChange('transferencia')}
                            className="mr-2"
                          />
                          <span className="text-sm text-orange-800">Transferencia/Tarjeta</span>
                        </label>
                      </div>
                    </div>

                    {/* Comprobante para transferencia */}
                    {anticipoData.metodo === 'transferencia' && (
                      <div>
                        <label className="block text-sm font-medium text-orange-800 mb-2">
                          Comprobante de Pago
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleComprobanteUpload}
                          className="w-full text-sm text-orange-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200"
                        />
                        {anticipoData.comprobanteUrl && (
                          <div className="mt-2">
                            <img
                              src={anticipoData.comprobanteUrl}
                              alt="Comprobante"
                              className="max-w-xs max-h-32 object-contain rounded border"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Resumen del anticipo */}
                    {anticipoData.monto > 0 && anticipoData.metodo && (
                      <div className="bg-orange-100 rounded p-3">
                        <p className="text-sm text-orange-800">
                          <strong>Anticipo:</strong> Q{anticipoData.monto.toFixed(2)} - {anticipoData.metodo === 'efectivo' ? 'Efectivo' : 'Transferencia/Tarjeta'}
                          {anticipoData.metodo === 'efectivo' && ' ✓'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between">
          <div>
            {currentStep !== 'cliente' && (
              <Button
                variant="ghost"
                onClick={handleBack}
                className="text-gray-600"
              >
                <ArrowLeft size={16} className="mr-2" />
                Anterior
              </Button>
            )}
          </div>
          
          <div className="flex gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/reparaciones')}
            >
              Cancelar
            </Button>
            
            {currentStep === 'resumen' ? (
              <Button
                disabled={!canContinue() || isCreatingRepair}
                onClick={handleSubmit}
                className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
              >
                {isCreatingRepair ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creando...
                  </>
                ) : (
                  <>
                    <Save size={16} className="mr-2" />
                    Crear Reparación
                  </>
                )}
              </Button>
            ) : (
              <Button
                disabled={!canContinue()}
                onClick={handleNext}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Continuar
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}