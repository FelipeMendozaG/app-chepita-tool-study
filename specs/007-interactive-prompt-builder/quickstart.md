# Quickstart & Validation Guide: Constructor de Prompts

## 1. Verificación estática
1. `npx tsc --noEmit` — debe terminar con código `0`.
2. `npm run lint` — sin errores de ESLint.
3. `npm run build` — compilación limpia de `/prompts` sin errores de SSR.

## 2. Escenarios de validación funcional end-to-end

1. **Constructor guiado y vista previa en vivo**:
   - Abrir `/prompts`; confirmar que se muestra `MainNavbar` y las pestañas superiores `Constructor | Biblioteca` en escritorio (`>= 1024 px`).
   - Expandir la guía educativa de `Rol / Persona` y `Tarea / Objetivo específico`, verificar "Buen ejemplo vs. Mal ejemplo" y activar chips de sugerencias rápidas.
   - Comprobar que la vista previa omite bloques vacíos, resalta marcadores `[...]`, actualiza conteo de palabras/caracteres y cambia de `Básico` → `Bueno` → `Óptimo`.
   - Alternar entre `Markdown` y `Plano`, copiar al portapapeles (toast de confirmación) y descargar `.txt` y `.md`.
2. **Biblioteca de plantillas y Mis Prompts Guardados**:
   - Abrir `Biblioteca` (pestaña o drawer rápido), cargar *"Tutor Socrático de Estudio"*, editar la tarea y guardar como plantilla propia con título y categoría.
   - Recargar `/prompts` y verificar que persiste en `Mis Prompts Guardados`.
   - Probar buscador, filtro por categoría, edición ("Actualizar prompt actual" vs "Guardar como nuevo"), duplicación y eliminación con confirmación.
3. **Responsividad móvil (`375 px`)**:
   - Confirmar navegación por pestañas (`Constructor`, `Vista Previa`, `Biblioteca`) sin desbordamiento horizontal.
