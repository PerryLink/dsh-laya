# Changelog

## [Unreleased]

## [0.1.27] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.26] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.25] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.24] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.23] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.22] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.1.21] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.20] - 2026-12-15

### Fixed

- Docs/assets: refresh the hero and flow-v5 diagrams to v0.1.20 and update the five README current-version lines; the asset generator now reads package.json. No API change.

## [0.1.19] - 2026-12-15

### Fixed

- CI: remove the hard-coded pnpm version from `pnpm/action-setup@v4` in `.github/workflows/ci.yml`; the action now reads `packageManager` (`pnpm@11.28.5`) from `package.json`, so matrix jobs no longer fail with `Multiple versions of pnpm specified`. Release bump 0.1.19; README current-version lines updated. No API change.

## [0.1.18] - 2026-12-15

### Fixed

- Audit follow-ups: logLevel validation, executable PATH check, documentation and compatibility statements aligned with the DSH 0.3.x line.
- Docs: the five README version lines now match `package.json` (0.1.16). The Spanish, Portuguese and Hindi lines still declared the `v0.1.11` release tag and a not-yet-published fix, the Chinese and English lines named `v0.1.11` as the release tag while package.json was at 0.1.16; all five now state the current version and drop the stale tag/publication claims.
- The README sync gate no longer hard-codes `'0.1.11'`: it reads `version` from `package.json`, so the required snippet tracks the package instead of pinning a stale tag. Docs only, no package bump.

## [0.1.17] - 2026-12-13

### Changed

- Images: add a **real DSH Web UI screenshot** of the installed plugin — the Plugins → Installed detail page captured from an isolated `DSH_HOME` (`dsh plugin --profile web add`, then `dsh web`), showing the name, version and the `1 total · 1 running` component status; the plugin row mounts and reports Running without the Python sidecar (the model-backed tools were not exercised, and no tool output is faked). All five READMEs link `docs/assets/dsh-laya-plugins-card-2026-12-13.png`; the existing demo image keeps its illustrative-mockup label. `capture.json` and `screenshots.json` are added and record the real capture (command, selectors, assertions, SHA-256, blocked surfaces). No code/API change.

## [0.1.16] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.15] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.14] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.13] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.12] - 2026-12-09

### Fixed

- **Compatibility documentation now matches `package.json`.** All five READMEs
  and `docs/compatibility.md` state the actual `engines.dsh`
  (`>=0.2.0-0 <0.4.0-0 || >=0.2.3-0 <0.3.0-0`) and the `dsh-v0.2.3-alpha.4`
  verification instead of the stale `>=0.1.8 <0.3.0` claim; the DSH badge now
  reads `>=0.2 <0.4`.
- **Release-chain claims.** The READMEs no longer call 0.1.9 or 0.1.8 the
  current version. They name the repository tag `v0.1.11`, state that the next
  patch (this release, 0.1.12) is not published yet, and note that npm latest
  may still serve 0.1.10.
- **Sidecar prerequisites and attribution.** The quickstart now states Python
  >= 3.10, PyTorch, the first-run ~650 MB checkpoint download, and the busy
  127.0.0.1:8787 port before `pip install "laya-mcp[mcp]"`. The PyPI `laya-mcp`
  package is attributed to its actual author (PerryLink), separate from the
  upstream Laya model weights (Convai Innovations / NandhaKishorM).

### Added

- **A real mount test for the entry point.** `test/index.test.js` mounts
  `index.js` on a real Cordis context, the real system-prompt and tool-registry
  chain, and a loopback mock sidecar; it asserts the `laya` service and both
  tools are registered, executes `/ask` and `/plan`, pins
  `sidecar_unreachable` with no sidecar, and checks disposal unregisters
  everything. CI installs dependencies and runs it.
- **The README sync gate covers all five languages** (it previously checked only
  `README.md` and `README-en.md`) and rejects the stale 0.1.8/0.1.9 version
  claims and a missing `engines.dsh` range.
- **`@deepseek-ai/dsh-tools` is declared as a peer.** `index.js` imports it
  directly; a bare profile previously failed with `ERR_MODULE_NOT_FOUND`.

## [0.1.11] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.9] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.8] - 2026-11-22


## [0.1.7] - 2026-11-22


## [0.1.6] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## 0.1.5

- Declare `engines.dsh` (`>=0.1.7-alpha.1 <0.3.0`), so the host's compatibility check accepts the plugin on DSH 0.2.x prereleases.
