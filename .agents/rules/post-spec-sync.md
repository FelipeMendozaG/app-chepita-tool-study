---
trigger: always_on
description: Actualiza codebase-memory y hace git push a GitHub al finalizar cada especificación o implementación de Spec Kit.
---

# Regla Post-Especificación: Codebase Memory y Git Push

Cada vez que se termine una especificación o su implementación con Spec Kit (por ejemplo, al concluir `/speckit-implement` o al cerrar una feature en `specs/`), DEBES ejecutar obligatoriamente los siguientes pasos en orden antes de dar por cerrada la entrega:

1. **Actualizar `codebase-memory`**:
   - Ejecutar la herramienta MCP `index_repository` de `codebase-memory` sobre la raíz del proyecto (`repo_path: "e:/chepita-dev/app-study-chepita"`) con `mode: "full"` y `persistence: true` para regenerar `.codebase-memory/graph.db.zst`.

2. **Commit y Push a GitHub**:
   - Verificar `git status` para confirmar los archivos modificados/nuevos (incluyendo `specs/`, `src/` y `.codebase-memory/`).
   - Ejecutar `git add -A` y crear un commit descriptivo (por ejemplo, `feat(<feature>): ...` o `docs(<feature>): ...`).
   - Ejecutar `git push` hacia `origin` en la rama activa para sincronizar los cambios en GitHub.
