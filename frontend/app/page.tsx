'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthUser, getCurrentUser, logout } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';

export default function DashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          router.push('/login');
          return;
        }
        setUser(currentUser);
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    router.push('/login');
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

  return (
    <div className="flex h-screen">
      <Sidebar user={user} onLogout={handleLogout} />

      <main className="flex-1 bg-gradient-to-br from-orange-50 via-white to-gray-50 overflow-hidden" style={{ marginLeft: '320px' }}>
        <div className="h-full overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8 animate-fade-in">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Bienvenido, {user.name?.split(' ')[0] || 'Usuario'}! 👋
              </h1>
              <p className="text-base text-gray-700">
                {user.role === 'admin'
                  ? 'Tienes acceso completo a todas las funcionalidades del sistema'
                  : 'Aquí está un resumen de tus módulos disponibles'
                }
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '100ms' }}>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-shopping-cart text-orange-600 text-lg inline-block"></i>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">--</span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Ventas del Mes</h3>
                </div>
              </div>

              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '150ms' }}>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-money-bill-wave text-orange-600 text-lg inline-block"></i>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">--</span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Cobranzas</h3>
                </div>
              </div>

              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '200ms' }}>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-warehouse text-gray-600 text-lg inline-block"></i>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">--</span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Items en Inventario</h3>
                </div>
              </div>

              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '250ms' }}>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                      <i className="fas fa-clock text-white text-lg inline-block"></i>
                    </div>
                    <span className="text-2xl font-bold text-white">24/7</span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">Sistema Activo</h3>
                </div>
              </div>
            </div>

            {/* Main Content Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* User Info Card */}
              <div className="card hover-lift animate-fade-in" style={{ animationDelay: '300ms' }}>
                <div className="card-header">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center text-white font-bold mr-3 flex-shrink-0">
                      {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="text-base font-bold text-gray-900 truncate">{user.name || 'Usuario'}</h2>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      <div className="mt-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          user.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {user.role === 'admin' ? '👑 Administrador' : '👤 Usuario'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="card-body">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Estado</span>
                    <span className="flex items-center text-green-600">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span>
                      Activo
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-2">
                    <span className="text-gray-500">Último acceso</span>
                    <span className="text-gray-900">Ahora</span>
                  </div>
                </div>
              </div>

              {/* Admin Actions or User Permissions */}
              {user.role === 'admin' ? (
                <div className="lg:col-span-2 card hover-lift animate-fade-in" style={{ animationDelay: '350ms' }}>
                  <div className="card-header">
                    <h2 className="text-lg font-bold text-gray-900">Panel de Administración</h2>
                    <p className="text-xs text-gray-500">Gestión completa del sistema</p>
                  </div>
                  <div className="card-body">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <a
                        href={`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/admin`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group"
                      >
                        <div className="p-3 border border-dashed border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200">
                          <div className="flex items-center justify-between mb-2">
                            <div className="w-4 h-4 bg-gradient-to-br from-orange-400 to-orange-600 rounded flex items-center justify-center">
                              <i className="fas fa-cog text-white" style={{ fontSize: '8px' }}></i>
                            </div>
                            <i className="fas fa-chevron-right text-gray-400 group-hover:text-blue-600 transition-colors" style={{ fontSize: '10px' }}></i>
                          </div>
                          <h3 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                            Payload CMS Admin
                          </h3>
                          <p className="text-xs text-gray-500 mt-1">
                            Gestiona usuarios, permisos y contenido
                          </p>
                        </div>
                      </a>

                      <div className="p-3 border border-dashed border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="w-4 h-4 bg-gradient-to-br from-green-400 to-green-600 rounded flex items-center justify-center">
                            <i className="fas fa-file-alt text-white" style={{ fontSize: '8px' }}></i>
                          </div>
                          <i className="fas fa-info-circle text-gray-400" style={{ fontSize: '10px' }}></i>
                        </div>
                        <h3 className="text-sm font-medium text-gray-900">
                          Reportes
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          Próximamente disponibles
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="lg:col-span-2 card hover-lift animate-fade-in" style={{ animationDelay: '350ms' }}>
                  <div className="card-header">
                    <h2 className="text-xl font-bold text-gray-900">Tus Permisos</h2>
                    <p className="text-sm text-gray-500">Módulos y acciones disponibles</p>
                  </div>
                  <div className="card-body">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Ventas */}
                      <div className="text-center">
                        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-dollar-sign text-blue-600 text-2xl inline-block"></i>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-3">Ventas</h3>
                        <div className="space-y-2">
                          <PermissionBadge granted={user.permissions?.ventas?.canRead} label="Leer" />
                          <PermissionBadge granted={user.permissions?.ventas?.canCreate} label="Crear" />
                          <PermissionBadge granted={user.permissions?.ventas?.canUpdate} label="Actualizar" />
                          <PermissionBadge granted={user.permissions?.ventas?.canDelete} label="Eliminar" />
                        </div>
                      </div>

                      {/* Cobranzas */}
                      <div className="text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-credit-card text-green-600 text-2xl inline-block"></i>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-3">Cobranzas</h3>
                        <div className="space-y-2">
                          <PermissionBadge granted={user.permissions?.cobranzas?.canRead} label="Leer" />
                          <PermissionBadge granted={user.permissions?.cobranzas?.canCreate} label="Crear" />
                          <PermissionBadge granted={user.permissions?.cobranzas?.canUpdate} label="Actualizar" />
                          <PermissionBadge granted={user.permissions?.cobranzas?.canDelete} label="Eliminar" />
                        </div>
                      </div>

                      {/* Inventario */}
                      <div className="text-center">
                        <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-warehouse text-purple-600 text-2xl inline-block"></i>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-3">Inventario</h3>
                        <div className="space-y-2">
                          <PermissionBadge granted={user.permissions?.inventario?.canRead} label="Leer" />
                          <PermissionBadge granted={user.permissions?.inventario?.canCreate} label="Crear" />
                          <PermissionBadge granted={user.permissions?.inventario?.canUpdate} label="Actualizar" />
                          <PermissionBadge granted={user.permissions?.inventario?.canDelete} label="Eliminar" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );

// Helper component for permission badges
function PermissionBadge({ granted, label }: { granted: boolean; label: string }) {
  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
      granted
        ? 'bg-green-100 text-green-800'
        : 'bg-gray-100 text-gray-400'
    }`}>
      {granted ? '✓' : '✗'} {label}
    </div>
  );
}
}