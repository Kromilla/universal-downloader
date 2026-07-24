# Universal Media Downloader

Una aplicación web moderna para descargar videos y audios de YouTube, TikTok, Instagram, Twitter, Facebook y más.

## Arquitectura
El proyecto consta de dos servicios:
1. **Frontend (Next.js):** Una interfaz de usuario hermosa e interactiva.
2. **Backend (Node.js + Express):** Una API ligera que envuelve `yt-dlp` para gestionar las descargas y metadatos.

## Requisitos Previos
- [Docker](https://www.docker.com/) y [Docker Compose](https://docs.docker.com/compose/)

## Despliegue Fácil con Docker (Recomendado)

Si quieres ejecutar el proyecto localmente o en un servidor (VPS), la forma más sencilla es usar Docker.

```bash
docker-compose up --build -d
```

Una vez que termine, abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Despliegue en un servidor real (dominio propio)

Next.js incrusta las variables `NEXT_PUBLIC_*` dentro del bundle en el momento del build, así que
**no basta con cambiarlas en runtime**. Antes de desplegar en un VPS o dominio, crea un archivo
`.env` en la raíz del proyecto (junto a `docker-compose.yml`):

```bash
NEXT_PUBLIC_API_URL=https://api.tudominio.com
FRONTEND_URL=https://tudominio.com
MAX_CONCURRENT_DOWNLOADS=5
```

- `NEXT_PUBLIC_API_URL`: URL pública donde el backend será accesible por el navegador del usuario.
- `FRONTEND_URL`: origen permitido por CORS en el backend (usa `*` solo para pruebas).
- `MAX_CONCURRENT_DOWNLOADS`: cuántas descargas simultáneas acepta el servidor antes de responder 503.

Luego corre `docker-compose up --build -d` normalmente; el build tomará esas variables.

## Desarrollo Local

Si deseas modificar el código:

### 1. Iniciar el Backend
```bash
cd backend
npm install
npm start
```
El backend correrá en `http://localhost:3001`.
*(Nota: Para desarrollo local del backend, necesitas tener instalado Python y ffmpeg en tu sistema operativo).*

### 2. Iniciar el Frontend
```bash
cd frontend
npm install
npm run dev
```
El frontend correrá en `http://localhost:3000`.

## Características Soportadas
- Descarga de Video y Audio.
- TikToks sin marca de agua (nativo).
- Interfaz fluida y responsiva.
- Rate limiting y límite de descargas concurrentes para proteger el servidor.
- Endpoint `/api/health` para monitoreo/orquestación.

## Aviso Legal
Esta herramienta descarga contenido directamente de plataformas de terceros (YouTube, TikTok,
Instagram, etc.), lo cual puede estar en conflicto con sus Términos de Servicio. Es
responsabilidad de quien despliegue y use esta aplicación cumplir con la legislación y los
términos aplicables en su jurisdicción y respetar los derechos de autor del contenido descargado.
