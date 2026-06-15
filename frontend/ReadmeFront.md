# Cafecito POS MVP - Frontend

Frontend React para el proyecto Cafecito Punto de Venta MVP. Es una SPA que consume el backend local y permite operar los flujos principales del punto de venta.

## Tecnologia

- React
- Vite
- JavaScript
- CSS propio

## Proposito dentro del MVP

El frontend permite usar el punto de venta desde navegador:

- Iniciar sesion.
- Ver sesion activa y cerrar sesion.
- Registrar ventas.
- Consultar productos.
- Administrar productos con usuario `admin`.
- Consultar y crear clientes con usuario `admin` o `seller`, segun permisos del backend.
- Mostrar ticket de venta.

## Flujos principales

### Sesion

- Login contra `POST /auth/login`.
- Guarda token y usuario en `localStorage`.
- Envia `Authorization: Bearer <token>` en rutas protegidas.
- Muestra boton `Login` si no hay sesion.
- Muestra `Cerrar sesion` si hay sesion.

### Venta

- Carga productos reales desde backend.
- Permite buscar productos por nombre.
- Permite agregar productos al carrito.
- Permite aumentar, disminuir y quitar cantidades.
- Permite seleccionar cliente o vender sin cliente.
- Muestra subtotal, descuento esperado y total.
- Registra venta con `POST /sales`.
- Muestra ticket final.

### Productos

- Lista productos con busqueda y paginacion `limit=10`.
- Sin sesion o con rol `seller`: solo lectura.
- Con rol `admin`: crear, editar y eliminar producto.

### Clientes

- Sin sesion: muestra bloqueo de acceso.
- Con rol `admin` o `seller`: lista clientes, busca clientes y permite crear cliente.
- No incluye editar/eliminar clientes porque el backend actual no expone esos endpoints.

## Instalacion

```bash
npm install
```

## Variables de entorno

El frontend usa esta variable opcional:

```text
VITE_API_URL=http://localhost:3001/api
```

Si no existe, el cliente API usa por defecto:

```text
http://localhost:3001/api
```

## Ejecutar frontend

Modo desarrollo:

```bash
npm run dev
```

URL local esperada:

```text
http://localhost:5173/
```

Build de produccion:

```bash
npm run build
```

Preview del build:

```bash
npm run preview
```

## Conexion con backend

El cliente API esta en `src/api/client.js`.

La base URL se toma de `VITE_API_URL` o de `http://localhost:3001/api`.

## Nota para GitHub

No subir archivos sensibles ni locales:

- `.env`
- `.env.local`
- `node_modules/`
- `dist/`
- logs

El frontend no necesita subir tokens ni datos de sesion local.
