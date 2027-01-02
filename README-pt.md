# dsh-laya

**Transforme «sim/não, qual opção, qual nota» em uma única passagem local: as probabilidades voltam ao host enquanto o estado permanece na sua máquina.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![Captura real do cartão dsh-laya na lista de plugins do DeepSeek Harness Web UI](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*Captura real (2026-12-13): cartão e estado de configuração do `dsh-laya` no DeepSeek Harness Web UI.*

## Introdução

`dsh-laya` expõe decisões locais tipadas do Laya (`noul`, `choice`, `score`) ao DeepSeek Harness como o serviço Cordis de primeira classe `ctx.laya` e duas ferramentas de modelo seguras para concorrência (`laya_ask`, `laya_plan`). Ele se comunica via HTTP loopback local (padrão `127.0.0.1:8787`) com o sidecar Python `laya-mcp serve`, devolvendo apenas rótulos estruturados, faixas calibradas e pontuações enquanto mantém `state` local.

## Início rápido

1. Inicie o sidecar Python `laya-mcp serve` (requer Python `>=3.10`, PyTorch e checkpoint local de ~650 MB):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. Instale o `dsh-laya` no seu perfil do DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-laya
```

3. Recarregue o perfil e teste `laya_ask` (`noul` com `boundary` claro) no chat ou invoque `ctx.laya.ask(...)` a partir de outro plugin.

## Recursos principais

- **Três primitivas locais tipadas**: `noul` (faixas `no` / `uncertain` / `yes`), `choice` (escolha única entre rótulos) e `score` (escala contínua).
- **Serviço Cordis de primeira classe `ctx.laya`**: expõe `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` e `loopback`.
- **Ferramentas seguras para concorrência**: `laya_ask` e `laya_plan` são somente leitura e seguras para chamadas paralelas.
- **Três modos de ciclo de vida do sidecar**: `never` (apenas servidor já ativo), `attach` (sondar e reutilizar) e `spawn` (subprocesso gerenciado).

## Como funciona

![Fluxo de dados do dsh-laya do host para o sidecar loopback local](docs/assets/dsh-laya-flow-v5-light.svg)

Quando o modelo ou outro plugin chama `laya_ask` ou `ctx.laya.ask`, o `dsh-laya` envia `state` e as perguntas tipadas ao processo local `laya-mcp serve` em loopback. O sidecar executa uma passagem local e retorna apenas rótulos, faixas de probabilidade, pontuações e status de saúde.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
| :--- | :--- | :--- |
| `laya_ask` | Ferramenta de modelo | Avalia perguntas `noul`, `choice` ou `score` sobre `state` local |
| `laya_plan` | Ferramenta de modelo | Produz planos locais tipados para ações candidatas |
| `ctx.laya` | Serviço Cordis | Expõe `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` e `loopback` |

## Configuração

Consulte [docs/configuration.md](docs/configuration.md) para o esquema completo das 6 chaves.

| Chave | Padrão | Descrição |
| :--- | :--- | :--- |
| `sidecarUrl` | `127.0.0.1:8787` (HTTP local) | Endpoint HTTP local do `laya-mcp serve` (loopback por padrão) |
| `requestTimeoutMs` | `30000` | Tempo limite HTTP por requisição em milissegundos |
| `lifecycle` | `never` | Modo de gerenciamento do sidecar: `never`, `attach` ou `spawn` |
| `spawnCommand` | `laya-mcp serve` | Comando para iniciar o sidecar quando `lifecycle` é `spawn` |
| `spawnTimeoutMs` | `20000` | Tempo limite de inicialização em milissegundos no modo `spawn` |
| `logLevel` | `info` | Nível de log do plugin (`debug`, `info`, `warn`, `error`) |

## Limites de segurança, permissões e limitações conhecidas

- **Capacidades declaradas**: `network:egress`, `tools:register`, `subprocess` (`sidecarUrl` restrito por padrão a loopback `127.0.0.1`).
- **Dados apenas locais**: usando loopback, `state` nunca sai da máquina; apontar para um host remoto exige sua própria segurança de transporte e autenticação.
- **Restrições empíricas**: perguntas `noul` exigem `boundary` explícito; `confidence` indica concentração da distribuição, não acurácia absoluta; fallback em CPU reporta `degraded`; detecção automática de idioma cobre `en`/`fr`/`de`/`es`/`pt`/`it`/`nl`.

## Compatibilidade

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Sidecar Python `>=3.10` + PyTorch (~650 MB) · Licença `Apache-2.0`

## Extensões e uso avançado

- Outros plugins podem injetar `ctx.laya` via `ctx.inject(['laya'], ...)` e verificar `ctx.laya.health()` antes de rotear localmente.
- Agrupe múltiplas perguntas com o mesmo `state` em uma única chamada `laya_ask` para reduzir o custo de codificação.

## FAQ

- **Por que `noul` retorna decisões ruins?** Inclua sempre um `boundary` claro em cada pergunta `noul`; sem ele o resultado cai para quase aleatório.
- **Por que não conecta em `127.0.0.1:8787`?** Verifique se `laya-mcp serve` está em execução ou configure `lifecycle: "spawn"` com um `spawnCommand` válido.
- **Funciona sem GPU?** Sim, em fallback de CPU, mas o status será `degraded` e a latência será maior.

## Ecossistema e interoperabilidade

`dsh-laya` faz parte da família de plugins PerryLink DSH e fornece primitivas locais de decisão tipada para triagem, roteamento e revisão. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licença: [Apache-2.0](LICENSE).
