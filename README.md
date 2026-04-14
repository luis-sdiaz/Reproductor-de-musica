# Reproductor de Música en TypeScript

Aplicación web desarrollada en **TypeScript** con **React + Vite** que permite gestionar y reproducir canciones mediante una interfaz moderna, visual e interactiva.

Este proyecto fue construido como solución académica para un taller enfocado en estructuras de datos, especialmente en la manipulación de una lista de reproducción con operaciones como inserción al inicio, al final, en una posición específica, eliminación y navegación entre canciones.

---

## Descripción general

El sistema funciona completamente en **frontend**, sin dependencia de backend, y utiliza un catálogo local de canciones para ofrecer una experiencia estable, rápida y alineada con los requerimientos del taller.

La aplicación incluye reproducción de audio, gestión visual de playlist, búsqueda, modo inmersivo, vista de álbum y cambio entre tema claro y oscuro.

---

## Objetivo del proyecto

Desarrollar un reproductor de música interactivo en TypeScript que permita demostrar de forma práctica operaciones propias de una lista de reproducción, integrando una interfaz moderna y funcionalidades complementarias que mejoren la experiencia del usuario.

---

## Características principales

- Reproducción de canciones locales en formato MP3
- Portadas visuales para cada canción
- Inserción de canciones:
  - al inicio
  - al final
  - en una posición específica
- Eliminación de canciones
- Navegación entre canciones:
  - anterior
  - siguiente
- Modo inmersivo de reproducción
- Vista de lista de reproducción
- Vista de álbum
- Barra de búsqueda por título o artista
- Cambio entre modo claro y modo oscuro
- Persistencia del tema visual usando `localStorage`
- Funcionamiento completo en frontend sin dependencia de backend

---

## Tecnologías utilizadas

- **TypeScript**
- **React**
- **Vite**
- **CSS Modules**
- **HTML5 Audio API**

---

## Estructura del proyecto

```text
music-player/
├─ public/
│  ├─ audio/
│  │  ├─ song-1.mp3
│  │  ├─ song-2.mp3
│  │  └─ song-3.mp3
│  ├─ covers/
│  │  ├─ energia.png
│  │  ├─ baila.png
│  │  └─ hiphop101.png
│  ├─ favicon.svg
│  ├─ icons.svg
│  └─ marshmello-2d.png
│
├─ src/
│  ├─ data/
│  │  └─ demoTracks.ts
│  ├─ styles/
│  │  ├─ globals.css
│  │  └─ App.module.css
│  ├─ App.tsx
│  └─ main.tsx
│
├─ .gitignore
├─ LICENSE_ASSETS.txt
├─ README.md
├─ eslint.config.js
├─ index.html
├─ package-lock.json
├─ package.json
├─ tsconfig.app.json
├─ tsconfig.json
├─ tsconfig.node.json
└─ vite.config.ts
