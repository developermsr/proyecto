'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthUser, getCurrentUser, logout } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';

interface Venta {
  id: string;
  cliente: string;
  monto: number;
  fecha: string;
  estado: 'pendiente' | 'pagada' | 'cancelada';
  descripcion?: string;
}

export default function VentasPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [ventasLoading, setVentasLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState<Venta | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [formValid, setFormValid] = useState(true); // Siempre naranja sin validación
  const [editFormValid, setEditFormValid] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          router.push('/login');
          return;
        }

        // Check permissions for ventas module
        if (currentUser.role === 'user' && (!currentUser.permissions || !currentUser.permissions.ventas.canRead)) {
          router.push('/unauthorized');
          return;
        }

        setUser(currentUser);
        await fetchVentas();
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // Initialize form validation when edit modal opens
  useEffect(() => {
    if (showEditModal && selectedVenta) {
      // Simulate initial form validation for edit form
      setEditFormValid(true); // Edit form starts with valid data
    }
  }, [showEditModal, selectedVenta]);

  const fetchVentas = async () => {
    setVentasLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/ventas?page=1&limit=10`, {
        credentials: 'omit',
      });

      if (response.ok) {
        const data = await response.json();
        setVentas(data.docs || []);
      } else {
        console.error('API Error:', response.status, response.statusText);
        setVentas([]);
      }
    } catch (error) {
      console.error('Error fetching ventas:', error);
      setVentas([]);
    } finally {
      setVentasLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    router.push('/login');
  };

  const handleCreateVenta = () => {
    setShowCreateModal(true);
  };

  const handleEditVenta = (venta: Venta) => {
    setSelectedVenta(venta);
    setShowEditModal(true);
  };

  const handleDeleteVenta = async (ventaId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta venta?')) {
      try {
        // Call the backend API to delete the venta
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/ventas/${ventaId}`, {
          method: 'DELETE',
          credentials: 'omit',
        });

        if (response.ok) {
          // Remove from local state only after successful API deletion
          setVentas(ventas.filter(v => v.id !== ventaId));
          console.log('Venta deleted successfully');
        } else {
          console.error('Failed to delete venta:', response.statusText);
          alert('Error al eliminar la venta. Por favor, inténtalo de nuevo.');
        }
      } catch (error) {
        console.error('Error deleting venta:', error);
        alert('Error al eliminar la venta. Por favor, inténtalo de nuevo.');
      }
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const validateCreateForm = (formData: FormData) => {
    const cliente = formData.get('cliente') as string;
    const monto = formData.get('monto') as string;
    const fecha = formData.get('fecha') as string;
    const productoNombre = formData.get('productoNombre') as string;
    const productoCantidad = formData.get('productoCantidad') as string;
    const productoPrecio = formData.get('productoPrecio') as string;

    const isValid =
      cliente?.trim() !== '' &&
      monto !== '' && parseFloat(monto) > 0 &&
      fecha !== '' &&
      productoNombre?.trim() !== '' &&
      productoCantidad !== '' && parseInt(productoCantidad) > 0 &&
      productoPrecio !== '' && parseFloat(productoPrecio) > 0;

    console.log('Validando formulario de venta:', { cliente, monto, fecha, productoNombre, productoCantidad, productoPrecio, isValid });
    setFormValid(isValid);
    return isValid;
  };

  const validateEditForm = (formData: FormData) => {
    const cliente = formData.get('cliente') as string;
    const monto = formData.get('monto') as string;

    const isValid =
      cliente?.trim() !== '' &&
      monto !== '' && parseFloat(monto) > 0;

    console.log('Validando formulario de edición:', { cliente, monto, isValid });
    setEditFormValid(isValid);
    return isValid;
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

  const canCreate = user.role === 'admin' || (user.permissions?.ventas?.canCreate);
  const canUpdate = user.role === 'admin' || (user.permissions?.ventas?.canUpdate);
  const canDelete = user.role === 'admin' || (user.permissions?.ventas?.canDelete);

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
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">Ventas</h1>
                  <p className="text-lg text-gray-600">Gestiona las transacciones de ventas</p>
                </div>
                {canCreate && (
                  <button className="btn-primary mt-4 sm:mt-0 hover-lift" onClick={handleCreateVenta}>
                    <i className="fas fa-plus text-sm inline-block w-4 text-center"></i>
                    Nueva Venta
                  </button>
                )}
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '100ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-shopping-cart text-orange-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">{ventas.length}</span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Total Ventas</h3>
                  </div>
                </div>

                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '150ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-dollar-sign text-green-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">
                        {formatCurrency(ventas.filter(v => v.estado === 'pagada').reduce((sum, v) => sum + v.monto, 0))}
                      </span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Ventas Pagadas</h3>
                  </div>
                </div>

                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '200ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-clock text-yellow-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">
                        {ventas.filter(v => v.estado === 'pendiente').length}
                      </span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Pendientes</h3>
                  </div>
                </div>

                <div className="card hover-lift animate-fade-in" style={{ animationDelay: '250ms' }}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                        <i className="fas fa-exclamation-triangle text-red-600 text-lg"></i>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">
                        {formatCurrency(ventas.filter(v => v.estado === 'pendiente').reduce((sum, v) => sum + v.monto, 0))}
                      </span>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium">Por Cobrar</h3>
                  </div>
                </div>
              </div>

              {/* Table */}
              {ventasLoading ? (
                <div className="flex flex-col items-center justify-center h-64 card">
                  <div className="loading-spinner loading-spinner-lg mb-4"></div>
                  <p className="text-gray-600">Cargando ventas...</p>
                </div>
              ) : (
                <div className="card animate-fade-in" style={{ animationDelay: '300ms' }}>
                  <div className="p-6">
                    {ventas.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-shopping-cart text-gray-400 text-3xl"></i>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No hay ventas registradas</h3>
                        <p className="text-gray-600">Comienza registrando tu primera venta</p>
                        {canCreate && (
                          <button className="btn-primary mt-4" onClick={handleCreateVenta}>
                            <i className="fas fa-plus mr-2"></i>
                            Nueva Venta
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
                                Fecha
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
                            {ventas.map((venta, index) => (
                              <tr key={venta.id} className="hover:bg-gray-50 transition-colors animate-fade-in" style={{ animationDelay: `${400 + index * 50}ms` }}>
                                <td className="px-6 py-4">
                                  <div className="flex items-center">
                                    <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center text-white font-semibold mr-4">
                                      {venta.cliente.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="text-sm font-medium text-gray-900">{venta.cliente}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm font-semibold text-gray-900">{formatCurrency(venta.monto)}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm text-gray-600">{formatDate(venta.fecha)}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`status-badge ${
                                    venta.estado === 'pagada' ? 'status-success' :
                                    venta.estado === 'pendiente' ? 'status-warning' :
                                    'status-danger'
                                  }`}>
                                    {venta.estado === 'pagada' ? 'Pagada' : venta.estado === 'pendiente' ? 'Pendiente' : 'Vencida'}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="max-w-xs">
                                    <p className="text-sm text-gray-600 truncate">
                                      {venta.descripcion || 'Sin descripción'}
                                    </p>
                                  </div>
                                </td>
                                {(canUpdate || canDelete) && (
                                  <td className="px-6 py-4">
                                    <div className="flex space-x-2">
                                      {canUpdate && (
                                        <button
                                          className="btn-secondary text-sm hover-lift"
                                          onClick={() => handleEditVenta(venta)}
                                        >
                                          <i className="fas fa-edit text-xs"></i>
                                          Editar
                                        </button>
                                      )}
                                      {canDelete && (
                                        <button
                                          className="text-red-600 hover:text-red-800 text-sm font-medium hover-lift"
                                          onClick={() => handleDeleteVenta(venta.id)}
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
      {/* Modal Crear Venta */}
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
            <h2 className="text-xl font-bold mb-4">Nueva Venta</h2>
            <form onSubmit={async (e) => {
              console.log('Formulario de venta enviado');
              e.preventDefault();
              const formData = new FormData(e.currentTarget);

              if (!validateCreateForm(formData)) {
                console.error('Formulario inválido');
                return;
              }

              try {
                console.log('Enviando petición a la API...');
                const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/ventas`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    cliente: formData.get('cliente'),
                    monto: parseFloat(formData.get('monto') as string),
                    fecha: formData.get('fecha'),
                    descripcion: formData.get('descripcion'),
                    estado: 'pendiente',
                    productos: [{
                      nombre: formData.get('productoNombre'),
                      cantidad: parseInt(formData.get('productoCantidad') as string) || 1,
                      precio: parseFloat(formData.get('productoPrecio') as string),
                    }]
                  }),
                  credentials: 'omit',
                });

                console.log('Respuesta de la API:', response.status);

                if (response.ok) {
                  await fetchVentas();
                  setShowCreateModal(false);
                  setFormValid(false);
                  console.log('Venta creada exitosamente');
                } else {
                  console.error('Error en la respuesta de la API:', response.statusText);
                }
              } catch (error) {
                console.error('Error creating venta:', error);
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                <input
                  name="cliente"
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateCreateForm(formData);
                  }}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                <input
                  name="monto"
                  type="number"
                  step="0.01"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateCreateForm(formData);
                  }}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                <input
                  name="fecha"
                  type="date"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateCreateForm(formData);
                  }}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Producto</label>
                <input
                  name="productoNombre"
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Nombre del producto"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateCreateForm(formData);
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad</label>
                  <input
                    name="productoCantidad"
                    type="number"
                    min="1"
                    required
                    defaultValue={1}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio Unitario</label>
                  <input
                    name="productoPrecio"
                    type="number"
                    step="0.01"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  name="descripcion"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={3}
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateCreateForm(formData);
                  }}
                ></textarea>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setFormValid(false);
                  }}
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

      {/* Modal Editar Venta */}
      {showEditModal && selectedVenta && (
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
            <h2 className="text-xl font-bold mb-4">Editar Venta</h2>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);

              if (!validateEditForm(formData)) {
                console.error('Formulario inválido');
                return;
              }

              try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/ventas/${selectedVenta.id}`, {
                  method: 'PATCH',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    cliente: formData.get('cliente'),
                    monto: parseFloat(formData.get('monto') as string),
                    descripcion: formData.get('descripcion'),
                    estado: formData.get('estado'),
                  }),
                  credentials: 'omit',
                });
                if (response.ok) {
                  await fetchVentas();
                  setShowEditModal(false);
                  setSelectedVenta(null);
                  setEditFormValid(false);
                }
              } catch (error) {
                console.error('Error updating venta:', error);
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                <input
                  name="cliente"
                  type="text"
                  required
                  defaultValue={selectedVenta.cliente}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateEditForm(formData);
                  }}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                <input
                  name="monto"
                  type="number"
                  step="0.01"
                  required
                  defaultValue={selectedVenta.monto}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateEditForm(formData);
                  }}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  name="estado"
                  defaultValue={selectedVenta.estado}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateEditForm(formData);
                  }}
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="pagada">Pagada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  name="descripcion"
                  defaultValue={selectedVenta.descripcion || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={3}
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateEditForm(formData);
                  }}
                ></textarea>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedVenta(null);
                    setEditFormValid(false);
                  }}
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