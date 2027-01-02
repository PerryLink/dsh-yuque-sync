<div align="center">

# dsh-yuque-sync

**Espejo local-first de Yuque con preservación de TOC/Lake y bloqueo optimista base_sha256 para DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Local-First Mirror + Keyseam Ref · Cero Configuración

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync` (Cordis ID: `perrylink-yuque-sync`) mantiene un espejo local de bases de conocimiento Yuque conservando `toc.json` y los comentarios de metadatos Lake para búsqueda offline instantánea. Al enviar cambios exige bloqueo optimista `base_sha256` y limitador token-bucket, bloqueando sobrescrituras ciegas ante divergencias y generando `.conflict.md` para resolución controlada a tres vías.

## Capacidades Principales

- **Conserva TOC y metadatos Lake**: Guarda `toc.json` y comentarios Lake en cada sincronización sin perder estructura.
- **Bloqueo optimista `base_sha256`**: Ante ediciones remotas concurrentes devuelve `conflict_blocked` y genera `.conflict.md` en lugar de sobrescribir.
- **Resolución controlada a tres vías**: Admite `keep_local`, `accept_remote` y `custom_content` actualizando el hash base de forma atómica.
- **Limitador token-bucket persistente**: Escrituras atómicas `.tmp → rename` y control de tasa para evitar errores 429 de Yuque.

## Herramientas

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 Escritura local | Descarga documentos de Yuque al espejo local preservando TOC, comentarios Lake y detección de conflictos |
| `yuque_search_local` | R0 Solo lectura local | Búsqueda de texto completo offline instantánea sobre el espejo Markdown local |
| `yuque_diff_changes` | R0 Solo lectura local | Compara `base_sha256` para listar archivos locales modificados y `.conflict.md` pendientes |
| `yuque_push_guarded` | R2 Escritura protegida | Envía cambios con bloqueo optimista `base_sha256` y limitación de tasa; bloquea sobrescrituras al divergir |
| `yuque_resolve_conflict` | R1 Escritura local | Resuelve conflictos `.conflict.md` y actualiza los hashes base |

## Instalación Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## Configuración

Este plugin funciona sin configuración adicional. Gestione los tokens de API de Yuque mediante referencias de `dsh-keyseam`.

## Seguridad y Límites de Datos

- **Aislamiento de ejecución**: `Plugin Local-Only Mirror + Keyseam Ref` — la búsqueda, el diff y la resolución de conflictos se ejecutan localmente de forma atómica; los tokens residen en `dsh-keyseam`.
- **Límite de datos de extremo a extremo**: `Egress: Unknown (Host-Managed)` — los fragmentos recuperados entran al contexto del LLM según el endpoint configurado en el host DSH.
- **Protección contra errores**: Nunca realiza force push y no expone ninguna herramienta de borrado remoto.

## Documentación y Licencia

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Guion de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: [LICENSE](LICENSE)
