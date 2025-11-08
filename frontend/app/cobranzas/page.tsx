'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthUser, getCurrentUser, logout } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';

interface Cobranza {
  id: string;
  cliente: string;
  monto: number;
  fechaVencimiento: string;
  estado: 'pendiente' | 'pagada' | 'vencida';
  descripcion?: string;
}

export default function CobranzasPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [cobranzas, setCobranzas] = useState<Cobranza[]>([]);
  const [cobranzasLoading, setCobranzasLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCobranza, setSelectedCobranza] = useState<Cobranza | null>(null);
  const [formValid, setFormValid] = useState(true); // Siempre naranja sin validación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          router.push('/login');
          return;
        }

        // Check permissions for cobranzas module
        if (currentUser.role === 'user' && (!currentUser.permissions || !currentUser.permissions.cobranzas.canRead)) {
          router.push('/unauthorized');
          return;
        }

        setUser(currentUser);
        await fetchCobranzas();
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const fetchCobranzas = async () => {
    setCobranzasLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/cobranzas?page=1&limit=10`, {
        credentials: 'omit',
      });

      if (response.ok) {
        const data = await response.json();
        setCobranzas(data.docs || []);
      } else {
        console.error('API Error:', response.status, response.statusText);
        setCobranzas([]);
      }
    } catch (error) {
      console.error('Error fetching cobranzas:', error);
      setCobranzas([]);
    } finally {
      setCobranzasLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    router.push('/login');
  };

  const handleCreateCobranza = () => {
    setShowCreateModal(true);
  };

  const handleEditCobranza = (cobranza: Cobranza) => {
    setSelectedCobranza(cobranza);
    setShowEditModal(true);
  };

  const validateCreateForm = () => {
    const form = document.querySelector('form[data-create-form]') as HTMLFormElement;
    if (!form) return false;

    const cliente = (form.elements.namedItem('cliente') as HTMLInputElement)?.value?.trim();
    const monto = (form.elements.namedItem('monto') as HTMLInputElement)?.value?.trim();
    const fechaVencimiento = (form.elements.namedItem('fechaVencimiento') as HTMLInputElement)?.value?.trim();

    const isValid = cliente !== '' && monto !== '' && fechaVencimiento !== '';
    setFormValid(isValid);
    return isValid;
  };

  const validateEditForm = () => {
    const form = document.querySelector('form[data-edit-form]') as HTMLFormElement;
    if (!form) return false;

    const cliente = (form.elements.namedItem('cliente') as HTMLInputElement)?.value?.trim();
    const monto = (form.elements.namedItem('monto') as HTMLInputElement)?.value?.trim();
    const fechaVencimiento = (form.elements.namedItem('fechaVencimiento') as HTMLInputElement)?.value?.trim();

    const isValid = cliente !== '' && monto !== '' && fechaVencimiento !== '';
    setFormValid(isValid);
    return isValid;
  };

  const handleDeleteCobranza = async (cobranzaId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta cobranza?')) {
      try {
        // Call the backend API to delete the cobranza
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/cobranzas/${cobranzaId}`, {
          method: 'DELETE',
          credentials: 'omit',
        });

        if (response.ok) {
          // Remove from local state only after successful API deletion
          setCobranzas(cobranzas.filter(c => c.id !== cobranzaId));
          console.log('Cobranza deleted successfully');
        } else {
          console.error('Failed to delete cobranza:', response.statusText);
          alert('Error al eliminar la cobranza. Por favor, inténtalo de nuevo.');
        }
      } catch (error) {
        console.error('Error deleting cobranza:', error);
        alert('Error al eliminar la cobranza. Por favor, inténtalo de nuevo.');
      }
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    // Adjust for timezone to ensure the correct date is displayed
    const adjustedDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
    return adjustedDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Helper function to format date for input without timezone issues
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    // Get the local date parts without timezone conversion
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const isOverdue = (fechaVencimiento: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison
    const dueDate = new Date(fechaVencimiento);
    dueDate.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison
    return dueDate < today;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const canCreate = user.role === 'admin' || (user.permissions?.cobranzas?.canCreate);
  const canUpdate = user.role === 'admin' || (user.permissions?.cobranzas?.canUpdate);
  const canDelete = user.role === 'admin' || (user.permissions?.cobranzas?.canDelete);

  return (
    <>
      <div className="flex h-screen">
        <Sidebar user={user} onLogout={handleLogout} />

        <main className="flex-1 bg-gradient-to-br from-orange-50 via-white to-gray-50 overflow-auto" style={{ marginLeft: '320px' }}>
          <div className="p-8">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 animate-fade-in">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">Cobranzas</h1>
                  <p className="text-lg text-gray-600">Gestiona los pagos y cobros</p>
                </div>
                {canCreate && (
                  <button className="btn-primary mt-4 sm:mt-0 hover-lift" onClick={handleCreateCobranza}>
                    <i className="fas fa-plus text-sm inline-block"></i>
                    Nueva Cobranza
                  </button>
                )}
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '100ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-credit-card text-green-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">{cobranzas.length}</span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Total Cobranzas</h3>
                  </div>
                </div>

                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '150ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-check-circle text-green-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">
                        {formatCurrency(cobranzas.filter(c => c.estado === 'pagada').reduce((sum, c) => sum + c.monto, 0))}
                      </span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Pagado</h3>
                  </div>
                </div>

                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '200ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-clock text-yellow-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">
                        {formatCurrency(cobranzas.filter(c => c.estado === 'pendiente').reduce((sum, c) => sum + c.monto, 0))}
                      </span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Por Cobrar</h3>
                  </div>
                </div>

                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '250ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-exclamation-triangle text-red-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">
                        {cobranzas.filter(c => c.estado === 'vencida' || (c.estado === 'pendiente' && isOverdue(c.fechaVencimiento))).length}
                      </span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Vencidas</h3>
                  </div>
                </div>
              </div>

              {/* Table */}
              {cobranzasLoading ? (
                <div className="flex flex-col items-center justify-center h-64 card">
                  <div className="loading-spinner loading-spinner-lg mb-4"></div>
                  <p className="text-gray-600">Cargando cobranzas...</p>
                </div>
              ) : (
                <div className="card animate-fade-in" style={{ animationDelay: '300ms' }}>
                  <div className="p-6">
                    {cobranzas.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-credit-card text-gray-400 text-3xl"></i>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No hay cobranzas registradas</h3>
                        <p className="text-gray-600">Comienza registrando tu primera cobranza</p>
                        {canCreate && (
                          <button className="btn-primary mt-4" onClick={handleCreateCobranza}>
                            <i className="fas fa-plus mr-2"></i>
                            Nueva Cobranza
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Cliente
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Monto
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Vencimiento
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Estado
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Descripción
                              </th>
                              {(canUpdate || canDelete) && (
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Acciones
                                </th>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {cobranzas.map((cobranza, index) => (
                              <tr key={cobranza.id} className="hover:bg-gray-50 transition-colors animate-fade-in" style={{ animationDelay: `${400 + index * 50}ms` }}>
                                <td className="px-6 py-4">
                                  <div className="flex items-center">
                                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center text-white font-semibold mr-4">
                                      {cobranza.cliente.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="text-sm font-medium text-gray-900">{cobranza.cliente}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm font-semibold text-gray-900">{formatCurrency(cobranza.monto)}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm text-gray-600">{formatDate(cobranza.fechaVencimiento)}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`status-badge ${
                                    cobranza.estado === 'pagada' ? 'status-success' :
                                    cobranza.estado === 'vencida' || (cobranza.estado === 'pendiente' && isOverdue(cobranza.fechaVencimiento)) ? 'status-danger' :
                                    'status-warning'
                                  }`}>
                                    {cobranza.estado === 'pagada' ? 'Pagada' :
                                     cobranza.estado === 'vencida' ? 'Vencida' :
                                     isOverdue(cobranza.fechaVencimiento) ? 'Vencida' : 'Pendiente'}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="max-w-xs">
                                    <p className="text-sm text-gray-600 truncate">
                                      {cobranza.descripcion || 'Sin descripción'}
                                    </p>
                                  </div>
                                </td>
                                {(canUpdate || canDelete) && (
                                  <td className="px-6 py-4">
                                    <div className="flex space-x-2">
                                      {canUpdate && (
                                        <button
                                          className="btn-secondary text-sm hover-lift"
                                          onClick={() => handleEditCobranza(cobranza)}
                                        >
                                          <i className="fas fa-edit text-xs"></i>
                                          Editar
                                        </button>
                                      )}
                                      {canDelete && (
                                        <button
                                          className="text-red-600 hover:text-red-800 text-sm font-medium hover-lift"
                                          onClick={() => handleDeleteCobranza(cobranza.id)}
                                        >
                                          <i className="fas fa-trash text-xs"></i>
                                          Eliminar
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modales fuera del flujo principal */}
      {/* Modal Crear Cobranza */}
      {showCreateModal && (
        <div style={{
        position: 'fixed',
        top: '0',
        left: '0',
        right: '0',
        bottom: '0',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999999
      }}>
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Nueva Cobranza</h2>
            <form onSubmit={async (e) => {
                console.log('Formulario de cobranza enviado');
                e.preventDefault();
                const formData = new FormData(e.currentTarget);

                // Validar datos antes de enviar
                const cliente = formData.get('cliente');
                const monto = formData.get('monto');
                const fechaVencimiento = formData.get('fechaVencimiento');

                console.log('Datos del formulario:', { cliente, monto, fechaVencimiento });

                if (!cliente || !monto || !fechaVencimiento) {
                  console.error('Faltan campos requeridos');
                  return;
                }

                try {
                  console.log('Enviando petición a la API...');
                  const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/cobranzas`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                      cliente: cliente,
                      monto: parseFloat(monto as string),
                      fechaVencimiento: fechaVencimiento,
                      descripcion: formData.get('descripcion'),
                      estado: 'pendiente',
                    }),
                    credentials: 'omit',
                  });

                  console.log('Respuesta de la API:', response.status);

                  if (response.ok) {
                    await fetchCobranzas();
                    setShowCreateModal(false);
                    console.log('Cobranza creada exitosamente');
                  } else {
                    console.error('Error en la respuesta de la API:', response.statusText);
                  }
                } catch (error) {
                  console.error('Error creating cobranza:', error);
                }
              }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                <input
                  name="cliente"
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                <input
                  name="monto"
                  type="number"
                  step="0.01"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
                <input
                  name="fechaVencimiento"
                  type="date"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  name="descripcion"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  rows={3}
                ></textarea>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Crear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Cobranza */}
      {showEditModal && selectedCobranza && (
        <div style={{
        position: 'fixed',
        top: '0',
        left: '0',
        right: '0',
        bottom: '0',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999999
      }}>
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Editar Cobranza</h2>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/cobranzas/${selectedCobranza.id}`, {
                  method: 'PATCH',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    cliente: formData.get('cliente'),
                    monto: parseFloat(formData.get('monto') as string),
                    fechaVencimiento: formData.get('fechaVencimiento'),
                    descripcion: formData.get('descripcion'),
                    estado: formData.get('estado'),
                  }),
                  credentials: 'omit',
                });
                if (response.ok) {
                  await fetchCobranzas();
                  setShowEditModal(false);
                  setSelectedCobranza(null);
                }
              } catch (error) {
                console.error('Error updating cobranza:', error);
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                <input name="cliente" type="text" required defaultValue={selectedCobranza.cliente} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                <input name="monto" type="number" step="0.01" required defaultValue={selectedCobranza.monto} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
                <input name="fechaVencimiento" type="date" required defaultValue={formatDateForInput(selectedCobranza.fechaVencimiento)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select name="estado" defaultValue={selectedCobranza.estado} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                  <option value="pendiente">Pendiente</option>
                  <option value="pagada">Pagada</option>
                  <option value="vencida">Vencida</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea name="descripcion" defaultValue={selectedCobranza.descripcion || ''} className="w-full px-3 py-2 border border-gray-300 rounded-md" rows={3}></textarea>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => { setShowEditModal(false); setSelectedCobranza(null); }}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Actualizar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}