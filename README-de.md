# dsh-laya

**Macht aus „Ja/Nein, welche Option, welcher Score“ einen lokalen Forward-Pass – Wahrscheinlichkeiten gehen an den Host zurück, während `state` auf Ihrem Rechner bleibt.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![Echter Screenshot der dsh-laya-Karte in der Plugin-Liste der DeepSeek Harness Web UI](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*Echte Aufnahme (2026-12-13): `dsh-laya`-Pluginkarte und Konfigurationsstatus in der DeepSeek Harness Web UI.*

## Einführung

`dsh-laya` stellt typisierte lokale Laya-Entscheidungen (`noul`, `choice`, `score`) in DeepSeek Harness als erstklassigen Cordis-Service `ctx.laya` und zwei nebenläufigkeitssichere Modell-Tools (`laya_ask`, `laya_plan`) bereit. Die Kommunikation erfolgt über lokales Loopback-HTTP (Standard `127.0.0.1:8787`) mit dem Python-Sidecar `laya-mcp serve`; zurückgegeben werden nur strukturierte Labels, kalibrierte Bänder und Skalenwerte, während `state` lokal bleibt.

## Schnellstart

1. Python-Sidecar `laya-mcp serve` starten (benötigt Python `>=3.10`, PyTorch und den ca. 650 MB großen Checkpoint):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. `dsh-laya` im DeepSeek-Harness-Profil installieren:

```sh
dsh plugin --profile web add dsh-laya
```

3. Profil neu laden und im Chat `laya_ask` (`noul` mit klarem `boundary`) testen oder aus einem anderen Plugin `ctx.laya.ask(...)` aufrufen.

## Kernfunktionen

- **Drei typisierte lokale Entscheidungsprimitive**: `noul` (`no` / `uncertain` / `yes`), `choice` (Einzelauswahl aus Labels) und `score` (kontinuierliche Skala).
- **Erstklassiger Cordis-Service `ctx.laya`**: Bietet `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` und `loopback`.
- **Nebenläufigkeitssichere Tools**: `laya_ask` und `laya_plan` sind rein lesend und für parallele Multi-Tool-Aufrufe geeignet.
- **Drei Sidecar-Lebenszyklusmodi**: `never` (nur laufender Server), `attach` (prüfen und wiederverwenden) und `spawn` (verwalteter Kindprozess).

## Funktionsweise

![Datenfluss von dsh-laya vom Host zum lokalen Loopback-Sidecar](docs/assets/dsh-laya-flow-v5-light.svg)

Wenn Modell oder Plugin `laya_ask` / `ctx.laya.ask` aufrufen, sendet `dsh-laya` `state` und typisierte Fragen an den lokalen Loopback-Prozess `laya-mcp serve`. Der Sidecar führt einen lokalen Forward-Pass aus und gibt ausschließlich Labels, Wahrscheinlichkeitsbänder, Scores und Gesundheitsstatus zurück.

## Befehle, Tools & Oberfläche

| Eintrag | Typ | Beschreibung |
| :--- | :--- | :--- |
| `laya_ask` | Modell-Tool | Bewertet `noul`-, `choice`- oder `score`-Fragen gegen lokalen `state` |
| `laya_plan` | Modell-Tool | Erzeugt typisierte lokale Entscheidungspläne für Kandidatenaktionen |
| `ctx.laya` | Cordis-Service | Stellt `ask`, `plan`, `health`, `capabilities`, `sidecarUrl` und `loopback` bereit |

## Konfiguration

Das vollständige Schema aller 6 Schlüssel steht in [docs/configuration.md](docs/configuration.md).

| Schlüssel | Standard | Beschreibung |
| :--- | :--- | :--- |
| `sidecarUrl` | `127.0.0.1:8787` (lokales HTTP) | Lokaler HTTP-Endpunkt von `laya-mcp serve` (Standard Loopback) |
| `requestTimeoutMs` | `30000` | HTTP-Timeout pro Anfrage in Millisekunden |
| `lifecycle` | `never` | Sidecar-Modus: `never`, `attach` oder `spawn` |
| `spawnCommand` | `laya-mcp serve` | Startbefehl für den Sidecar im Modus `lifecycle: "spawn"` |
| `spawnTimeoutMs` | `20000` | Bereitschafts-Timeout beim Start im Modus `spawn` (ms) |
| `logLevel` | `info` | Protokollierungsstufe (`debug`, `info`, `warn`, `error`) |

## Sicherheitsgrenzen, Berechtigungen & Einschränkungen

- **Deklarierte Fähigkeiten**: `network:egress`, `tools:register`, `subprocess` (`sidecarUrl` standardmäßig auf Loopback `127.0.0.1` beschränkt).
- **Lokal bleibender Zustand**: Im Loopback-Betrieb verlässt `state` nie den Rechner; Remote-Ziele erfordern eigene Transportabsicherung und Authentifizierung.
- **Empirische Grenzen**: `noul`-Fragen benötigen zwingend ein klares `boundary`; `confidence` misst Verteilungskonzentration, nicht absolute Genauigkeit; CPU-Fallback meldet `degraded`; automatische Spracherkennung deckt `en`/`fr`/`de`/`es`/`pt`/`it`/`nl` ab.

## Kompatibilität

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Sidecar Python `>=3.10` + PyTorch (~650 MB) · Lizenz `Apache-2.0`

## Erweiterungen & Fortgeschrittene Nutzung

- Andere Plugins können `ctx.laya` über `ctx.inject(['laya'], ...)` einbinden und Routing von `ctx.laya.health()` abhängig machen.
- Mehrere Fragen zum selben `state` in einem einzigen `laya_ask`-Aufruf bündeln, um Encoding-Aufwand zu sparen.

## FAQ

- **Warum liefert `noul` schlechte Ergebnisse?** Geben Sie immer ein klares `boundary` an; ohne `boundary` fällt die Ausgabe auf nahezu zufällig zurück.
- **Keine Verbindung zu `127.0.0.1:8787`?** Prüfen Sie, ob `laya-mcp serve` läuft, oder nutzen Sie `lifecycle: "spawn"` mit passendem `spawnCommand`.
- **Läuft es ohne GPU?** Ja, per CPU-Fallback; der Status wird dann als `degraded` gemeldet und die Latenz steigt.

## Ökosystem & Interoperabilität

`dsh-laya` gehört zur PerryLink-DSH-Plugin-Familie und liefert lokale typisierte Entscheidungsprimitive für Triage-, Routing- und Review-Plugins. Gesamtkatalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check
```

Lizenz: [Apache-2.0](LICENSE).
