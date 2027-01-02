# dsh-laya

**Convierte «sí/no, cuál elegir, qué puntuación» en una sola pasada local: las probabilidades vuelven al host mientras el estado permanece en tu máquina.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![Captura real de la tarjeta de dsh-laya en la lista de plugins de DeepSeek Harness Web UI](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*Captura real (2026-12-13): tarjeta y estado de configuración de `dsh-laya` en DeepSeek Harness Web UI.*

## Introducción

`dsh-laya` expone las decisiones locales tipadas de Laya (`noul`, `choice`, `score`) en DeepSeek Harness como el servicio Cordis de primera clase `ctx.laya` y dos herramientas de modelo seguras para concurrencia (`laya_ask`, `laya_plan`). Se comunica por HTTP loopback local (por defecto `127.0.0.1:8787`) con el sidecar Python `laya-mcp serve`, devolviendo etiquetas estructuradas, bandas calibradas y puntuaciones sin sacar `state` de tu equipo.

## Inicio rápido

1. Inicia el sidecar Python `laya-mcp serve` (requiere Python `>=3.10`, PyTorch y el checkpoint local de ~650 MB):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. Instala `dsh-laya` en tu perfil de DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-laya
```

3. Recarga el perfil y prueba `laya_ask` (`noul` con `boundary` explícito) en el chat o llama a `ctx.laya.ask(...)` desde otro plugin.

## Capacidades principales

- **Tres primitivas locales tipadas**: `noul` (bandas `no` / `uncertain` / `yes`), `choice` (selección única entre etiquetas) y `score` (escala continua).
- **Servicio Cordis de primera clase `ctx.laya`**: expone `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` y `loopback`.
- **Herramientas seguras en concurrencia**: tanto `laya_ask` como `laya_plan` son de solo lectura y admiten llamadas paralelas.
- **Tres modos de ciclo de vida del sidecar**: `never` (solo servidor existente), `attach` (sondeo y reutilización) y `spawn` (subproceso gestionado).

## Cómo funciona

![Flujo de datos de dsh-laya desde el host al sidecar loopback local](docs/assets/dsh-laya-flow-v5-light.svg)

Cuando el modelo o un plugin invoca `laya_ask` o `ctx.laya.ask`, `dsh-laya` envía `state` y las preguntas tipadas al proceso local `laya-mcp serve` en loopback. El sidecar ejecuta una pasada local y devuelve únicamente etiquetas, bandas de probabilidad, puntuaciones y estado de salud.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
| :--- | :--- | :--- |
| `laya_ask` | Herramienta de modelo | Evalúa preguntas `noul`, `choice` o `score` sobre `state` local |
| `laya_plan` | Herramienta de modelo | Genera planes locales tipados sobre acciones candidatas |
| `ctx.laya` | Servicio Cordis | Expone `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` y `loopback` |

## Configuración

Consulta [docs/configuration.md](docs/configuration.md) para ver el esquema completo de las 6 claves.

| Clave | Por defecto | Descripción |
| :--- | :--- | :--- |
| `sidecarUrl` | `127.0.0.1:8787` (HTTP local) | Endpoint HTTP local de `laya-mcp serve` (loopback por defecto) |
| `requestTimeoutMs` | `30000` | Tiempo límite HTTP por solicitud en milisegundos |
| `lifecycle` | `never` | Modo de gestión del sidecar: `never`, `attach` o `spawn` |
| `spawnCommand` | `laya-mcp serve` | Comando para iniciar el sidecar cuando `lifecycle` es `spawn` |
| `spawnTimeoutMs` | `20000` | Tiempo de espera de arranque en milisegundos para `spawn` |
| `logLevel` | `info` | Nivel de registro del plugin (`debug`, `info`, `warn`, `error`) |

## Límites de seguridad, permisos y limitaciones conocidas

- **Capacidades declaradas**: `network:egress`, `tools:register`, `subprocess` (`sidecarUrl` restringido por defecto a loopback `127.0.0.1`).
- **Estado siempre local**: con loopback, `state` nunca sale de tu equipo; apuntar a un host remoto requiere tu propia seguridad de transporte y autenticación.
- **Restricciones empíricas**: las preguntas `noul` requieren un `boundary` explícito; `confidence` mide concentración de distribución, no precisión absoluta; el respaldo en CPU reporta `degraded`; la detección automática de idioma cubre `en`/`fr`/`de`/`es`/`pt`/`it`/`nl`.

## Compatibilidad

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Sidecar Python `>=3.10` + PyTorch (~650 MB) · Licencia `Apache-2.0`

## Extensiones y uso avanzado

- Otros plugins pueden inyectar `ctx.laya` mediante `ctx.inject(['laya'], ...)` y comprobar `ctx.laya.health()` antes de enrutar localmente.
- Agrupa varias preguntas sobre el mismo `state` en una sola llamada a `laya_ask` para amortizar la codificación.

## FAQ

- **¿Por qué `noul` devuelve malas decisiones?** Incluye siempre un `boundary` claro en cada pregunta `noul`; omitirlo degrada la salida a casi aleatoria.
- **¿Por qué no conecta con `127.0.0.1:8787`?** Verifica que `laya-mcp serve` esté activo o configura `lifecycle: "spawn"` con un `spawnCommand` válido.
- **¿Funciona sin GPU?** Sí, mediante respaldo en CPU, aunque reporta estado `degraded` y mayor latencia.

## Ecosistema e interoperabilidad

`dsh-laya` forma parte de la familia de plugins PerryLink DSH y aporta primitivas locales de decisión tipada a plugins de triaje, enrutamiento y revisión. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licencia: [Apache-2.0](LICENSE).
