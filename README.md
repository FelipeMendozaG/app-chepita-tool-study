# app-study-chepita

Aplicación web **100% frontend** (sin backend) construida con **Next.js (App Router)**, **TypeScript estricto** y **Tailwind CSS**, orientada a la creación y gestión local de diagramas y recursos de estudio directamente en el navegador.

## Stack y Arquitectura

- **Framework**: Next.js `16.4.6` (App Router, directorio `src/`, alias `@/*`)
- **UI & React**: React `19.3.0` + Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Lenguaje**: TypeScript `^5` (`strict: true`)
- **Calidad de código**: ESLint `^9` (`eslint-config-next`)
- **Flujo Spec-Driven**: [GitHub Spec Kit (Specify)](.specify/memory/constitution.md) + skills integrados en [`.agents/skills/`](.agents/skills)
- **Índice de código**: [codebase-memory](.codebase-memory/graph.db.zst)

## Principios del Proyecto

Según la [Constitución del Proyecto (v2.0.0)](.specify/memory/constitution.md):

1. **100% Frontend (Sin Backend)**: Sin rutas API ni servidores externos; toda la lógica se ejecuta en el cliente.
2. **Persistencia Local en el Navegador**: Almacenamiento exclusivo mediante IndexedDB (Dexie.js) para proyectos, prompts e imágenes (`Blob`).
3. **Diseño Responsivo (Mobile-First)**:
   - **Escritorio**: Layout de 3 paneles (elementos, lienzo, inspector).
   - **Móvil y tablet**: Lienzo a pantalla completa con drawers desplegables.
4. **Fronteras Client-Only**: Todo componente que dependa de APIs del navegador (Canvas, React Flow, Konva, IndexedDB, exportación) utiliza `'use client'` y se carga dinámicamente con `next/dynamic(..., { ssr: false })`.
5. **UI Consistente en Español**: Interfaz en español basada en `shadcn/ui` y `lucide-react`.
6. **Autoguardado y Exportación Local**: Guardado automático con *debounce* y exportación local a **PDF**, **PNG**, **JPG**, **JPEG** y **HTML autocontenido**.

## Requisitos Previos

- **Node.js** `24.x` (probado con `v24.21.0`)
- **npm** `11.x` (probado con `11.19.0`)

## Instalación y Desarrollo

1. Instalar dependencias:

```bash
npm install
```

2. Iniciar el servidor de desarrollo:

```bash
npm run dev
```

3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo de Next.js |
| `npm run build` | Genera el build de producción |
| `npm run start` | Inicia la aplicación en modo producción |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |

## Estructura del Proyecto

```text
app-study-chepita/
├── .agents/               # Skills de Spec Kit para Antigravity
├── .codebase-memory/      # Grafo indexado del código fuente
├── .specify/              # Constitución, plantillas y scripts de Spec Kit
├── public/                # Recursos estáticos públicos
├── src/
│   └── app/               # Rutas, layout y estilos globales (App Router)
├── eslint.config.mjs      # Configuración de ESLint
├── next.config.ts         # Configuración de Next.js
├── package.json           # Dependencias y scripts
└── tsconfig.json          # Configuración de TypeScript
```

## Flujo de Trabajo con Spec Kit

Este proyecto utiliza **Specify** para el desarrollo guiado por especificaciones:

1. `/speckit-constitution` — Definir o actualizar los principios del proyecto.
2. `/speckit-specify` — Redactar la especificación funcional.
3. `/speckit-plan` — Diseñar el plan técnico.
4. `/speckit-tasks` — Desglosar en tareas ordenadas.
5. `/speckit-implement` — Ejecutar la implementación.
