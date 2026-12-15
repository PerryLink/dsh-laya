# Compatibility

Declared compatibility for this plugin, quoted verbatim from `package.json`.
This file keeps no separate version matrix of its own.

## Host (`@deepseek-ai/dsh`) and Node

- `engines.dsh`: `>=0.2.0-0 <0.4.0-0 || >=0.2.3-0 <0.3.0-0`
- `engines.node`: `^22.19.0 || >=24.0.0`
- `peerDependencies` for DSH packages: `@deepseek-ai/dsh-tools`
  `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0 || >=0.1.7-0 <0.2.0 || >=0.2.0-0 <0.4.0-0 || >=0.2.1-0 <0.4.0-0 || >=0.2.2-0 <0.4.0-0 || >=0.2.3-0 <0.4.0-0 || >=0.3.0-0 <0.4.0-0` (imported directly by `index.js`).
- Other peers (not DSH releases): `@deepseek-ai/cordis` `^4.0.2 || ~4.2.0-alpha.3`

## Client / host shape

- `dsh.client`: absent → host-only plugin; no browser client bundle.

## Upgrade policy

- Minor follows the host: this plugin minor tracks the DSH minor line it targets.
- Patch = fixes: patch releases fix bugs/docs and never change the declared host ranges.
- Widening or narrowing a host range ships as a plugin minor.

## Verification

- `pnpm install --frozen-lockfile`
- `pnpm run check` — aggregate gate, declared in `package.json`.
- `pnpm test` — `node --test`, including the real-Cordis + mock-sidecar mount
  of `index.js` (`test/index.test.js`).
- `pnpm run check:readmes` — all five READMEs share structure and config keys.

## Known limitations

- Manifest declarations plus a real Cordis/tool-registry mount; no complete DSH
  profile install was run against this plugin in this pass.
- No CI matrix tests every release admitted by the declared ranges.
