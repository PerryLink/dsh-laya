# dsh-laya — repository instructions

Read first: this file is the contract for any agent or human editing this repository.
Stable rules only — do not add drifting counts or dated measurements here.

## Layout

Top-level directories: docs/, locale/, scripts/, test/
Key files: package.json, cordis.patch.yml, AGENTS.md, README.md

Source lives under src/ (or the entry declared in package.json exports); tests live under test/ or tests/.

## Commands

Run from the repository root; every command below is declared in package.json.

```
pnpm install --frozen-lockfile
pnpm test
pnpm run check:readmes
```

## Gate

`pnpm run check` runs the test suite, including the real-Cordis + mock-sidecar
mount of `index.js`; `pnpm run check:readmes` gates all five READMEs. Do not
claim a full DSH profile install smoke — none is defined.

## Invariants

- User data and data integrity come first; never trade them for refactors or convenience.
- Every registration goes through an effect that returns a disposer; no dangling timers or listeners.
- Caches are bounded and documented; long-session growth is capped.
- Reuse DSH primitives instead of re-implementing them.
- Invalid input or corrupt data fails loudly with a readable error.

## Language and comments

- Code, identifiers, comments, logs, commit messages and PR text: English.
- Domain rule content, Chinese-language docs and README.zh files may stay in Chinese.
- No repeating comments, no commented-out code; keep only non-obvious rationale.

## Temporary files

Write temporary files only under ./.tmp (gitignored) and delete them after use.

## Release

Tag v0.1.10 and let .github/workflows/publish.yml publish to npm; keep CHANGELOG.md current and set the GitHub Release notes from it.

## Editing this file

Keep this file short and stable. Add rules only when they are verified against this checkout.
Update the Commands section when package.json scripts change.
