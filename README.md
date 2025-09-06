# Productos API (NestJS + TypeORM + PostgreSQL)

API REST profesional para gestión de productos con arquitectura por capas, validaciones, reglas de negocio y búsqueda avanzada.

## Características clave
- Arquitectura por capas (Controlador, Servicio, Entidad/Repositorio).
- PostgreSQL con Docker (`docker-compose.yml`).
- DTOs + `class-validator` y `ValidationPipe` global.
- Reglas de negocio:
  - SKU único (índice + verificación de conflicto).
  - Stock no negativo en creación/actualización.
  - Prohibido eliminar si `stock > 0`.
- Endpoint `POST /productos/search` con paginación, orden y filtros (LIKE).

## Rutas
- `POST /productos`
- `GET /productos`
- `GET /productos/:id`
- `PATCH /productos/:id`
- `DELETE /productos/:id`
- `POST /productos/search`
