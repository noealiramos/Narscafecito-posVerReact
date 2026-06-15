# Cafecito POS MVP - Backend

Backend API REST para el proyecto Cafecito Punto de Venta MVP. Expone los endpoints que usa el frontend React para login, productos, clientes y ventas.

## Tecnologia

- Node.js
- Express
- MongoDB con Mongoose
- JWT para autenticacion
- bcryptjs para hash de password
- CORS y Helmet

## Proposito dentro del MVP

El backend centraliza las reglas de negocio del punto de venta:

- Listar productos disponibles.
- Crear, editar y eliminar productos solo con rol `admin`.
- Listar y crear clientes con rol `admin` o `seller`.
- Registrar ventas con rol `admin` o `seller`.
- Validar stock al momento de vender.
- Calcular descuentos de clientes recurrentes.
- Reducir stock despues de una venta exitosa.

## Modulos principales

- `auth`: login y validacion de sesion.
- `products`: catalogo de productos.
- `customers`: clientes y compras acumuladas.
- `sales`: registro y consulta de ventas.
- `users`: administracion de usuarios, protegida para `admin`.

## Endpoints principales

Base local esperada:

```text
http://localhost:3001/api
```

Rutas disponibles:

- `GET /health`
- `POST /auth/login`
- `GET /auth/me`
- `GET /products`
- `GET /products/:id`
- `POST /products`
- `PUT /products/:id`
- `DELETE /products/:id`
- `GET /customers`
- `POST /customers`
- `GET /customers/:id`
- `GET /sales`
- `POST /sales`
- `GET /sales/:id`
- `GET /users`
- `POST /users`
- `GET /users/:id`
- `PUT /users/:id`
- `DELETE /users/:id`

## Instalacion

```bash
npm install
```

## Variables de entorno

Crear un archivo `.env` local tomando como base `.env.example`.

Variables usadas:

```text
PORT=3001
MONGODB_URI=mongodb://localhost:27017/cafecito-pos-react
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
JWT_SECRET=change-me-for-local-development
JWT_EXPIRES_IN=8h
```

`JWT_SECRET` debe existir para que el backend arranque correctamente.

## Ejecutar backend

Modo desarrollo:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

Seed de productos/clientes base:

```bash
npm run seed
```

## Nota para GitHub

No subir archivos sensibles ni locales:

- `.env`
- `node_modules/`
- logs
- dumps o archivos locales de base de datos

El archivo `.env.example` si puede subirse porque solo documenta variables esperadas.
