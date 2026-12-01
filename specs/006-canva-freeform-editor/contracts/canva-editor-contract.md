# Contract: Integración del Editor Libre tipo Canva

## 1. Integración con `EditorShell` (`src/components/editor/editor-shell.tsx`)

`CanvaEngineWorkspace` implementa el mismo contrato de puente (`NodeEngineBridge`) que `NodeDiagramWorkspace` y `BmcEngineWorkspace`:

- **Activación**: Cuando `project.type === "canva"`, `EditorShell` renderiza `<CanvaEngineWorkspace />` pasando:
  - `projectId: string`
  - `projectTitle: string`
  - `initialData: unknown`
  - `onPersistData: (data: Record<string, unknown>) => void`
  - `onBridgeReady: (bridge: NodeEngineBridge | null) => void`
- **Puente (`NodeEngineBridge`)**:
  - `elementsPanel`: `<CanvaPalette />`
  - `canvasArea`: `<CanvaStageCanvas />`
  - `inspectorPanel`: `<CanvaInspector />`
  - `canUndo`, `canRedo`, `onUndo`, `onRedo`: conectados a `useCanvaStore.temporal` (`limit: 50`).

## 2. Contrato de Exportación (`useExportRegistry`)

`CanvaEngineWorkspace` registra un `ExportTarget` de tipo `image-generator`:

```typescript
{
  kind: "image-generator",
  generateImage: async ({ scale, backgroundColor }) => {
    // Renderiza un Konva.Stage fuera de pantalla de tamaño artboard.width × artboard.height
    // con pixelRatio = scale (1 | 2 | 3), sin Transformer, sin guías y sin fondo gris exterior.
    // Si backgroundColor === null (o transparentBackground activo en PNG), omite el rectángulo de fondo.
    return {
      dataUrl: string, // PNG DataURL a (width * scale) × (height * scale)
      width: artboard.width * scale,
      height: artboard.height * scale,
    };
  }
}
```

## 3. Contrato de Activos Locales (`assetService`)

- Subida: `assetService.saveAsset(projectId, file)` valida MIME (`png`, `jpeg`, `webp`, `gif`) y tamaño (`<= 10 MB`) y almacena el `Blob` en Dexie `assets`.
- Galería: `assetService.listProjectAssets(projectId)` y `assetService.deleteAsset(assetId)`.
- Renderizado UI: `assetService.getAssetObjectUrl(assetId)` con `URL.revokeObjectURL` en cleanup.
- Exportación limpia: `assetService.getAssetDataUrl(assetId)` para incrustar imágenes base64 en el stage fuera de pantalla.

## 4. Atajos de Teclado (cuando `editingTextId === null` y no hay focus en `<input>`/`<textarea>`)

- `Ctrl+Z` / `Cmd+Z`: Deshacer (`undo()`).
- `Ctrl+Y` / `Ctrl+Shift+Z` / `Cmd+Shift+Z`: Rehacer (`redo()`).
- `Ctrl+D` / `Cmd+D`: Duplicar elementos seleccionados (no bloqueados o clonando con offset `+20, +20`).
- `Delete` / `Backspace`: Eliminar elementos seleccionados no bloqueados.
- `ArrowUp` / `ArrowDown` / `ArrowLeft` / `ArrowRight`: Mover elementos seleccionados `1 px` (`10 px` con `Shift`).
- `Escape`: Deseleccionar o salir del modo edición inline.
- `Space` (mantenido): Activar temporalmente modo `Mano` para pan con mouse.
