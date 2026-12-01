# Compatibility

Declared compatibility for this plugin, quoted verbatim from `package.json`.
This file keeps no separate version matrix of its own.

## Host (`@deepseek-ai/dsh`) and Node

- `engines.dsh`: `>=0.2.0-0 <0.4.0-0`
- `engines.node`: `^22.19.0 || >=24.0.0`
- `peerDependencies` for DSH packages: none declared.
- Other peers (not DSH releases): `@deepseek-ai/cordis` `^4.0.2`

## Client / host shape

- `dsh.client`: absent → host-only plugin; no browser client bundle.

## Upgrade policy

- Minor follows the host: this plugin minor tracks the DSH minor line it targets.
- Patch = fixes: patch releases fix bugs/docs and never change the declared host ranges.
- Widening or narrowing a host range ships as a plugin minor.

## Verification

- `pnpm install`
- `pnpm run check` — aggregate gate, declared in `package.json`.
- `pnpm test` — `node --test`

## Known limitations

- Manifest declarations only: no DSH release was installed, upgraded or downgraded
  and run against this plugin in this pass.
- No CI matrix tests every release admitted by the declared ranges.
