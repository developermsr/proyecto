'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthUser } from '@/lib/auth';
import { logout } from '@/lib/auth';

interface SidebarProps {
  user: AuthUser;
  onLogout: () => void;
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const pathname = usePathname();

  const canAccessModule = (module: 'cobranzas' | 'ventas' | 'inventario') => {
    if (user.role === 'admin') return true;
    if (user.role === 'user' && user.permissions) {
      return user.permissions[module].canRead;
    }
    return false;
  };

  const menuItems = [
    { href: '/', label: 'Dashboard', alwaysVisible: true },
    {
      href: '/ventas',
      label: 'Ventas',
      module: 'ventas' as const,
    },
    {
      href: '/cobranzas',
      label: 'Cobranzas',
      module: 'cobranzas' as const,
    },
    {
      href: '/inventario',
      label: 'Inventario',
      module: 'inventario' as const,
    },
  ];

  const visibleMenuItems = menuItems.filter(
    (item) => item.alwaysVisible || (item.module && canAccessModule(item.module))
  );

  return (
    <div style={{
      position: 'fixed',
      left: '0',
      top: '0',
      width: '320px',
      height: '100vh',
      backgroundColor: '#FF6400',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Logo Section */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        flexShrink: 0
      }}>
        <div>
          <h1 style={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: 'white',
            margin: 0
          }}>Gestión Pro</h1>
          <p style={{
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.7)',
            margin: 0,
            marginTop: '0.25rem'
          }}>Sistema de Inventarios</p>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{
        flex: '1',
        padding: '1rem',
        overflowY: 'auto',
        minHeight: 0
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {visibleMenuItems.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0.625rem 0.75rem',
                borderRadius: '0.5rem',
                color: 'white',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                backgroundColor: pathname === item.href ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                animationDelay: `${index * 50}ms`
              }}
              onMouseEnter={(e) => {
                if (pathname !== item.href) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (pathname !== item.href) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <i className={`fas text-sm inline-block w-4 text-center flex-shrink-0 ${
                item.href === '/' ? 'fa-home' :
                item.href === '/ventas' ? 'fa-dollar-sign' :
                item.href === '/cobranzas' ? 'fa-credit-card' :
                'fa-warehouse'
              }`} style={{ marginRight: '0.75rem' }}></i>
              <span style={{
                fontSize: '0.875rem',
                fontWeight: '500',
                display: 'inline-block'
              }}>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* User Profile Section */}
      <div style={{
        padding: '1rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        flexShrink: 0
      }}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '0.75rem',
              flexShrink: 0
            }}>
              <span style={{
                color: 'white',
                fontWeight: '600',
                fontSize: '0.875rem'
              }}>
                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
              </span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                color: 'white',
                fontWeight: '600',
                fontSize: '0.875rem',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>{user.name || 'Usuario'}</p>
              <p style={{
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '0.75rem',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>{user.email}</p>
              <div style={{ marginTop: '0.25rem' }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white'
                }}>
                  {user.role === 'admin' ? '👑 Administrador' : '👤 Usuario'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            padding: '0.625rem 0.75rem',
            backgroundColor: '#1f2937',
            color: 'white',
            borderRadius: '0.5rem',
            border: 'none',
            cursor: 'pointer',
            textDecoration: 'none',
            transition: 'background-color 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#111827';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#1f2937';
          }}
        >
          <i className="fas fa-sign-out-alt text-sm w-4 text-center inline-block flex-shrink-0" style={{ marginRight: '0.75rem' }}></i>
          <span style={{
            fontSize: '0.875rem',
            fontWeight: '500',
            display: 'inline-block'
          }}>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
}