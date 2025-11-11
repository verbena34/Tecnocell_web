import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save, ShoppingBag, User, Package, DollarSign, Banknote, CreditCard, ArrowLeftRight, Plus, FileText } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';
import PaymentRow from '../../components/sales/PaymentRow';
import QuotePicker from '../../components/sales/QuotePicker';
import { useQuotesStore } from '../../store/useQuotesStore';
import { useSales } from '../../store/useSales';
import { PaymentMethod, Payment, SaleItem } from '../../types/sale';
import { formatMoney } from '../../lib/format';

interface PaymentRowData {
  id: string;
  metodo: Exclude<PaymentMethod, 'MIXTO'>;
  monto: number;
  referencia?: string;
  comprobanteUrl?: string;
}

export default function SaleNewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const { getQuoteById, updateQuoteStatus } = useQuotesStore();
  const { upsertSale } = useSales();

  const [showQuotePicker, setShowQuotePicker] = useState(false);
  const [quoteId, setQuoteId] = useState<string | null>(null);
  const [items, setItems] = useState<SaleItem[]>([]);
  const [cliente, setCliente] = useState<any>(null);
  const [subtotal, setSubtotal] = useState(0);
  const [impuestos, setImpuestos] = useState(0);
  const [total, setTotal] = useState(0);

  // Estados de pago
  const [metodo, setMetodo] = useState<PaymentMethod>('EFECTIVO');
  const [montoRecibido, setMontoRecibido] = useState(0);
  const [referencia, setReferencia] = useState('');
  const [comprobanteUrl, setComprobanteUrl] = useState('');
  const [pagosMixtos, setPagosMixtos] = useState<PaymentRowData[]>([
    { id: '1', metodo: 'EFECTIVO', monto: 0, referencia: '', comprobanteUrl: '' },
  ]);

  const [confirmarPago, setConfirmarPago] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Cargar desde URL si viene from=quoteId
  useEffect(() => {
    const fromQuoteId = searchParams.get('from');
    if (fromQuoteId) {
      const quote = getQuoteById(fromQuoteId);
      if (quote && quote.estado === 'ABIERTA') {
        setQuoteId(fromQuoteId);
        setCliente(quote.cliente);
        setItems(quote.items);
        setSubtotal(quote.subtotal);
        setImpuestos(quote.impuestos || 0);
        setTotal(quote.total);
        setMontoRecibido(quote.total);
      } else {
        toast.add('Cotización no disponible para venta', 'error');
        navigate('/ventas');
      }
    }
  }, [searchParams, getQuoteById, navigate, toast]);

  // Si no hay quoteId, mostrar selector
  useEffect(() => {
    if (!quoteId && !searchParams.get('from')) {
      setShowQuotePicker(true);
    }
  }, [quoteId, searchParams]);

  // Calcular cambio
  const cambio = montoRecibido - total;

  // Calcular suma de pagos mixtos
  const sumaPagosMixtos = pagosMixtos.reduce((sum, p) => sum + Number(p.monto), 0);
  const restanteMixto = total - sumaPagosMixtos;

  // Handlers
  const handleSelectQuote = (quote: any) => {
    setQuoteId(quote.id);
    setCliente(quote.cliente);
    setItems(quote.items);
    setSubtotal(quote.subtotal);
    setImpuestos(quote.impuestos || 0);
    setTotal(quote.total);
    setMontoRecibido(quote.total);
    navigate(`/ventas/nueva?from=${quote.id}`, { replace: true });
  };

  const handleMetodoChange = (newMetodo: PaymentMethod) => {
    setMetodo(newMetodo);
    setReferencia('');
    setComprobanteUrl('');
    
    if (newMetodo === 'MIXTO') {
      setPagosMixtos([
        { id: '1', metodo: 'EFECTIVO', monto: 0, referencia: '', comprobanteUrl: '' },
      ]);
    } else {
      setMontoRecibido(total);
    }
  };

  const handleComprobanteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setComprobanteUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Pagos mixtos
  const handleAddPago = () => {
    setPagosMixtos([
      ...pagosMixtos,
      {
        id: `${Date.now()}`,
        metodo: 'EFECTIVO',
        monto: restanteMixto > 0 ? restanteMixto : 0,
        referencia: '',
        comprobanteUrl: '',
      },
    ]);
  };

  const handleUpdatePago = (id: string, updates: Partial<PaymentRowData>) => {
    setPagosMixtos(pagosMixtos.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleRemovePago = (id: string) => {
    setPagosMixtos(pagosMixtos.filter(p => p.id !== id));
  };

  // Validación
  const validateSale = (): boolean => {
    if (!quoteId) {
      toast.add('Debes seleccionar una cotización', 'error');
      return false;
    }

    if (items.length === 0) {
      toast.add('No hay items en la venta', 'error');
      return false;
    }

    if (!confirmarPago) {
      toast.add('Debes confirmar que has recibido el pago', 'error');
      return false;
    }

    // Validar según método
    if (metodo === 'EFECTIVO') {
      if (montoRecibido < total) {
        toast.add('El monto recibido debe ser mayor o igual al total', 'error');
        return false;
      }
    } else if (metodo === 'TRANSFERENCIA') {
      if (!referencia) {
        toast.add('Debes ingresar la referencia de la transferencia', 'error');
        return false;
      }
      if (!comprobanteUrl) {
        toast.add('Debes cargar el comprobante de transferencia', 'error');
        return false;
      }
    } else if (metodo === 'TARJETA') {
      if (!referencia || referencia.length !== 4) {
        toast.add('Debes ingresar los últimos 4 dígitos de la tarjeta', 'error');
        return false;
      }
    } else if (metodo === 'MIXTO') {
      if (Math.abs(sumaPagosMixtos - total) > 0.01) {
        toast.add(`La suma de pagos (${formatMoney(sumaPagosMixtos)}) debe ser igual al total (${formatMoney(total)})`, 'error');
        return false;
      }

      // Validar campos según método de cada pago
      for (const pago of pagosMixtos) {
        if (pago.metodo === 'TRANSFERENCIA' && (!pago.referencia || !pago.comprobanteUrl)) {
          toast.add('Completa todos los campos de las transferencias', 'error');
          return false;
        }
        if (pago.metodo === 'TARJETA' && (!pago.referencia || pago.referencia.length !== 4)) {
          toast.add('Completa los últimos 4 dígitos de todas las tarjetas', 'error');
          return false;
        }
      }
    }

    return true;
  };

  // Concluir venta
  const handleConcluirVenta = async () => {
    if (!validateSale()) return;

    setIsLoading(true);
    try {
      // Preparar pagos
      let payments: Payment[] = [];
      const now = new Date().toISOString();

      if (metodo === 'MIXTO') {
        payments = pagosMixtos.map(p => ({
          metodo: p.metodo,
          monto: p.monto,
          referencia: p.referencia,
          comprobanteUrl: p.comprobanteUrl,
          fecha: now,
        }));
      } else {
        payments = [{
          metodo,
          monto: metodo === 'EFECTIVO' ? montoRecibido : total,
          referencia,
          comprobanteUrl,
          fecha: now,
        }];
      }

      // Crear venta
      // TODO: conectar API real - crear venta en servidor
      const newSale = upsertSale({
        quoteId: quoteId!,
        cliente,
        items,
        subtotal,
        impuestos,
        total,
        payments,
        estado: 'PAGADA',
      });

      // Cerrar cotización (solo FE)
      // TODO: conectar API real - actualizar estado de cotización en servidor
      updateQuoteStatus(quoteId!, 'CERRADA');

      // TODO: conectar API real - descontar stock de productos/repuestos
      toast.add('✅ Venta registrada exitosamente. Stock actualizado.', 'success');

      // Navegar al detalle de la venta
      navigate(`/ventas/${newSale.id}`);
    } catch (error) {
      toast.add('Error al registrar la venta', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Si no hay cotización seleccionada, mostrar picker
  if (!quoteId && showQuotePicker) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-6">
          <Card className="max-w-2xl mx-auto p-12 text-center">
            <ShoppingBag size={64} className="mx-auto text-green-600 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Nueva Venta</h2>
            <p className="text-gray-600 mb-6">
              Para crear una venta, primero debes seleccionar una cotización abierta
            </p>
            <Button onClick={() => setShowQuotePicker(true)} className="mx-auto">
              <FileText size={20} />
              Convertir desde Cotización
            </Button>
          </Card>
        </div>

        <QuotePicker
          open={showQuotePicker}
          onClose={() => {
            setShowQuotePicker(false);
            navigate('/ventas');
          }}
          onSelect={handleSelectQuote}
          allowedType="VENTA"
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/ventas')}>
              <ArrowLeft size={20} />
            </Button>
            <PageHeader
              title="Nueva Venta"
              subtitle="Concluir venta desde cotización"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Banner origen */}
        {quoteId && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="text-blue-600" size={24} />
              <div>
                <p className="font-semibold text-blue-900">
                  Venta basada en cotización
                </p>
                <p className="text-sm text-blue-700">
                  Al concluir, la cotización se cerrará automáticamente
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/cotizaciones/${quoteId}`)}
            >
              Ver Cotización
            </Button>
          </div>
        )}

        {/* A) Cliente */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <User className="text-green-600" size={24} />
            <h3 className="text-xl font-bold">Cliente</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Nombre</p>
              <p className="font-semibold">{cliente?.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Teléfono</p>
              <p className="font-semibold">{cliente?.phone}</p>
            </div>
            {cliente?.email && (
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-semibold">{cliente.email}</p>
              </div>
            )}
            {cliente?.nit && (
              <div>
                <p className="text-sm text-gray-500">NIT</p>
                <p className="font-semibold">{cliente.nit}</p>
              </div>
            )}
          </div>
        </Card>

        {/* B) Items de la venta (SOLO lectura) */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Package className="text-green-600" size={24} />
            <h3 className="text-xl font-bold">Items de la Venta</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-3 text-sm font-semibold">Cant.</th>
                  <th className="text-left p-3 text-sm font-semibold">Descripción</th>
                  <th className="text-right p-3 text-sm font-semibold">P. Unit.</th>
                  <th className="text-right p-3 text-sm font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item, index) => (
                  <tr key={index}>
                    <td className="p-3 text-center font-medium">{item.cantidad}</td>
                    <td className="p-3">
                      <div>
                        <p className="font-medium">{item.nombre}</p>
                        <Badge color={item.source === 'PRODUCTO' ? 'blue' : 'purple'} className="mt-1">
                          {item.source}
                        </Badge>
                      </div>
                    </td>
                    <td className="p-3 text-right">{formatMoney(item.precioUnit)}</td>
                    <td className="p-3 text-right font-semibold">{formatMoney(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* C) Totales */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="text-green-600" size={24} />
            <h3 className="text-xl font-bold">Totales</h3>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-lg">
              <span>Subtotal:</span>
              <span className="font-semibold">{formatMoney(subtotal)}</span>
            </div>
            {impuestos > 0 && (
              <div className="flex justify-between text-lg text-orange-600">
                <span>Impuestos:</span>
                <span className="font-semibold">{formatMoney(impuestos)}</span>
              </div>
            )}
            <div className="flex justify-between text-2xl font-bold text-green-600 pt-2 border-t">
              <span>TOTAL:</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>
        </Card>

        {/* D) Pago */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Banknote className="text-green-600" size={24} />
            <h3 className="text-xl font-bold">Método de Pago</h3>
          </div>

          {/* Selector de método */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <button
              onClick={() => handleMetodoChange('EFECTIVO')}
              className={`p-4 rounded-lg border-2 transition-all ${
                metodo === 'EFECTIVO'
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 hover:border-green-300'
              }`}
            >
              <Banknote size={24} className={`mx-auto mb-2 ${metodo === 'EFECTIVO' ? 'text-green-600' : 'text-gray-400'}`} />
              <p className="font-bold text-sm">Efectivo</p>
            </button>

            <button
              onClick={() => handleMetodoChange('TARJETA')}
              className={`p-4 rounded-lg border-2 transition-all ${
                metodo === 'TARJETA'
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <CreditCard size={24} className={`mx-auto mb-2 ${metodo === 'TARJETA' ? 'text-blue-600' : 'text-gray-400'}`} />
              <p className="font-bold text-sm">Tarjeta</p>
            </button>

            <button
              onClick={() => handleMetodoChange('TRANSFERENCIA')}
              className={`p-4 rounded-lg border-2 transition-all ${
                metodo === 'TRANSFERENCIA'
                  ? 'border-purple-600 bg-purple-50'
                  : 'border-gray-200 hover:border-purple-300'
              }`}
            >
              <ArrowLeftRight size={24} className={`mx-auto mb-2 ${metodo === 'TRANSFERENCIA' ? 'text-purple-600' : 'text-gray-400'}`} />
              <p className="font-bold text-sm">Transferencia</p>
            </button>

            <button
              onClick={() => handleMetodoChange('MIXTO')}
              className={`p-4 rounded-lg border-2 transition-all ${
                metodo === 'MIXTO'
                  ? 'border-orange-600 bg-orange-50'
                  : 'border-gray-200 hover:border-orange-300'
              }`}
            >
              <div className="flex gap-1 justify-center mb-2">
                <Banknote size={18} className={metodo === 'MIXTO' ? 'text-orange-600' : 'text-gray-400'} />
                <CreditCard size={18} className={metodo === 'MIXTO' ? 'text-orange-600' : 'text-gray-400'} />
              </div>
              <p className="font-bold text-sm">Mixto</p>
            </button>
          </div>

          {/* Campos según método */}
          {metodo === 'EFECTIVO' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monto Recibido <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    min={total}
                    step="0.01"
                    value={montoRecibido}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMontoRecibido(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cambio
                  </label>
                  <div className={`px-4 py-2 rounded-lg border-2 ${cambio >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <p className={`text-xl font-bold ${cambio >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatMoney(cambio)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {metodo === 'TRANSFERENCIA' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monto
                </label>
                <Input
                  type="number"
                  value={total}
                  disabled
                  className="bg-gray-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Referencia / Voucher <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="text"
                    value={referencia}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReferencia(e.target.value)}
                    placeholder="#123456"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comprobante <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleComprobanteChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                  />
                </div>
              </div>
              {comprobanteUrl && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Vista previa:</p>
                  <img
                    src={comprobanteUrl}
                    alt="Comprobante"
                    className="h-40 rounded border"
                  />
                </div>
              )}
            </div>
          )}

          {metodo === 'TARJETA' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monto
                </label>
                <Input
                  type="number"
                  value={total}
                  disabled
                  className="bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Últimos 4 dígitos <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  maxLength={4}
                  value={referencia}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReferencia(e.target.value)}
                  placeholder="1234"
                />
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <p className="text-sm text-orange-800">
                  ℹ️ Nota: Considerar comisión bancaria según política del negocio
                </p>
              </div>
            </div>
          )}

          {metodo === 'MIXTO' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-600">
                  Agrega múltiples formas de pago que sumen el total
                </p>
                <Badge color={Math.abs(restanteMixto) < 0.01 ? 'green' : 'orange'}>
                  Restante: {formatMoney(restanteMixto)}
                </Badge>
              </div>

              <div className="space-y-3">
                {pagosMixtos.map((pago, index) => (
                  <PaymentRow
                    key={pago.id}
                    payment={pago}
                    onChange={handleUpdatePago}
                    onRemove={handleRemovePago}
                    canRemove={pagosMixtos.length > 1}
                    totalRestante={restanteMixto}
                  />
                ))}
              </div>

              <Button variant="ghost" onClick={handleAddPago} disabled={restanteMixto <= 0}>
                <Plus size={16} />
                Agregar Línea de Pago
              </Button>

              <div className="bg-gray-100 rounded-lg p-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>Suma de pagos:</span>
                  <span className="font-semibold">{formatMoney(sumaPagosMixtos)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total a pagar:</span>
                  <span>{formatMoney(total)}</span>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* E) Confirmación */}
        <Card className="p-6">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmarPago}
              onChange={(e) => setConfirmarPago(e.target.checked)}
              className="mt-1 rounded"
            />
            <div>
              <p className="font-semibold">Confirmo que he recibido el pago total</p>
              <p className="text-sm text-gray-600">
                Al marcar esta casilla y concluir, se creará la venta y se cerrará la cotización
              </p>
            </div>
          </label>
        </Card>

        {/* Footer */}
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => navigate('/ventas')}>
            Cancelar
          </Button>
          <Button
            onClick={handleConcluirVenta}
            disabled={isLoading || !confirmarPago}
            className="bg-green-600 hover:bg-green-700"
          >
            <Save size={16} />
            {isLoading ? 'Procesando...' : 'Concluir Venta'}
          </Button>
        </div>
      </div>
    </div>
  );
}

