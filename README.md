# CRUD Usuarios API

Aplicación web de una sola página que implementa un **CRUD completo de usuarios** (Crear, Leer, Actualizar y Eliminar) consumiendo la API REST pública [JSONPlaceholder](https://jsonplaceholder.typicode.com/users). Está hecha con HTML, CSS y JavaScript puro (sin frameworks) y se despliega en un contenedor Docker con **Nginx**.

## Enlaces

| Recurso | URL |
|---|---|
| Repositorio en GitHub | https://github.com/victornunez-13/crud-usuarios-api |
| Imagen en Docker Hub | https://hub.docker.com/r/victor124312/crud-usuarios-api |

## ¿Qué hace el proyecto?

La aplicación muestra tarjetas de usuarios y permite gestionarlos mediante peticiones `fetch` a la API:

| Operación | Método HTTP | Descripción |
|---|---|---|
| **Read (todos)** | `GET /users` | Botón **Cargar usuarios**: muestra todos los usuarios y el total. |
| **Read (uno)** | `GET /users/:id` | Campo **ID** + botón **Buscar**: consulta un usuario por su ID. |
| **Create** | `POST /users` | Formulario **Nuevo Usuario**: crea un usuario (nombre, email, teléfono, ciudad y sitio web). |
| **Update** | `PUT /users/:id` | Botón **Editar** en cada tarjeta: carga los datos en el formulario y los actualiza. |
| **Delete** | `DELETE /users/:id` | Botón **Eliminar** en cada tarjeta, con confirmación previa. |

Además incluye un botón **Limpiar** para reiniciar la vista y mensajes de estado (cargando, éxito o error).

> **Nota:** JSONPlaceholder es una API de prueba: simula las operaciones de escritura pero **no guarda los cambios de forma permanente**. Por eso, los usuarios creados localmente (ID > 10) se mantienen y editan en memoria mientras la página esté abierta.

## Estructura del proyecto

```
crud-usuarios-api/
├── css/
│   └── estilos.css      # Estilos de la interfaz
├── js/
│   └── app.js           # Lógica del CRUD y consumo de la API (fetch)
├── Dockerfile           # Imagen basada en nginx:alpine
├── index.html           # Página principal (formulario, controles y listado)
└── README.md            # Este archivo
```

## Tecnologías

- HTML5
- CSS3
- JavaScript (ES6, Fetch API, manipulación del DOM)
- Nginx (`nginx:alpine`)
- Docker


## Ejecutar el contenedor

### Opción 1: usar la imagen desde Docker Hub (recomendada)

```bash
docker pull victor124312/crud-usuarios-api
docker run -d --name crud-usuarios -p 8080:80 victor124312/crud-usuarios-api
```

Abre el navegador en: **http://localhost:8080**


## Autor

**Víctor Núñez** — [@victornunez-13](https://github.com/victornunez-13)
