# NestJS API Template

Template base para desarrollar **APIs con NestJS**, pensado para ser reutilizable, escalable y fácil de extender según las necesidades del proyecto.

Este repositorio representa la estructura inicial que utilizo como punto de partida para nuevas APIs backend.

El foco del template está puesto en:
- Arquitectura clara
- Separación de responsabilidades
- Configuración centralizada
- Base sólida para distintos tipos de persistencia

---

## 🧩 Stack
- NestJS
- Node.js
- MongoDB
- JWT (autenticación)
- JavaScript / TypeScript *(ajustar según corresponda)*

---

## ⚙️ Variables de entorno

El proyecto utiliza variables de entorno para su configuración básica.

Ejemplo de archivo `.env`:

```env
PORT=3000
NODE_ENV=dev
MONGODB=
JWT_SECRET= mysecret
```

## Descripción
- PORT: Puerto en el que corre la API
- NODE_ENV: Entorno de ejecución (dev, prod, etc.)
- MONGODB: String de conexión a MongoDB
- JWT_SECRET: Clave secreta para la generación y validación de tokens JWT
  
⚠️ Este repositorio es un template, por lo que los valores reales deben definirse según cada proyecto.

## Cómo usar este template
1. Clonar el repositorio:
   ```bash
   git clone https://github.com/tu-usuario/nestjs-api-template.git
2. Ingresar al directorio del proyecto:
     ```bash
   cd template-nest
3. Instalar dependencias:
    ```bash
     npm install
4. Crear el archivo .env basado en las variables requeridas.
5. Ejecutar la aplicación:
   ```bash
   npm run start:dev
