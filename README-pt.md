# dsh-laya

**Transforme «sim/não, qual opção, qual nota» em uma única passagem local: as probabilidades voltam ao host enquanto o estado permanece na sua máquina.**

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-laya?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-laya) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-laya/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/actions/workflows/ci.yml) [![Stars](https://img.shields.io/github/stars/PerryLink/dsh-laya?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/stargazers) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-laya?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-laya?ref=badge)

![Cartão do plugin dsh-laya na interface web do DeepSeek Harness](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*Captura real (2026-12-13): cartão do plugin `dsh-laya` e estado de configuração na interface web do DeepSeek Harness.*

## Visão geral

`dsh-laya` expõe decisões locais tipadas do Laya (`noul`, `choice`, `score`) ao DeepSeek Harness como serviço Cordis de primeira classe `ctx.laya` e duas ferramentas seguras para concorrência (`laya_ask`, `laya_plan`). Comunica-se via HTTP loopback (`http://127.0.0.1:8787` por padrão) com um sidecar local em Python `laya-mcp serve`, retornando rótulos estruturados, faixas calibradas e notas de escala enquanto mantém `state` localmente.

## Início rápido

1. Inicie o sidecar Python `laya-mcp serve` (requer Python `>=3.10`, PyTorch e o checkpoint de ~650 MB):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. Instale `dsh-laya` no seu perfil do DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-laya
```

3. Recarregue o perfil e invoque `laya_ask` com um `state` e perguntas tipadas (`noul` / `choice` / `score`), ou chame `ctx.laya.ask(...)` a partir de outro plugin.

## Capacidades principais

- **Três primitivas locais de decisão tipadas**: `noul` (faixas `no` / `uncertain` / `yes`), `choice` (seleção de rótulo único) e `score` (posição contínua em escala).
- **Serviço Cordis de primeira classe (`ctx.laya`)**: expõe `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` e `loopback` para composição com outros plugins.
- **Ferramentas seguras para concorrência**: tanto `laya_ask` quanto `laya_plan` são ferramentas somente leitura seguras para turnos paralelos.
- **Ciclo de vida flexível do sidecar**: suporta `never` (conectar apenas a um servidor existente), `attach` (sondar e reutilizar) e `spawn` (processo filho gerenciado).

## Como funciona

![Fluxo de dados do dsh-laya do host para o sidecar loopback](docs/assets/dsh-laya-flow-v5-light.svg)

Quando o modelo ou um plugin par chama `laya_ask` ou `ctx.laya.ask`, o `dsh-laya` envia `state` e as perguntas tipadas para o processo local loopback `laya-mcp serve`. O sidecar executa uma única passagem local e retorna apenas rótulos, faixas de probabilidade, posições de escala e status de saúde — mantendo `state` na máquina local.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
| :--- | :--- | :--- |
| `laya_ask` | Ferramenta do modelo | Avalia perguntas `noul`, `choice` ou `score` sobre `state` local |
| `laya_plan` | Ferramenta do modelo | Gera planos locais de decisão tipados entre ações candidatas |
| `ctx.laya` | Serviço Cordis | Expõe `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` e `loopback` |

## Configuração

Consulte [docs/configuration.md](docs/configuration.md) para esquemas completos e regras de validação das 6 chaves.

| Chave | Padrão | Descrição |
| :--- | :--- | :--- |
| `sidecarUrl` | `http://127.0.0.1:8787` | Endpoint HTTP local do `laya-mcp serve` (loopback por padrão) |
| `requestTimeoutMs` | `30000` | Timeout HTTP por requisição em milissegundos |
| `lifecycle` | `never` | Modo de gerenciamento do sidecar: `never`, `attach` ou `spawn` |
| `spawnCommand` | `laya-mcp serve` | Comando para iniciar o sidecar quando `lifecycle` for `spawn` |
| `spawnTimeoutMs` | `20000` | Timeout de inicialização em milissegundos para modo `spawn` |
| `logLevel` | `info` | Verbosidade de log do plugin (`debug`, `info`, `warn`, `error`) |

## Limites de segurança, permissões e limitações conhecidas

- **Capacidade declarada**: `network:egress` (usada para acessar `sidecarUrl`, por padrão loopback `127.0.0.1`).
- **Estado somente local**: `state` permanece na máquina host ao apontar para loopback; apontar `sidecarUrl` para um host remoto exige sua própria segurança de transporte e autenticação.
- **Restrições empíricas**:
  - Perguntas `noul` **exigem um `boundary` explícito** (sem `boundary`, a precisão cai para quase aleatória 40/40 falso; com `boundary`, os benchmarks atingem 0.975–1.000).
  - `confidence` mede a concentração da distribuição, não a acurácia; `strict: true` rejeita entradas truncadas.
  - O fallback em CPU reporta saúde `degraded` (referência em GPU RTX 5060: ~9.8s carregamento do modelo, ~411ms para 3 perguntas).
  - A detecção automática de idioma cobre `en`, `fr`, `de`, `es`, `pt`, `it` e `nl`.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · O sidecar requer Python `>=3.10` + PyTorch (checkpoint ~650 MB) · Última verificação em `dsh-v0.4.0-alpha.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **7,335** (2026-09-21 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-09-21:2026-12-21/dsh-laya); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- Consuma `ctx.laya` a partir de plugins pares via `ctx.inject(['laya'], ...)` e condicione o roteamento local a `ctx.laya.health()`.
- Agrupe múltiplas perguntas que compartilhem o mesmo `state` em uma única chamada `laya_ask` para amortizar a codificação.

## Perguntas frequentes

- **Por que `noul` retorna decisões ruins?** Inclua sempre uma string `boundary` clara nas perguntas `noul`; omiti-la degrada as previsões para quase aleatórias.
- **Por que o plugin não alcança `127.0.0.1:8787`?** Verifique se `laya-mcp serve` está ativo nessa porta ou defina `lifecycle` como `spawn` com um `spawnCommand` válido.
- **Funciona sem GPU?** Sim, via fallback em CPU, embora a saúde seja relatada como `degraded` e a latência seja maior.

## Ecossistema e interoperabilidade

`dsh-laya` faz parte da família de plugins PerryLink DSH e fornece primitivas locais de decisão tipadas para triagem, roteamento e revisão. Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licença: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-laya/stargazers) · [npm](https://www.npmjs.com/package/dsh-laya)
<!-- /automd:footer -->
