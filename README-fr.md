# dsh-laya

**Transformez « oui/non, quel choix, quelle note » en une passe locale : les probabilités reviennent à l'hôte tandis que `state` reste sur votre machine.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![Capture réelle de la carte dsh-laya dans la liste des plugins DeepSeek Harness Web UI](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*Capture réelle (2026-12-13) : carte et état de configuration de `dsh-laya` dans DeepSeek Harness Web UI.*

## Introduction

`dsh-laya` expose les décisions locales typées Laya (`noul`, `choice`, `score`) dans DeepSeek Harness via le service Cordis de première classe `ctx.laya` et deux outils sûrs en concurrence (`laya_ask`, `laya_plan`). Il communique en HTTP loopback local (par défaut `127.0.0.1:8787`) avec le sidecar Python `laya-mcp serve` et ne renvoie que des étiquettes structurées, bandes calibrées et scores, sans jamais exporter `state`.

## Démarrage rapide

1. Démarrez le sidecar Python `laya-mcp serve` (requiert Python `>=3.10`, PyTorch et le checkpoint local d'environ 650 Mo) :

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. Installez `dsh-laya` dans votre profil DeepSeek Harness :

```sh
dsh plugin --profile web add dsh-laya
```

3. Rechargez le profil puis essayez `laya_ask` (`noul` avec un `boundary` explicite) dans le chat, ou appelez `ctx.laya.ask(...)` depuis un autre plugin.

## Fonctionnalités clés

- **Trois primitives locales typées** : `noul` (bandes `no` / `uncertain` / `yes`), `choice` (sélection unique d'étiquette) et `score` (échelle continue).
- **Service Cordis `ctx.laya`** : expose `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` et `loopback`.
- **Outils sûrs en concurrence** : `laya_ask` et `laya_plan` sont en lecture seule et supportent les appels parallèles.
- **Trois modes de cycle de vie du sidecar** : `never` (serveur existant uniquement), `attach` (sonde et réutilisation) et `spawn` (sous-processus géré).

## Fonctionnement

![Flux de données dsh-laya de l'hôte vers le sidecar loopback local](docs/assets/dsh-laya-flow-v5-light.svg)

Lorsqu'un modèle ou un plugin appelle `laya_ask` ou `ctx.laya.ask`, `dsh-laya` transmet `state` et les questions typées au processus local `laya-mcp serve` en loopback. Le sidecar exécute une passe locale et renvoie uniquement étiquettes, bandes de probabilité, scores et état de santé.

## Commandes, outils et interface

| Entrée | Type | Description |
| :--- | :--- | :--- |
| `laya_ask` | Outil modèle | Évalue des questions `noul`, `choice` ou `score` sur un `state` local |
| `laya_plan` | Outil modèle | Produit des plans de décision locaux typés sur des actions candidates |
| `ctx.laya` | Service Cordis | Expose `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` et `loopback` |

## Configuration

Voir [docs/configuration.md](docs/configuration.md) pour le schéma complet des 6 clés.

| Clé | Défaut | Description |
| :--- | :--- | :--- |
| `sidecarUrl` | `127.0.0.1:8787` (HTTP local) | Point de terminaison HTTP local de `laya-mcp serve` (loopback par défaut) |
| `requestTimeoutMs` | `30000` | Délai maximal HTTP par requête en millisecondes |
| `lifecycle` | `never` | Mode de gestion du sidecar : `never`, `attach` ou `spawn` |
| `spawnCommand` | `laya-mcp serve` | Commande de lancement du sidecar lorsque `lifecycle` vaut `spawn` |
| `spawnTimeoutMs` | `20000` | Délai d'attente de démarrage en millisecondes en mode `spawn` |
| `logLevel` | `info` | Niveau de journalisation (`debug`, `info`, `warn`, `error`) |

## Limites de sécurité, permissions et restrictions connues

- **Capacités déclarées** : `network:egress`, `tools:register`, `subprocess` (`sidecarUrl` limité par défaut au loopback `127.0.0.1`).
- **État strictement local** : en loopback, `state` ne quitte jamais la machine ; cibler un hôte distant relève de votre propre sécurité transport/auth.
- **Contraintes empiriques** : les questions `noul` exigent un `boundary` explicite ; `confidence` mesure la concentration de distribution, pas la précision absolue ; le repli CPU signale `degraded` ; la détection de langue couvre `en`/`fr`/`de`/`es`/`pt`/`it`/`nl`.

## Compatibilité

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Sidecar Python `>=3.10` + PyTorch (~650 Mo) · Licence `Apache-2.0`

## Extensions et usage avancé

- Injectez `ctx.laya` depuis d'autres plugins via `ctx.inject(['laya'], ...)` et contrôlez `ctx.laya.health()` avant de router localement.
- Regroupez plusieurs questions partageant le même `state` dans un seul appel `laya_ask` pour amortir l'encodage.

## FAQ

- **Pourquoi `noul` renvoie-t-il de mauvaises décisions ?** Fournissez toujours un `boundary` explicite ; sans lui la sortie devient quasi aléatoire.
- **Impossible de joindre `127.0.0.1:8787` ?** Vérifiez que `laya-mcp serve` tourne ou passez `lifecycle` à `spawn` avec un `spawnCommand` valide.
- **Fonctionne-t-il sans GPU ?** Oui, via le repli CPU, avec un statut `degraded` et une latence plus élevée.

## Écosystème et interopérabilité

`dsh-laya` appartient à la famille de plugins PerryLink DSH et fournit des primitives locales de décision typée aux plugins de triage, routage et revue. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Licence : [Apache-2.0](LICENSE).
