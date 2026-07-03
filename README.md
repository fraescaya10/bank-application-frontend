# Bank Application Frontend

Frontend de una aplicación bancaria simple, desarrollado en Angular. Permite administrar clientes, sus cuentas y movimientos, y generar reportes de estado de cuenta, consumiendo la API REST del backend del proyecto.

## Funcionalidades principales

- **Clientes**: alta, edición, baja y búsqueda.
- **Cuentas**: alta, edición del límite diario de retiro, baja y búsqueda, asociadas a un cliente.
- **Movimientos**: registro de depósitos/retiros, reversión de movimientos y búsqueda por cuenta, cliente o tipo.
- **Reportes**: estado de cuenta por cliente y rango de fechas, con vista previa/descarga en PDF.

## Stack técnico

- Angular 22 con componentes standalone, signals y `ChangeDetectionStrategy.OnPush`.
- Reactive Forms para la validación de formularios.
- RxJS para búsquedas con debounce y manejo de flujos asíncronos.
- Interceptor HTTP centralizado para errores de red/servidor, con un `ToastService` para notificaciones.
- Vitest como test runner de pruebas unitarias.
- Nginx sirviendo la build de producción detrás de un `Dockerfile` multi-stage.

## Requisitos previos

La aplicación necesita el backend corriendo para poder operar (no funciona de forma aislada). Ver el README del backend para levantarlo.

## Servidor de desarrollo

Para levantar un servidor de desarrollo local, ejecuta:

```bash
ng serve
```

Una vez corriendo, abre el navegador en `http://localhost:4200/`. La aplicación se recarga automáticamente cada vez que modificas algún archivo fuente.

## Build

Para compilar el proyecto, ejecuta:

```bash
ng build
```

Esto compila el proyecto y guarda los artefactos en el directorio `dist/`. Por defecto, el build de producción optimiza la aplicación para rendimiento y velocidad.

## Pruebas unitarias

Para ejecutar las pruebas unitarias con [Vitest](https://vitest.dev/), usa:

```bash
ng test
```

## Docker

La app se puede levantar con Docker mediante un build multi-stage (Node para compilar, Nginx para servir). La configuración se ajusta por variables de entorno (ver `.env.example`), sin necesidad de reconstruir la imagen:

- `BACKEND_URL`: URL del backend usada por el proxy `/api` de nginx. Se resuelve en tiempo de arranque del contenedor.
- `HOST_PORT`: puerto del host que se publica hacia el contenedor (nginx siempre escucha en el 80 adentro). Default `4200` para desarrollo local; en producción normalmente `80`.

```bash
docker compose up -d --build
```

- Si el backend corre en el mismo host (vía su propio `docker-compose`), `docker-compose.override.yml` conecta automáticamente este servicio a esa red — no requiere configuración adicional.
- Si el backend está en otro servidor, excluye el override (`docker compose -f docker-compose.yml up -d --build`) y define `BACKEND_URL` (y opcionalmente `HOST_PORT`) en un `.env` propio apuntando a la dirección real del backend.
