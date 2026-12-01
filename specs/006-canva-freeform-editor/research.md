# Phase 0 Research: Editor Libre tipo Canva

## 1. Motor de lienzo libre 2D compatible con React 19

- **Decision**: Usar `konva` (`^10.12.0`) + `react-konva` (`^19.3.2`).
- **Rationale**: `react-konva@19.3.2` declara compatibilidad directa con `react@^19.3.0` y `react-dom@^19.3.0`. Proporciona primitivos nativos de alto rendimiento para todas las formas requeridas (`Rect`, `Ellipse`, `RegularPolygon`, `Star`, `Line`, `Arrow`, `Text`, `Image`), recorte exacto del artboard (`Group` con `clip`), manejador visual de escala y rotación (`Transformer`) con anclas configurables y exportación directa a `DataURL` con `pixelRatio` (`1x`, `2x`, `3x`).
- **Alternatives considered**:
  - `fabric.js`: API imperativa pesada y menor ergonomía declarativa con React 19.
  - SVG puro + manejadores DOM propios: requiere reimplementar desde cero rotación, escalado proporcional de texto, recorte de exportación y `html-to-image` es más frágil con transformaciones CSS complejas y fuentes/imágenes.

## 2. Redimensionamiento de texto en `Transformer` (bordes vs esquinas)

- **Decision**: Habilitar en `Transformer` para texto las anclas `['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right']`. En `onTransformEnd` (y preview en `onTransform`):
  - Si el cambio proviene de `middle-left` o `middle-right`, actualizar `width = Math.max(40, node.width() * node.scaleX())` y restablecer `scaleX = 1, scaleY = 1` para reacomodar el salto de línea (wrapping).
  - Si el cambio proviene de una esquina, escalar proporcionalmente `fontSize = Math.round(Math.max(8, el.fontSize * node.scaleY()))` y `width = Math.max(40, node.width() * node.scaleX())`, restableciendo `scaleX = 1, scaleY = 1`.
- **Rationale**: Cumple exactamente la clarificación Q3 (wrapping en bordes laterales y escala de fuente en esquinas sincronizada con el inspector) sin deformar el texto.

## 3. Pan, Zoom táctil/mouse y Recuadro de selección (Marquee)

- **Decision**:
  - Zoom: botones `+`, `-` y `Ajustar a pantalla` (calcula escala para encajar el artboard con padding en el viewport), además de rueda del mouse centrada en el puntero.
  - Pan: modo alternador `Mano` en la barra flotante de zoom, `Espacio + arrastrar`, botón central del mouse, y gesto táctil de dos dedos (pellizco para zoom + arrastre para pan) calculado en `onTouchMove`.
  - Marquee: cuando el modo `Mano` está inactivo y el usuario arrastra sobre el fondo vacío (artboard o área gris), se dibuja un rectángulo de selección temporal y al soltar selecciona todos los elementos no bloqueados visibles cuya caja delimitadora intersecte el recuadro.
- **Rationale**: Resuelve la clarificación Q2 evitando conflictos entre selección múltiple y desplazamiento tanto en desktop como en móvil/tablet.

## 4. Edición inline de texto sobre el lienzo

- **Decision**: Al hacer `onDblClick` / `onDblTap` sobre un elemento `text` no bloqueado, ocultar temporalmente el `Konva.Text` (o mantenerlo transparente) y posicionar un `<textarea>` HTML superpuesto exactamente sobre sus coordenadas transformadas de pantalla (`stage.getAbsoluteTransform()` + rotación/escala/fuente/color/alineación). Al hacer `onBlur` o `Escape` (o `Ctrl+Enter`), confirmar el texto en el store y desmontar el `<textarea>`. Mientras el `<textarea>` está montado, desactivar los atajos globales (`Delete`/`Backspace`/`Ctrl+D`).
- **Rationale**: Es el patrón oficial recomendado por Konva para edición de texto nativa con soporte completo de selección de texto, portapapeles, IME y teclado virtual en móviles.

## 5. Carga de imágenes locales y exportación limpia por escala (`1x`, `2x`, `3x`)

- **Decision**:
  - En UI: cargar imágenes desde `assetService.getAssetObjectUrl(assetId)` (revocando ObjectURLs al desmontar) mediante un hook `useCanvaAssetImage(assetId)` que devuelve `HTMLImageElement | null`.
  - En exportación (`ExportTarget` con `kind: "image-generator"`): implementar `generateImage({ scale, backgroundColor })` creando una instancia temporal fuera de pantalla de `Konva.Stage` (dimensiones exactas `artboard.width × artboard.height`, posición `0,0`, escala `1`), cargando las imágenes de los elementos visibles vía `assetService.getAssetDataUrl(assetId)` (con fallback seguro si falta el activo), dibujando el fondo (transparente si `backgroundColor === null` o `artboard.transparentBackground && backgroundColor === null`, o el color indicado) y llamando a `offscreenStage.toDataURL({ pixelRatio: scale, mimeType: "image/png" })`, destruyendo el stage temporal en `finally`.
- **Rationale**: Garantiza exportación 100% limpia (0% Transformer, 0% guías, 0% fondo gris exterior, sin verse afectada por el zoom o pan actual del usuario) y evita errores de `blob:` o CORS al exportar.

## 6. Familias tipográficas limpias

- **Decision**: Incluir 5 familias tipográficas limpias y disponibles de forma confiable en navegador/sistema (con fallbacks seguros) mapeadas en una constante `CANVA_FONT_FAMILIES`:
  - `Sans` (`Inter, ui-sans-serif, system-ui, sans-serif`)
  - `Serif` (`Georgia, Cambria, "Times New Roman", serif`)
  - `Mono` (`"JetBrains Mono", ui-monospace, SFMono-Regular, monospace`)
  - `Display` (`"Trebuchet MS", "Arial Black", Impact, sans-serif`)
  - `Cursiva` (`"Comic Sans MS", "Brush Script MT", cursive`)
- **Rationale**: No requiere descargas externas de red (cumpliendo la naturaleza 100% local/offline-friendly) y ofrece 5 estilos claramente diferenciados.
