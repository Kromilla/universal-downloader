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
