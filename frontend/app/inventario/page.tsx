'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthUser, getCurrentUser, logout } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  description?: string;
  images?: string[];
  category?: string;
  minStock?: number;
  location?: string;
  status?: string;
}

export default function InventarioPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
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

        // Check permissions for inventario module
        if (currentUser.role === 'user' && (!currentUser.permissions || !currentUser.permissions.inventario.canRead)) {
          router.push('/unauthorized');
          return;
        }

        setUser(currentUser);
        await fetchItems(currentPage);
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router, currentPage]);

  // Initialize form validation when edit modal opens
  useEffect(() => {
    if (showEditModal && selectedItem) {
      // Simulate initial form validation for edit form
      setEditFormValid(true); // Edit form starts with valid data
    }
  }, [showEditModal, selectedItem]);

  const fetchItems = async (page: number) => {
    setItemsLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/inventory-items?page=${page}&limit=10`, {
        credentials: 'omit',
      });

      if (response.ok) {
        const data = await response.json();
        setItems(data.docs || []);
        setTotalPages(data.totalPages || 1);
        setCurrentPage(data.page || 1);
      } else {
        console.error('API Error:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching inventory items:', error);
    } finally {
      setItemsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    router.push('/login');
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleCreateItem = () => {
    setShowCreateModal(true);
  };

  const handleEditItem = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowEditModal(true);
  };

  const validateCreateForm = (formData: FormData) => {
    const name = formData.get('name') as string;
    const price = formData.get('price') as string;
    const stock = formData.get('stock') as string;
    const minStock = formData.get('minStock') as string;

    const isValid =
      name?.trim() !== '' &&
      price !== '' && parseFloat(price) >= 0 &&
      stock !== '' && parseInt(stock) >= 0 &&
      minStock !== '' && parseInt(minStock) >= 0;

    console.log('Validando formulario de inventario:', { name, price, stock, minStock, isValid });
    setFormValid(isValid);
    return isValid;
  };

  const validateEditForm = (formData: FormData) => {
    const name = formData.get('name') as string;
    const price = formData.get('price') as string;
    const stock = formData.get('stock') as string;
    const minStock = formData.get('minStock') as string;

    const isValid =
      name?.trim() !== '' &&
      price !== '' && parseFloat(price) >= 0 &&
      stock !== '' && parseInt(stock) >= 0 &&
      minStock !== '' && parseInt(minStock) >= 0;

    console.log('Validando formulario de edición:', { name, price, stock, minStock, isValid });
    setEditFormValid(isValid);
    return isValid;
  };

  const handleDeleteItem = async (itemId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este item?')) {
      try {
        // Call the backend API to delete the item
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/inventory-items/${itemId}`, {
          method: 'DELETE',
          credentials: 'omit',
        });

        if (response.ok) {
          // Remove from local state only after successful API deletion
          setItems(items.filter(i => i.id !== itemId));
          console.log('Item deleted successfully');
        } else {
          console.error('Failed to delete item:', response.statusText);
          alert('Error al eliminar el item. Por favor, inténtalo de nuevo.');
        }
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Error al eliminar el item. Por favor, inténtalo de nuevo.');
      }
    }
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

  const canCreate = user.role === 'admin' || (user.permissions?.inventario?.canCreate);
  const canUpdate = user.role === 'admin' || (user.permissions?.inventario?.canUpdate);
  const canDelete = user.role === 'admin' || (user.permissions?.inventario?.canDelete);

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
                <h1 className="text-4xl font-bold text-gray-900 mb-2">Inventario</h1>
                <p className="text-lg text-gray-600">Gestiona los productos y existencias</p>
              </div>
              {canCreate && (
                <button className="btn-primary mt-4 sm:mt-0 hover-lift" onClick={() => setShowCreateModal(true)}>
                  <i className="fas fa-plus text-sm"></i>
                  Nuevo Item
                </button>
              )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '100ms' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-warehouse text-orange-600 text-lg"></i>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{items.length}</span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Total Items</h3>
                </div>
              </div>

              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '150ms' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-check-circle text-green-600 text-lg"></i>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      {items.filter(item => item.stock > 10).length}
                    </span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Stock Suficiente</h3>
                </div>
              </div>

              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '200ms' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-exclamation-triangle text-yellow-600 text-lg"></i>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      {items.filter(item => item.stock > 0 && item.stock <= 10).length}
                    </span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Stock Bajo</h3>
                </div>
              </div>

              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '250ms' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-times-circle text-gray-600 text-lg"></i>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      {items.filter(item => item.stock === 0).length}
                    </span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Sin Stock</h3>
                </div>
              </div>
            </div>

            {/* Table */}
            {itemsLoading ? (
              <div className="flex flex-col items-center justify-center h-64 card">
                <div className="loading-spinner loading-spinner-lg mb-4"></div>
                <p className="text-gray-600">Cargando inventario...</p>
              </div>
            ) : (
              <div className="card animate-fade-in" style={{ animationDelay: '300ms' }}>
                <div className="p-6">
                  {items.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-warehouse text-gray-400 text-3xl"></i>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No hay items en el inventario</h3>
                      <p className="text-gray-600">Comienza agregando tu primer producto</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Producto
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              SKU
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Precio
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Stock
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
                          {items.map((item, index) => (
                            <tr key={item.id} className="hover:bg-gray-50 transition-colors animate-fade-in" style={{ animationDelay: `${400 + index * 50}ms` }}>
                              <td className="px-6 py-4">
                                <div className="flex items-center">
                                  <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center text-white font-semibold mr-4">
                                    {item.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <code className="text-sm bg-gray-100 px-2 py-1 rounded">{item.sku}</code>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm font-semibold text-gray-900">${item.price.toFixed(2)}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm font-medium">{item.stock}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`status-badge ${
                                  item.stock > 10 ? 'status-success' :
                                  item.stock > 0 ? 'status-warning' :
                                  'status-danger'
                                }`}>
                                  {item.stock > 10 ? 'Disponible' : item.stock > 0 ? 'Stock Bajo' : 'Sin Stock'}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="max-w-xs">
                                  <p className="text-sm text-gray-600 truncate">
                                    {item.description || 'Sin descripción'}
                                  </p>
                                </div>
                              </td>
                              {(canUpdate || canDelete) && (
                                <td className="px-6 py-4">
                                  <div className="flex space-x-2">
                                    {canUpdate && (
                                      <button
                                        className="btn-secondary text-sm hover-lift"
                                        onClick={() => handleEditItem(item)}
                                      >
                                        <i className="fas fa-edit text-xs"></i>
                                        Editar
                                      </button>
                                    )}
                                    {canDelete && (
                                      <button
                                        className="text-red-600 hover:text-red-800 text-sm font-medium hover-lift"
                                        onClick={() => handleDeleteItem(item.id)}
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

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Mostrando <span className="font-medium">{items.length}</span> de{' '}
                        <span className="font-medium">{totalPages * 10}</span> resultados
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          ← Anterior
                        </button>
                        {[...Array(totalPages)].map((_, index) => (
                          <button
                            key={index + 1}
                            onClick={() => handlePageChange(index + 1)}
                            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                              currentPage === index + 1
                                ? 'bg-orange-600 text-white'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                          >
                            {index + 1}
                          </button>
                        ))}
                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Siguiente →
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      </div>

      {/* Modales fuera del flujo principal */}
      {/* Modal Crear Item */}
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
            <h2 className="text-xl font-bold mb-4">Nuevo Item</h2>
            <form onSubmit={async (e) => {
              console.log('Formulario de item enviado');
              e.preventDefault();
              const formData = new FormData(e.currentTarget);

              if (!validateCreateForm(formData)) {
                console.error('Formulario inválido');
                return;
              }

              try {
                console.log('Enviando petición a la API...');
                const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/inventory-items`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    name: formData.get('name'),
                    description: formData.get('description'),
                    category: formData.get('category'),
                    sku: formData.get('sku'),
                    price: parseFloat(formData.get('price') as string),
                    stock: parseInt(formData.get('stock') as string),
                    minStock: parseInt(formData.get('minStock') as string) || 5,
                    location: formData.get('location'),
                    status: formData.get('status') || 'active',
                  }),
                  credentials: 'omit',
                });

                console.log('Respuesta de la API:', response.status);

                if (response.ok) {
                  await fetchItems(currentPage);
                  setShowCreateModal(false);
                  setFormValid(false);
                  console.log('Item creado exitosamente');
                } else {
                  console.error('Error en la respuesta de la API:', response.statusText);
                }
              } catch (error) {
                console.error('Error creating item:', error);
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  name="name"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  name="description"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={2}
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateCreateForm(formData);
                  }}
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                  <input
                    name="category"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                  <input
                    name="sku"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio</label>
                  <input
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    required
                    defaultValue={0}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Mínimo</label>
                  <input
                    name="minStock"
                    type="number"
                    min="0"
                    required
                    defaultValue={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
                  <input
                    name="location"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateCreateForm(formData);
                    }}
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  name="status"
                  defaultValue="active"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateCreateForm(formData);
                  }}
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                  <option value="discontinued">Descontinuado</option>
                </select>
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

      {/* Modal Editar Item */}
      {showEditModal && selectedItem && (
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
            <h2 className="text-xl font-bold mb-4">Editar Item</h2>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);

              if (!validateEditForm(formData)) {
                console.error('Formulario inválido');
                return;
              }

              try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/inventory-items/${selectedItem.id}`, {
                  method: 'PATCH',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    name: formData.get('name'),
                    description: formData.get('description'),
                    category: formData.get('category'),
                    sku: formData.get('sku'),
                    price: parseFloat(formData.get('price') as string),
                    stock: parseInt(formData.get('stock') as string),
                    minStock: parseInt(formData.get('minStock') as string),
                    location: formData.get('location'),
                    status: formData.get('status'),
                  }),
                  credentials: 'omit',
                });
                if (response.ok) {
                  await fetchItems(currentPage);
                  setShowEditModal(false);
                  setSelectedItem(null);
                  setEditFormValid(false);
                }
              } catch (error) {
                console.error('Error updating item:', error);
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  name="name"
                  type="text"
                  required
                  defaultValue={selectedItem.name}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateEditForm(formData);
                  }}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  name="description"
                  defaultValue={selectedItem.description || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={2}
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateEditForm(formData);
                  }}
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                  <input
                    name="category"
                    type="text"
                    defaultValue={selectedItem.category || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateEditForm(formData);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                  <input
                    name="sku"
                    type="text"
                    defaultValue={selectedItem.sku || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateEditForm(formData);
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio</label>
                  <input
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    defaultValue={selectedItem.price}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateEditForm(formData);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    required
                    defaultValue={selectedItem.stock}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateEditForm(formData);
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Mínimo</label>
                  <input
                    name="minStock"
                    type="number"
                    min="0"
                    required
                    defaultValue={selectedItem.minStock || 5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateEditForm(formData);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
                  <input
                    name="location"
                    type="text"
                    defaultValue={selectedItem.location || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => {
                      const formData = new FormData(e.currentTarget.form!);
                      validateEditForm(formData);
                    }}
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  name="status"
                  defaultValue={selectedItem.status || 'active'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const formData = new FormData(e.currentTarget.form!);
                    validateEditForm(formData);
                  }}
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                  <option value="discontinued">Descontinuado</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedItem(null);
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