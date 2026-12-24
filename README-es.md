# dsh-laya

**Convierte «sí/no, cuál, qué puntuación» en una única pasada local: las probabilidades vuelven al host mientras el estado permanece en tu máquina.**

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-laya?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-laya) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-laya/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/actions/workflows/ci.yml) [![Stars](https://img.shields.io/github/stars/PerryLink/dsh-laya?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/stargazers) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-laya?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-laya?ref=badge)

![Tarjeta del plugin dsh-laya en la interfaz web de DeepSeek Harness](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*Captura real (2026-12-13): tarjeta del plugin `dsh-laya` y estado de configuración en la interfaz web de DeepSeek Harness.*

## Descripción general

`dsh-laya` expone decisiones locales tipadas de Laya (`noul`, `choice`, `score`) a DeepSeek Harness como servicio Cordis de primera clase `ctx.laya` y dos herramientas de modelo seguras para concurrencia (`laya_ask`, `laya_plan`). Se comunica por HTTP loopback (`http://127.0.0.1:8787` por defecto) con un sidecar local en Python `laya-mcp serve`, devolviendo etiquetas estructuradas, bandas calibradas y puntuaciones de escala mientras mantiene `state` en local.

## Inicio rápido

1. Inicia el sidecar en Python `laya-mcp serve` (requiere Python `>=3.10`, PyTorch y el checkpoint de ~650 MB):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. Instala `dsh-laya` en tu perfil de DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-laya
```

3. Recarga el perfil e invoca `laya_ask` con un `state` y preguntas tipadas (`noul` / `choice` / `score`), o llama a `ctx.laya.ask(...)` desde otro plugin.

## Capacidades principales

- **Tres primitivas locales de decisión tipadas**: `noul` (bandas `no` / `uncertain` / `yes`), `choice` (selección única) y `score` (posición continua en escala).
- **Servicio Cordis de primera clase (`ctx.laya`)**: expone `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` y `loopback` para composición entre plugins.
- **Herramientas seguras para concurrencia**: tanto `laya_ask` como `laya_plan` son herramientas de decisión de solo lectura aptas para turnos paralelos.
- **Ciclo de vida flexible del sidecar**: admite `never` (solo conectar a un servidor existente), `attach` (sondear y reutilizar) y `spawn` (proceso hijo gestionado).

## Cómo funciona

![Flujo de datos de dsh-laya desde el host al sidecar loopback](docs/assets/dsh-laya-flow-v5-light.svg)

Cuando el modelo o un plugin par invoca `laya_ask` o `ctx.laya.ask`, `dsh-laya` envía `state` y las preguntas tipadas al proceso local loopback `laya-mcp serve`. El sidecar ejecuta una única pasada hacia adelante local y devuelve únicamente etiquetas, bandas de probabilidad, posiciones de escala y estado de salud, manteniendo `state` en la máquina local.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
| :--- | :--- | :--- |
| `laya_ask` | Herramienta del modelo | Evalúa preguntas `noul`, `choice` o `score` sobre `state` local |
| `laya_plan` | Herramienta del modelo | Genera planes locales de decisión tipados entre acciones candidatas |
| `ctx.laya` | Servicio Cordis | Expone `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` y `loopback` |

## Configuración

Consulta [docs/configuration.md](docs/configuration.md) para esquemas completos y reglas de validación de las 6 claves.

| Clave | Valor predeterminado | Descripción |
| :--- | :--- | :--- |
| `sidecarUrl` | `http://127.0.0.1:8787` | Punto final HTTP local de `laya-mcp serve` (loopback por defecto) |
| `requestTimeoutMs` | `30000` | Tiempo límite HTTP por solicitud en milisegundos |
| `lifecycle` | `never` | Modo de gestión del sidecar: `never`, `attach` o `spawn` |
| `spawnCommand` | `laya-mcp serve` | Comando para iniciar el sidecar cuando `lifecycle` es `spawn` |
| `spawnTimeoutMs` | `20000` | Tiempo límite de arranque en milisegundos para modo `spawn` |
| `logLevel` | `info` | Nivel de registro del plugin (`debug`, `info`, `warn`, `error`) |

## Límites de seguridad, permisos y limitaciones conocidas

- **Capacidad declarada**: `network:egress` (para alcanzar `sidecarUrl`, por defecto loopback `127.0.0.1`).
- **Estado solo local**: `state` permanece en el equipo host al usar loopback; apuntar `sidecarUrl` a un host remoto requiere tu propia seguridad de transporte y autenticación.
- **Restricciones empíricas**:
  - Las preguntas `noul` **requieren un `boundary` explícito** (sin `boundary`, la precisión cae a casi aleatoria 40/40 falsos; con `boundary`, los benchmarks alcanzan 0.975–1.000).
  - `confidence` mide la concentración de la distribución, no la precisión; `strict: true` rechaza entradas truncadas.
  - El respaldo en CPU informa salud `degraded` (referencia GPU en RTX 5060: ~9.8s carga del modelo, ~411ms para 3 preguntas).
  - La detección automática de idioma cubre `en`, `fr`, `de`, `es`, `pt`, `it` y `nl`.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · El sidecar requiere Python `>=3.10` + PyTorch (checkpoint ~650 MB) · Última verificación en `dsh-v0.4.0-alpha.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **7,335** (2026-09-21 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-09-21:2026-12-21/dsh-laya); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- Consume `ctx.laya` desde plugins pares mediante `ctx.inject(['laya'], ...)` y condiciona el enrutamiento local a `ctx.laya.health()`.
- Agrupa varias preguntas que compartan el mismo `state` en una sola llamada `laya_ask` para amortizar la codificación.

## Preguntas frecuentes

- **¿Por qué `noul` devuelve malas decisiones?** Incluye siempre una cadena `boundary` clara en preguntas `noul`; omitirla degrada las predicciones a casi aleatorias.
- **¿Por qué el plugin no alcanza `127.0.0.1:8787`?** Verifica que `laya-mcp serve` esté activo en ese puerto, o configura `lifecycle` en `spawn` con un `spawnCommand` válido.
- **¿Funciona sin GPU?** Sí, mediante respaldo en CPU, aunque la salud se reporta como `degraded` y la latencia es mayor.

## Ecosistema e interoperabilidad

`dsh-laya` forma parte de la familia de plugins PerryLink DSH y ofrece primitivas locales de decisión tipadas para clasificación, enrutamiento y revisión. Consulta [docs/family.md](docs/family.md) para el catálogo completo de 99 plugins.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licencia: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-laya/stargazers) · [npm](https://www.npmjs.com/package/dsh-laya)
<!-- /automd:footer -->
