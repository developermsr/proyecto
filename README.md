# Prueba Técnica Fullstack - App con Payload CMS y Next.js

Aplicación web completa con sistema de gestión de inventario, roles y permisos configurables.

## Stack Tecnológico

### Backend
- **Payload CMS** v2.32.3
- **TypeScript**
- **MongoDB** (local o Atlas)
- **Autenticación nativa de Payload** (cookies, sesiones)

### Frontend
- **Next.js** 14 con App Router
- **React** 19
- **TypeScript**
- **Tailwind CSS**

## Estructura del Proyecto

```
payload/
├── backend/                 # Backend con Payload CMS
│   ├── src/
│   │   ├── collections/     # Definiciones de colecciones
│   │   │   ├── Users.ts
│   │   │   ├── Permissions.ts
│   │   │   ├── InventoryItems.ts
│   │   │   └── Media.ts
│   │   ├── payload.config.ts
│   │   └── server.ts
│   ├── package.json
│   └── .env
├── frontend/                # Frontend con Next.js
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx         # Dashboard
│   │   ├── login/
│   │   ├── inventario/
│   │   ├── ventas/
│   │   └── cobranzas/
│   ├── components/
│   │   ├── ProtectedRoute.tsx
│   │   ├── Sidebar.tsx
│   │   └── InventoryList.tsx
│   ├── lib/
│   │   └── auth.ts
│   └── package.json
└── README.md
```

## Características Implementadas

### ✅ Sistema de Roles y Permisos
- **Admin**: Acceso total a todos los módulos y al panel de administración de Payload
- **User**: Acceso condicionado según permisos asignados

### ✅ Colecciones en Payload
- **Users**: nombre, email, password, role (admin|user)
- **Permissions**: Configuración por módulo (cobranzas, ventas, inventario) con flags CRUD
- **InventoryItems**: nombre, sku, precio, stock, descripción, imágenes
- **Media**: Gestión de archivos multimedia

### ✅ Control de Acceso
- Validación de permisos en cada colección de Payload
- Componente `ProtectedRoute` en frontend para proteger rutas
- Navegación condicional basada en permisos del usuario

### ✅ Frontend con Next.js
- **Rutas públicas**: /login
- **Rutas protegidas**: / (dashboard), /ventas, /cobranzas, /inventario
- Sistema de autenticación con cookies
- Componente de navegación (Sidebar) que muestra/oculta opciones según permisos
- Dashboard que muestra información del usuario y sus permisos

### ✅ Módulo de Inventario
- Listado de items con paginación
- Estados de stock (Disponible, Stock Bajo, Sin Stock)
- Botones de Editar/Eliminar según permisos
- Manejo de loading, error y estados de unauthorized

### ✅ Estados y Manejo de Errores
- Loading states en todas las operaciones asíncronas
- Manejo de errores de conexión y permisos
- Redirección automática a /login si no hay sesión
- Página de acceso no autorizado

## Configuración y Ejecución

### 1. Variables de Entorno

#### Backend (.env)
```env
PAYLOAD_SECRET=your-secret-key-change-this-in-production
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/payload-app
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_PAYLOAD_URL=http://localhost:3000
```

### 2. Instalación y Ejecución

#### Backend
```bash
cd backend
npm install
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```
El frontend se ejecuta en: `http://localhost:3001`

### 3. Configuración Inicial

1. Accede al panel de admin de Payload: `http://localhost:3000/admin`
2. Crea un usuario con rol `admin`
3. Crea usuarios con rol `user`
4. Configura los permisos para cada usuario desde la colección `Permissions`
5. Inicia sesión en el frontend: `http://localhost:3001` para probar la funcionalidad

## Flujo de Trabajo

1. **Login**: Los usuarios inician sesión con email y contraseña
2. **Dashboard**: Vista principal con información del usuario y permisos
3. **Navegación**: El sidebar muestra solo los módulos a los que tiene acceso
4. **Permisos**: Cada módulo valida los permisos específicos (leer, crear, actualizar, eliminar)
5. **Admin Access**: Los usuarios admin pueden acceder al panel de Payload para gestionar todo

## Características Técnicas Destacadas

- **TypeScript**: Tipado estricto en todo el proyecto
- **Componentes Reutilizables**: Arquitectura modular
- **Seguridad**: Validación de permisos en backend y frontend
- **UX**: Estados de carga, retroalimentación visual, manejo de errores
- **Responsive**: Diseño adaptable con Tailwind CSS
- **Autenticación**: Sistema basado en cookies y sesiones de Payload

## Próximos Pasos (Opcional)

- Implementar Cloudinary para manejo de imágenes
- Completar módulos de Ventas y Cobranzas
- Agregar más funcionalidades de CRUD en inventario
- Implementar filtros y búsqueda avanzada
- Agregar reportes y estadísticas