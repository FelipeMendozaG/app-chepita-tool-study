# Chepita Study (`app-study-chepita`)

Aplicación web **100% frontend** (sin backend ni cuentas de usuario) construida con **Next.js (App Router)**, **TypeScript estricto** y **Tailwind CSS**, diseñada para que estudiantes creen, organicen y exporten diagramas visuales, modelos de negocio, láminas tipo Canva y prompts académicos estructurados directamente en su navegador con persistencia local en **IndexedDB**.

---

## Capturas de la Aplicación

### Panel Principal (Dashboard)
![Dashboard de Chepita Study](docs/screenshots/dashboard.png)

### Editor Libre tipo Canva (Láminas e Infografías)
![Editor Libre tipo Canva](docs/screenshots/canva-editor.png)

### Business Model Canvas (BMC)
![Business Model Canvas](docs/screenshots/bmc-editor.png)

### Motor de Nodos (Mapas Conceptuales, Flujo, Ishikawa y Procesos)
![Editor de Mapa Conceptual](docs/screenshots/concept-map-editor.png)

### Constructor y Guía Interactiva de Prompts
![Constructor y Guía Interactiva de Prompts](docs/screenshots/prompt-builder.png)

---

## Funcionalidades Implementadas

### 1. Dashboard Local y Gestión de Proyectos
- **6 tipos de diagramas y espacios visuales**: Mapa Conceptual (`concept-map`), Diagrama de Flujo (`flowchart`), Diagrama de Ishikawa / Espina de Pescado (`ishikawa`), Diagrama de Procesos / Carriles (`process`), Business Model Canvas (`bmc`) y Lámina / Diseño Libre tipo Canva (`canva`).
- **Persistencia local en IndexedDB (Dexie.js)**: Creación, búsqueda, filtrado por tipo, duplicación, eliminación con confirmación y respaldo completo (`.json` exportable/importable incluyendo imágenes locales en base64).
- **EditorShell responsivo**: Vista de 3 columnas en escritorio (`lg+`) y lienzo a pantalla completa con cajones laterales (`Sheet`) en móvil/tablet (`< lg`), autoguardado con *debounce* (~500 ms) e historial Deshacer/Rehacer (`Ctrl+Z` / `Ctrl+Y`).

### 2. Motor Universal de Exportación
- Exportación local de alta nitidez desde cualquier editor en **5 formatos**:
  - **PNG** (con soporte de fondo transparente o color personalizado)
  - **JPG** y **JPEG** (compresión ajustable)
  - **PDF** (tamaños Ajuste automático, A4 o Carta; orientación automática, vertical u horizontal)
  - **HTML5 autocontenido** (archivo web portable con controles de zoom e impresión)
- Escala seleccionable (`1x`, `2x`, `3x`) y vista previa antes de descargar.

### 3. Motor de Nodos (`concept-map` y `flowchart`)
- Construido sobre `@xyflow/react` con nodos personalizables (rectángulo, redondeado, rombo, óvalo, píldora), edición inline de etiquetas, colores, bordes, grosor y estilos de arista (`bezier`, `smoothstep`, `straight`, flechas y etiquetas).
- Minimap, controles de zoom/encuadre, atajos de teclado (`Delete`, `Ctrl+D`, `Ctrl+Z`/`Ctrl+Y`) y plantillas iniciales rápidas.

### 4. Diagramas de Ishikawa y Procesos (`ishikawa` y `process`)
- **Ishikawa (Causa-Efecto)**: Espina central, cabeza de problema editable, categorías/espinas principales y subcausas conectadas con las 6M o estructura personalizada.
- **Procesos y Carriles (Swimlanes)**: Carriles horizontales/verticales (`SwimlaneNode`) redimensionables con pasos de proceso, decisiones y conectores de flujo.

### 5. Business Model Canvas (`bmc`)
- Grilla clásica de 9 bloques en 10 columnas (`lg:grid-cols-10`) en escritorio y acordeón colapsable en móvil.
- Arrastrar y soltar accesible (`@dnd-kit`) para mover o reordenar notas adhesivas, tarjetas con título e **imágenes locales** almacenadas como `Blob` en IndexedDB (`assetService`).
- Cabecera editable del proyecto, plantillas rápidas (incluyendo *"Ejemplo Guía (Startup Estudiantil)"*) y exportación limpia en grilla clásica fija (`1400 px`).

### 6. Editor Libre tipo Canva (`canva`)
- Construido con **Konva** (`konva` + `react-konva`) y mesa de trabajo (*artboard*) recortada WYSIWYG con preajustes estudiantiles:
  - Presentación / Diapositiva 16:9 (`1280 × 720 px`)
  - Infografía vertical (`800 × 1400 px`)
  - Hoja A4 Vertical (`794 × 1123 px`)
  - Cuadrado / Post (`1080 × 1080 px`)
  - Tamaño personalizado (`100` a `4000 px`) y fondo sólido o transparente (PNG).
- **Elementos**: Textos (Título, Subtítulo, Cuerpo con 5 familias tipográficas), 7 formas/trazos (Rectángulo, Redondeado, Círculo/Elipse, Triángulo, Estrella, Línea, Flecha), subida/galería de imágenes locales y 3 plantillas rápidas con confirmación.
- **Interacción directa**: `Transformer` (rotación, redimensionado, *wrapping* en bordes laterales y escala de fuente en esquinas para texto), edición inline con doble clic, selección múltiple (`Shift+clic` y recuadro), guías visuales centrales, pestaña de **Capas** (mostrar/ocultar, bloquear, reordenar), zoom/pan con modo `Mano` + `Espacio+arrastrar` + gestos táctiles de dos dedos, y exportación limpia fuera de pantalla (`1x`/`2x`/`3x`).

### 7. Constructor y Guía Interactiva de Prompts (`/prompts`)
- Marco educativo paso a paso de **7 bloques estándar** (`Rol / Persona`, `Contexto y Audiencia`, `Tarea / Objetivo`, `Restricciones y Reglas`, `Tono y Estilo`, `Formato de Salida` y `Ejemplos / Few-Shot`).
- Cada bloque incluye guía colapsable (*"¿Para qué sirve?"*, *"Buen ejemplo vs. Ejemplo vago"*), selectores rápidos y chips de sugerencia.
- **Vista previa en vivo** (`Markdown` o `Texto plano`) con resaltado de marcadores `[...]`, **Medidor de Calidad** (`Básico` / `Bueno` / `Óptimo`) con recomendaciones accionables, contador de palabras/caracteres, copia en un clic y exportación directa a `.md` / `.txt`.
- **Biblioteca**: 7 plantillas académicas base inmutables + **Mis Prompts Guardados** persistidos en IndexedDB con buscador, filtro por categoría, edición (*actualizar* o *guardar como nuevo*), duplicación y eliminación con confirmación.

---

## Stack y Arquitectura

- **Framework**: Next.js `16.4.6` (App Router, directorio `src/`, alias `@/*`)
- **UI & React**: React `19.3.0`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `lucide-react`, componentes `shadcn/ui`
- **Motores visuales**: `@xyflow/react` `^13.0.3`, `@dnd-kit/*`, `konva` `^10.12.0` + `react-konva` `^19.3.2`
- **Estado e Historial**: `zustand` `^5.1.0` + `zundo` `^2.3.0` (Undo/Redo de 50 pasos)
- **Persistencia Local**: `dexie` `^4.4.7` + `dexie-react-hooks` `^4.4.0` (IndexedDB `app-study-chepita-db` v3: `projects`, `assets`, `prompts`)
- **Exportación**: `html-to-image` `^1.11.13`, `jspdf` `^4.2.1` y renderizado Konva fuera de pantalla
- **Lenguaje & Calidad**: TypeScript `^5` (`strict: true`), ESLint `^9` (`eslint-config-next`)
- **Flujo Spec-Driven**: [GitHub Spec Kit (Specify)](.specify/memory/constitution.md) + índice [codebase-memory](.codebase-memory/graph.db.zst)

---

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

## Ejecución con Docker

El proyecto incluye un `Dockerfile` multi-etapa (basado en `node:24-alpine` y `output: "standalone"`) y `docker-compose.yml`:

```bash
# Opción 1: Usando Docker Compose
docker compose up -d --build

# Opción 2: Usando Docker CLI directamente
docker build -t chepita-study .
docker run -d -p 3000:3000 --name chepita-study chepita-study
```

Luego abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo de Next.js |
| `npm run build` | Genera el build de producción |
| `npm run start` | Inicia la aplicación en modo producción |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |
| `npx tsc --noEmit` | Verifica el tipado estricto de TypeScript |

## Estructura del Proyecto

```text
app-study-chepita/
├── docs/
│   └── screenshots/             # Capturas de pantalla para documentación
├── specs/                       # Especificaciones, planes y tareas (Features 001–007)
├── src/
│   ├── app/
│   │   ├── page.tsx             # Dashboard principal
│   │   ├── editor/[type]/[id]/  # Editor dinámico por tipo de diagrama
│   │   └── prompts/             # Constructor y Guía Interactiva de Prompts
│   ├── components/
│   │   ├── dashboard/           # Tarjetas, creación y respaldo JSON
│   │   ├── editor/              # EditorShell, bmc-engine, canva-engine, node-engine, export
│   │   ├── prompt-builder/      # Constructor, vista previa, biblioteca y guardado
│   │   └── ui/                  # Primitivos shadcn/ui y toasts
│   ├── lib/
│   │   ├── db/                  # Dexie v3 (projects, assets, prompts)
│   │   ├── export/              # Exportación PNG, JPG, JPEG, PDF, HTML5
│   │   ├── templates/           # Plantillas rápidas (BMC, Canva, Prompts, Nodos)
│   │   ├── promptEngine.ts      # Ensamblado, calidad y exportación de prompts
│   │   └── promptService.ts     # CRUD IndexedDB para prompts guardados
│   ├── store/                   # Stores Zustand + Zundo (BMC, Canva)
│   └── types/                   # Tipos TypeScript (bmc, canva, prompt, etc.)
├── package.json
└── tsconfig.json
```
