// Prueba rápida para verificar que CustomerPicker funciona
import React, { useState } from 'react';
import CustomerPicker from '../components/customers/CustomerPicker';
import { Cliente } from '../types/client';

export default function TestCustomerPicker() {
  const [selectedClient, setSelectedClient] = useState<Cliente | undefined>();

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Test CustomerPicker</h1>
      
      <CustomerPicker
        value={selectedClient}
        onChange={setSelectedClient}
        allowCreate={true}
        placeholder="Buscar cliente..."
      />
      
      {selectedClient && (
        <div className="mt-6 p-4 bg-green-50 rounded-lg">
          <h3 className="font-semibold">Cliente seleccionado:</h3>
          <pre className="text-sm mt-2">
            {JSON.stringify(selectedClient, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}