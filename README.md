# 🧱 Template NestJS

La base que uso para empezar una API: login, base de datos con migraciones, validación, errores uniformes, documentación y tests ya configurados.

Funciona directo con [template-react](https://github.com/ZoeBarrios/template-react), [template-angular](https://github.com/ZoeBarrios/template-angular) y [template-rn](https://github.com/ZoeBarrios/template-rn).

## Stack

NestJS 12 · TypeScript · TypeORM · MySQL 8 · JWT · Swagger · Vitest · Docker

## Cómo usarlo

Necesitás Node.js 24 y Docker, o un MySQL propio. Tocá **Use this template** en GitHub o clonalo:

```bash
git clone https://github.com/ZoeBarrios/template-nest.git mi-api
cd mi-api
npm install
```

1. Copiá `.env.example` como `.env` y completá `DB_PASSWORD` y `JWT_SECRET`.
2. Levantá la base y la API:

```bash
docker compose up -d
npm run start:dev
```

Las tablas se crean solas al arrancar. La API queda en `http://localhost:3000` y la documentación en `http://localhost:3000/docs`.

## Rutas

| Método | Ruta | Qué hace |
| --- | --- | --- |
| `POST` | `/auth/register` | Crea la cuenta e inicia sesión |
| `POST` | `/auth/login` | Inicia sesión |
| `GET` | `/auth/check-status` | Devuelve la cuenta y renueva la sesión |
| `POST` | `/auth/logout` | Cierra la sesión |
| `GET` `POST` | `/tasks` | Lista y crea tareas |
| `PATCH` `DELETE` | `/tasks/:id` | Modifica y borra una tarea |

`tasks` es un módulo de ejemplo: muestra cómo guardar datos de cada cuenta sin que otra pueda verlos.

## Cómo funciona la sesión

- **Web:** la API guarda el JWT en una cookie `httpOnly` y el navegador la manda sola.
- **Mobile:** el login también devuelve un `token`, que se manda como `Authorization: Bearer`.
- **Rutas privadas por defecto:** las que no necesitan sesión se marcan con `@Public()`.

## Estructura

```
src/
  auth/         login, sesión y protección de rutas
  users/        cuentas
  tasks/        módulo de ejemplo
  common/       errores y validación
  config/       variables de entorno y base de datos
  migrations/   cambios del esquema
test/           tests e2e
```

## Agregar una tabla

1. Creá la entidad y agregala en `src/config/typeorm.config.ts`.
2. Generá la migración: `npm run migration:generate -- src/migrations/NombreDelCambio`
3. Agregala al final de `src/migrations/index.ts`.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run start:dev` | Desarrollo, con recarga automática |
| `npm run build` | Compila en `dist/` |
| `npm run lint` | Revisa el código |
| `npm test` | Tests unitarios |
| `npm run test:e2e` | Tests contra la base del `.env`. Crean cuentas de prueba: no lo uses con datos reales |

## Antes de publicar un proyecto

- Usá `NODE_ENV=production`: la cookie viaja solo por HTTPS y se oculta la documentación.
- Usá `DB_SSL=true` y `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=false` si la base está en otro servidor.
- Poné un límite de intentos en `/auth/login`, por ejemplo con `@nestjs/throttler`.
- Si el frontend está en otro origen, agregalo en `CORS_ORIGIN`.

## Licencia

[MIT](LICENSE)

---

Hecho por [Zoe Barrios](https://zoemb.site)
