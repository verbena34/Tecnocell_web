import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Printer, FileText, ShoppingBag, DollarSign, Calendar } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import QuotePicker from '../../components/sales/QuotePicker';
import { useSales } from '../../store/useSales';
import { formatMoney, formatDate } from '../../lib/format';

export default function SalesPage() {
  const navigate = useNavigate();
  const { sales, getTodaySales, getTotalRevenue } = useSales();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showQuotePicker, setShowQuotePicker] = useState(false);

  // Filtrar ventas
  const filteredSales = useMemo(() => {
    return sales.filter(sale => {
      const matchesSearch = searchTerm === '' || 
        sale.cliente.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.cliente.phone.includes(searchTerm);
      
      return matchesSearch;
    });
  }, [sales, searchTerm]);

  // Estadísticas
  const stats = useMemo(() => {
    const today = getTodaySales();
    const totalVentas = sales.filter(s => s.estado === 'PAGADA').length;
    const ventasHoy = today.length;
    const ingresos = getTotalRevenue();
    const promedio = totalVentas > 0 ? ingresos / totalVentas : 0;
    
    return { totalVentas, ventasHoy, ingresos, promedio };
  }, [sales, getTodaySales, getTotalRevenue]);

  const handleNewSale = (quote: any) => {
    navigate(`/ventas/nueva?from=${quote.id}`);
  };

  const handleViewSale = (id: string) => {
    navigate(`/ventas/${id}`);
  };

  const getPaymentMethodDisplay = (sale: typeof sales[0]) => {
    if (sale.payments.length === 1) {
      return sale.payments[0].metodo;
    } else {
      return 'MIXTO';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <PageHeader
              title="Gestión de Ventas"
              subtitle="Control y seguimiento de todas las ventas"
            />
            <Button 
              onClick={() => setShowQuotePicker(true)}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
            >
              <FileText size={20} />
              Convertir desde Cotización
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500 rounded-lg">
                <ShoppingBag className="text-white" size={24} />
              </div>
              <div>
                <p className="text-sm text-green-600 font-medium">Total Ventas</p>
                <p className="text-2xl font-bold text-green-900">{stats.totalVentas}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500 rounded-lg">
                <Calendar className="text-white" size={24} />
              </div>
              <div>
                <p className="text-sm text-blue-600 font-medium">Ventas Hoy</p>
                <p className="text-2xl font-bold text-blue-900">{stats.ventasHoy}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500 rounded-lg">
                <DollarSign className="text-white" size={24} />
              </div>
              <div>
                <p className="text-sm text-emerald-600 font-medium">Ingresos Totales</p>
                <p className="text-2xl font-bold text-emerald-900">{formatMoney(stats.ingresos)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500 rounded-lg">
                <FileText className="text-white" size={24} />
              </div>
              <div>
                <p className="text-sm text-purple-600 font-medium">Promedio</p>
                <p className="text-2xl font-bold text-purple-900">{formatMoney(stats.promedio)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filtros */}
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input
                type="text"
                placeholder="Buscar por cliente, número o teléfono..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </Card>

        {/* Lista de ventas */}
        {filteredSales.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag size={64} className="text-gray-400" />}
            title={searchTerm ? 'No se encontraron ventas' : 'No hay ventas registradas'}
            description={searchTerm 
              ? 'Intenta ajustar los filtros de búsqueda' 
              : 'Convierte una cotización para crear tu primera venta'}
            action={
              <Button onClick={() => setShowQuotePicker(true)}>
                <FileText size={20} />
                Convertir desde Cotización
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredSales.map((sale) => (
              <Card 
                key={sale.id} 
                className="p-6 hover:shadow-xl transition-all duration-300"
              >
                <div onClick={() => handleViewSale(sale.id)} className="cursor-pointer">
                <div className="flex items-start justify-between">
                  {/* Información principal */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-lg font-bold text-gray-900">{sale.numero}</h3>
                      <Badge color={sale.estado === 'PAGADA' ? 'green' : sale.estado === 'PENDIENTE' ? 'orange' : 'red'}>
                        {sale.estado}
                      </Badge>
                      <Badge color="blue">
                        {getPaymentMethodDisplay(sale)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <ShoppingBag size={16} className="text-gray-400" />
                        <span className="font-medium">{sale.cliente.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar size={16} className="text-gray-400" />
                        <span>{formatDate(sale.createdAt)}</span>
                      </div>

                      <div className="flex items-center gap-2 text-gray-600">
                        <FileText size={16} className="text-gray-400" />
                        <span>{sale.items.length} item{sale.items.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>

                  {/* Total y acciones */}
                  <div className="text-right ml-6">
                    <p className="text-3xl font-bold text-green-600 mb-3">
                      {formatMoney(sale.total)}
                    </p>
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewSale(sale.id)}
                      >
                        <Eye size={16} />
                        Ver
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          navigate(`/ventas/${sale.id}`);
                          setTimeout(() => window.print(), 500);
                        }}
                      >
                        <Printer size={16} />
                        Imprimir
                      </Button>
                    </div>
                  </div>
                </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Quote Picker Modal */}
      <QuotePicker
        open={showQuotePicker}
        onClose={() => setShowQuotePicker(false)}
        onSelect={handleNewSale}
        allowedType="VENTA"
      />
    </div>
  );
}
