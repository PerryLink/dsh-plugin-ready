# Changelog

## [Unreleased]

## 0.2.9 - 2026-12-29

- feat(check): extend R26 to flag removed `session/page` RPC usage, `ChatSnapshot.legacy`, and dependencies on public npm `cordis` (use vendored `@deepseek-ai/cordis` 4.3.0).
- chore: canonicalize the README language filenames to `README-<lang>.md` and update package files/links.

## 0.2.8 - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## 0.2.7 - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## 0.2.6 - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## 0.2.5 - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## 0.2.4 - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## 0.2.3 (2026-11-03)
- Require Node >=24.9.0 to match DeepSeek Harness 0.2.2-alpha.3.

## 0.2.2 (2026-11-02)
- R18: `engines.dsh` is the install-time carrier; peer is fallback.

## 0.2.1
- `--host` runs `dsh-clinic --only X`; blocked is not a pass.

## 0.2.0
- Static ENTRY preflight; C3 not-run.

## 0.1.0
- Initial release.
