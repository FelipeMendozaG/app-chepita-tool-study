# Quickstart & Validation Guide: Editor Libre tipo Canva

## 1. Requisitos previos
- Dependencias instaladas: `npm install` (incluye `konva` y `react-konva`).
- Servidor de desarrollo activo (`npm run dev`) o compilación de producción (`npm run build && npm run start`).

## 2. Verificación estática
1. Ejecutar `npx tsc --noEmit` — debe terminar con código `0`.
2. Ejecutar `npm run lint` — sin errores de ESLint.
3. Ejecutar `npm run build` — compilación limpia sin errores de SSR en `konva`/`react-konva`.

## 3. Escenarios de validación funcional end-to-end

1. **Creación e integración con EditorShell**:
   - Desde el Dashboard (`/`), crear un proyecto nuevo de tipo **Lámina / Diseño Libre (`canva`)**.
   - Verificar que abre `/editor/canva/<id>` con la mesa de trabajo por defecto `1280 × 720 px`, panel izquierdo de elementos, controles de zoom/pan y panel derecho de configuración del lienzo.
2. **Preajustes, tamaño personalizado y fondo**:
   - Sin selección, cambiar el preajuste a `Infografía vertical (800 × 1400 px)`, luego probar `Tamaño personalizado` (`900 × 900`) y activar fondo transparente / color personalizado.
   - Recargar la página y verificar que el estado persiste automáticamente en IndexedDB.
3. **Inserción y manipulación directa**:
   - Insertar un `Título grande`, un `Rectángulo redondeado`, una `Estrella`, una `Flecha` y subir una imagen local.
   - Reutilizar la imagen desde la galería del proyecto.
   - Hacer doble clic en el título para editar texto inline; verificar que `Backspace` borra caracteres y no elimina el elemento.
   - Arrastrar bordes laterales del texto (reacomoda ancho) y esquinas (escala `fontSize` sincronizado en el inspector).
   - Probar `Shift+clic` y recuadro de selección múltiple, `Ctrl+D`, `Delete`, flechas de teclado y `Ctrl+Z` / `Ctrl+Y`.
4. **Propiedades, capas y plantillas**:
   - Cambiar fuente entre las 5 familias (`Sans`, `Serif`, `Mono`, `Display`, `Cursiva`), opacidad, color, bordes y radio de esquina.
   - Reordenar capas, ocultar/mostrar y bloquear un elemento desde la pestaña `Capas`.
   - Aplicar una plantilla rápida con elementos existentes y verificar que pide confirmación.
5. **Exportación limpia**:
   - Dejar un elemento seleccionado (con manejadores visibles) y zoom distinto al `100%`.
   - Abrir Exportar y probar PNG (`2x`, con y sin fondo transparente), JPG, PDF y HTML.
   - Confirmar que solo se exporta la mesa de trabajo recortada, sin manejadores, guías ni fondo gris exterior.
