<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-hero-en-dark.webp">
  <img src="docs/assets/dsh-plugin-ready-hero-en-light.webp" width="100%" alt="dsh-plugin-ready: Paket vor der Installation prüfen; 18 statische Prüfungen liefern pass / warn / fail und einen Exit-Code">
</picture>

# dsh-plugin-ready

> **Hinweis zur Toolchain-Konvergenz**: Die Funktionen dieses Tools werden in die einheitliche Entwickler-CLI **`dshdev`** (`PerryLink/dshdev`) überführt; der Zielbefehl ist `npx dshdev preflight` (bereits verfügbar). Dieses Repository bleibt als historischer Kompatibilitätseinstieg erhalten (kein `npm unpublish`).

**Paket vor der Plugin-Installation prüfen: Ein Befehl scannt die statische Einstiegsoberfläche von package.json und liefert einen menschen- oder maschinenlesbaren pass / fail-Bericht.**

`dsh-ready` ist eine abhängigkeitsfreie CLI für DeepSeek-Harness-Plugin-Autoren. Sie prüft Metadaten, Einstiegspunkt, `dsh.bundle` samt Patch, `dsh.client`, `engines`, `manifestVersion`, README/LICENSE und verbotene Felder. Sie installiert das Plugin nicht und startet keinen Host.

[Installation](#in-drei-schritten-startklar) · [Konfiguration](#konfiguration) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [Français](README-fr.md) · [Русский](README-ru.md) · [Español](README-es.md) · [Português](README-pt.md) · [Deutsch](README-de.md) · [日本語](README-ja.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-plugin-ready/test.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/actions/workflows/test.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0-339933?style=flat-square&labelColor=2B3245)](https://nodejs.org/)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-plugin-ready?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-plugin-ready)

```sh
# globale Installation: das npm-Paket heißt dsh-plugin-ready, der Befehl dsh-ready
npm i -g dsh-plugin-ready
dsh-ready .

# oder ohne Installation direkt ausführen
npx dsh-plugin-ready .
```

</div>

<sub>Community-Tool ohne offizielle Verbindung zu DeepSeek. Einziges Repository: <https://github.com/PerryLink/dsh-plugin-ready> (Gitee ist ein Mirror). Keine Bewertung, kein Ranking, keine Zertifizierung oder offizielle Empfehlung.</sub>

<!-- automd:npm-downloads -->
> Kumulierte npm-Downloads: **2,433** (2026-11-02 bis 2026-12-21, [offizielle API-Prüfung](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-plugin-ready); offizielle npm-Zählung inkl. CI/Mirrors/Bots)
<!-- /automd:npm-downloads -->

## Was es ist

`dsh-ready` zerlegt die Frage „Kann der Host dieses Plugin-Paket erkennen?“ in 18 statische Prüfungen auf `package.json`, Patch-Dateien und README/LICENSE im Zielverzeichnis mit je einem pass / warn / fail-Urteil. Standardmäßig wird nur berichtet und nichts geändert; `--json` liefert einen maschinenlesbaren Bericht mit `schema`, `checks` und `notClaimed`, `--strict` wertet Warnungen für CI als Fehler.

Es bleibt bewusst in seinen Grenzen: keine Plugin-Installation, kein Start von DeepSeek Harness, kein Performance-Test, kein Sicherheitsaudit und keine Zertifizierung. Für echte Host-Installationsnachweise nutze `dsh-dev test` oder `dsh-test-drive` und übergib den Nachweis an `entry-validate --host-evidence`; `--host` ruft lediglich `dsh-clinic --only X` für die Host-Vertragsprüfung auf und vermerkt ausdrücklich „kein C3“.

Paketname und Befehl unterscheiden sich: Das npm-Paket heißt `dsh-plugin-ready`, die ausführbare Datei `dsh-ready` (siehe `package.json#bin`). Es gibt keinen Build-Schritt; veröffentlicht werden direkt `bin/` und `src/`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-flow-v5-dark.svg">
  <img src="docs/assets/dsh-plugin-ready-flow-v5-light.svg" width="100%" alt="dsh-plugin-ready Zustandsautomat: Einstieg → R1-Gate (Abbruch bei Fehler) → Prüfungen R2-R18 → Dreistufenurteil → exit 0 / 2 / 3; --host ist optional, blocked ergibt exit 3">
</picture>

## In drei Schritten startklar

![Echter Terminallauf von dsh-plugin-ready](docs/assets/dsh-plugin-ready-demo.gif)

*Aufzeichnung eines realen Laufs in diesem Repository (2026-11-21).*

1. **Installation** (Node ≥24.9.0; null Laufzeitabhängigkeiten):

   ```sh
   npm i -g dsh-plugin-ready   # globale Installation, stellt dsh-ready bereit
   dsh-ready --version

   npx dsh-plugin-ready --version   # ohne Installation ausführen
   ```

2. **Schnellstart** (prüft standardmäßig das aktuelle Verzeichnis):

   ```sh
   dsh-ready                          # menschenlesbarer Bericht
   dsh-ready ./my-plugin --json       # maschinenlesbares JSON
   dsh-ready ./my-plugin --json --out ready-report.json
   dsh-ready ./my-plugin --strict     # Warnungen als Fehler werten
   dsh-ready ./my-plugin --host       # dsh-clinic X anhängen (kein C3)
   ```

3. **Ergebnis und Exit-Code prüfen**:

   ```text
   $ dsh-ready ./my-plugin
   dsh-ready 0.2.7
   target: /path/to/my-plugin
   R1 PASS package.json exists and is valid JSON
   ...
   static: pass-with-warnings (16 pass, 1 warn, 0 fail)
   host: not-run (static preflight only; …)
   ```

   Auszug; vollständige Felder über `--json`. `host` ist standardmäßig `not-run`, sodass ein statisches Pass keinen Host-Test vortäuscht. `$?`: `0` = pass oder pass-with-warnings; `2` = mindestens ein fail, ein warn unter `--strict` oder `--host` mit fail; `3` = statische Ebene ergäbe `0`, aber `--host` ist blocked.

   *Beobachtet in `src/ready.js:194-231`; Beispiel aus einer gültigen Fixture mit 16 pass / 1 warn.*

**Deinstallation**: `npm uninstall -g dsh-plugin-ready` (bei `npx` nicht nötig).

## Kernfunktionen

- **18 statische Einstiegsprüfungen** — von `name` / `version` / `description` über `exports["."]`, `dsh.bundle` und Patch-Dateien, die Zuordnung von `dsh.client` und `exports["./client"]`, `engines` / `manifestVersion`, README/LICENSE bis hin zu verbotenen Feldern wie `dsh.grade` / `score` / `rank` / `level`. Ein einzelnes fail lässt das Gesamtergebnis scheitern; warn blockiert standardmäßig nicht.
- **Text- und JSON-Ausgabe** — druckt standardmäßig zeilenweise `R<n> PASS|WARN|FAIL`; `--json` erzeugt einen Bericht mit festem `schema: "dsh-plugin-ready/1"`, `checks`, `static`-Zusammenfassung und `notClaimed`-Array.
- **CI-Gate-freundlich** — nur drei Exit-Codes (`0` / `2` / `3`); `--strict` stuft warn auf `2` hoch, `--out` schreibt zusätzlich eine JSON-Datei.
- **Optionale Host-Vertragsprüfung** — `--host` ruft ein installiertes `dsh-clinic --only X` auf und unterscheidet `pass` / `blocked` / `fail`; `blocked` gilt ausdrücklich nicht als bestanden (Exit-Code `3`), und clinic wird nicht automatisch nachinstalliert.
- **Nur lesend, null Abhängigkeiten** — importiert ausschließlich integrierte Node-Module; schreibt nichts außer `--out` und verändert keine Zieldatei.
- **Ehrliche Grenzen** — `notClaimed` nennt fest vier Ausschlüsse: keine Host-Installation, kein Sicherheitsaudit, keine Leistungsmessung, keine Zertifizierung oder offizielle Empfehlung.

```text
dsh-ready <dir> ──▶ package.json ──▶ R1–R18 ──▶ static: pass | fail ──▶ exit 0 / 2
                                        └── --host ──▶ dsh-clinic X ──▶ pass | blocked | fail
```

## Konfiguration

`dsh-ready` kennt keine Konfigurationsdateien, keine Umgebungsvariablen und keinen versteckten globalen Zustand; alles ergibt sich aus CLI-Argumenten und Zielverzeichnis:

| Parameter | Standard | Bedeutung |
|---|---|---|
| `<dir>` | `.` | Zielverzeichnis des Plugin-Pakets, intern via `path.resolve` absolut aufgelöst |
| `--json` | aus | Maschinenlesbaren JSON-Bericht auf stdout ausgeben |
| `--out <file>` | nicht gesetzt | JSON-Bericht in Datei schreiben; zusammen mit `--json` wird weiterhin auf stdout ausgegeben |
| `--strict` | aus | Jedes warn als Fehler werten (exit 2) |
| `--host` | aus | Host-Vertragsprüfung `dsh-clinic --only X` anhängen (kein C3) |
| `-h` / `--help` | — | Hilfe anzeigen und mit 0 beenden |
| `-v` / `--version` | — | Nur die Versionsnummer ausgeben |

<details>
<summary>Alle Prüfungen (R1–R18), Exit-Codes und Berichtsfelder</summary>

### Prüfungen

| ID | Stufe | Prüfgegenstand |
|---|---|---|
| R1 | fail | `package.json` existiert und ist gültiges JSON |
| R2 | fail | `name` ist eine nicht-leere Zeichenkette |
| R3 | fail | `version` ist gültiges Semver |
| R4 | warn | `description` nicht leer |
| R5 | warn | `license` nicht leer (Compliance-Profil, kein harter Einstiegsfehler) |
| R6 | fail | Mindestens ein Einstiegspunkt über `exports["."]` oder `main` |
| R7 | fail | `dsh.bundle` ist ein Objekt (reine Client-Pakete gelten nicht als installierbar) |
| R8 | fail/warn | `dsh.bundle.patch` ist String oder String-Array, Datei existiert und ist nicht leer |
| R9 | fail/warn | Bei `dsh.client` müssen `exports["./client"]` und Zieldatei existieren; fehlendes `platform` gibt nur warn |
| R10 | warn | `engines.dsh` vorhanden (Kompatibilitätsprofil) |
| R11 | warn | `engines.node` vorhanden |
| R12 | warn | `dsh.manifestVersion` ist `1` |
| R13 | warn | `repository` vorhanden |
| R14 | warn | `README.md` vorhanden |
| R15 | warn | `LICENSE` vorhanden |
| R16 | fail | Verbietet `dsh.grade` / `dsh.score` / `dsh.rank` / `dsh.level` |
| R17 | warn | Meldet ein selbst deklariertes `dsh.standards.entry.status` ungleich `not-run` nur als Hinweis ohne Prüfung |
| R18 | warn/pass | Warn bei Abweichung zwischen `engines.dsh` und `peerDependencies["@deepseek-ai/dsh"]`; pass bei konsistenter Angabe |

### Exit-Codes

| Exit-Code | Wann er auftritt |
|---|---|
| `0` | Statische Ebene pass oder pass-with-warnings ohne Hochstufung durch `--strict` / `--host` |
| `2` | Mindestens ein fail; oder warn unter `--strict`; oder `--host` mit fail |
| `3` | Statische Ebene ergäbe `0`, aber `--host` ist blocked (clinic fehlt oder Gruppe X unvollständig) |

### Berichtsfelder

| Feld | Bedeutung |
|---|---|
| `schema` | Fest `dsh-plugin-ready/1` |
| `tool` / `version` | Toolname und ausgeführte Version |
| `generatedAt` | ISO-Zeitstempel; ändert sich bei jedem Lauf |
| `target` | Aufgelöster absoluter Zielpfad |
| `package` | `name` / `version` des Zielpakets; `null` bei unlesbarer `package.json` |
| `static.status` | `pass` / `pass-with-warnings` / `fail` |
| `static.checks[]` | Einträge `{ id, status, detail }` |
| `host.status` | Standard `not-run`; mit `--host`: `pass` / `blocked` / `fail` |
| `host.reason` | Menschenlesbarer Grund; mit `--host` zusätzlich `command` / `groups` |
| `notClaimed[]` | Die vier festen Ausschlusserklärungen |

</details>

## FAQ

<details>
<summary>Wie hängt das Tool mit einer echten Plugin-Installation zusammen?</summary>

Gar nicht. Es führt keine Installation aus, parst keinen Profile-Patch und startet kein DSH – es liest nur statische Dateien im Zielverzeichnis. Für echte Host-Installationsnachweise nutze `dsh-dev test` oder `dsh-test-drive` und übergib das Ergebnis an `entry-validate --host-evidence`.

</details>

<details>
<summary>Warum liefert --host blocked und Exit-Code 3?</summary>

Zwei häufige Ursachen: `dsh-clinic` ist nicht im PATH (`npm i -g dsh-clinic`), oder Gruppe X von clinic lief nicht vollständig / gab kein JSON aus. `blocked` ist ausdrücklich kein pass und erhält daher Exit-Code `3`; clinic wird nicht automatisch installiert.

</details>

<details>
<summary>Bedeutet statisches pass, dass das Plugin veröffentlichungsreif oder offiziell anerkannt ist?</summary>

Nein. Das Tool bewertet, rankt und zertifiziert nicht; `notClaimed` listet dies ausdrücklich auf. Es prüft nur, ob die zuerst vom Host gelesene statische Einstiegsoberfläche vollständig ist. Sicherheit, Performance, Laufzeitverhalten und Lizenz-Compliance liegen außerhalb seines Umfangs.

</details>

<details>
<summary>Ändert das Tool meine package.json oder repariert es Probleme?</summary>

Nein. Die gesamte Prüfung ist schreibgeschützt; die einzige Datei, die geschrieben wird, ist eine mit `--out` angegebene Berichtsdatei. Es gibt kein `--fix`, kein `init` und keine Patch-Vorschläge.

</details>

<details>
<summary>Warum ergibt ein Lauf auf diesem Repository selbst R7 FAIL?</summary>

Weil dieses Repository selbst ein CLI-Paket und kein DSH-Plugin ist – es besitzt kein `dsh.bundle`. R7 gilt nur für Plugin-Pakete.

</details>

<details>
<summary>Eignet sich der Bericht direkt für Snapshot-Tests?</summary>

`generatedAt` ändert sich bei jedem Lauf und muss vor einem Byte-Vergleich entfernt werden; die Reihenfolge in `checks` kann sich über Versionen ändern, daher besser per `id` mappen.

</details>

## Bekannte Einschränkungen

- **Nur statischer Preflight.** Keine Installation, kein Host-Start, keine Codeausführung; `host` ist standardmäßig `not-run`.
- **`--host` hängt vom externen clinic ab.** Ohne `dsh-clinic` oder bei unvollständiger Gruppe X erfolgt `blocked` (exit 3) ohne automatische Nachinstallation.
- **`--host` ist kein C3.** X prüft den Host-Vertrag; C3 benötigt echte Installationsnachweise über `dsh-dev test` / `dsh-test-drive` und `entry-validate --host-evidence`.
- **Statisches pass ≠ Audit, Zertifizierung oder Bewertung.** Laufzeitverhalten, Sicherheit, Performance und Lizenz-Compliance werden nicht geprüft.
- **R17 weist nur hin, verifiziert aber nicht.** Selbst angegebene Werte in `dsh.standards.entry.status` werden nicht auf Wahrheitsgehalt geprüft.
- **Nur für DSH-Plugin-Pakete.** Gewöhnliche npm-Pakete ohne `dsh.bundle` scheitern an R7.
- **Nur lesend, keine Reparatur.** Kein `--fix`, keine Änderung an der Ziel-`package.json`.
- **Nicht byte-identisch zwischen Läufen.** `generatedAt` ändert sich jedes Mal.

## Entwicklung

```sh
npm install                          # keine Laufzeitabhängigkeiten; Node >=24.9.0
npm test                             # node --test test/*.test.js
node bin/dsh-ready.js . --json       # lokale CLI direkt ausführen
python scripts/gen-readme-assets.py  # Hero-WebP und Flussdiagramm-SVG neu erzeugen (Python + Pillow)
```

| Pfad | Aufgabe |
|---|---|
| `bin/dsh-ready.js` | CLI-Einstieg, reicht Argumente an `main()` in `src/ready.js` weiter |
| `src/ready.js` | `parse` / `check` / `report` / `runHost` / `main`; enthält R1–R18 |
| `test/ready.test.js` | Tests für statische Prüfungen, `--strict` und R18 |
| `test/host.test.js` | Tests für `--host` mit simuliertem `dsh-clinic` |
| `scripts/gen-readme-assets.py` | Erzeugt Hero-WebP und Flussdiagramm-SVG reproduzierbar |
| `docs/assets/` | Generierte Assets: `dsh-plugin-ready-hero-{zh,en}-{light,dark}.webp`, `dsh-plugin-ready-flow-v5-{light,dark}.svg` |
| `.github/workflows/test.yml` | Führt `npm test` bei Push / PR aus (Node-20/24-Matrix) |
| `.github/workflows/release.yml` | Manuell ausgelöst, `npm publish --provenance` |

Die Tests nutzen `new URL(...).pathname` und ein gefälschtes POSIX-Skript `dsh-clinic`; lokal unter Windows schlagen sie fehl, die CI läuft auf `ubuntu-latest`.

## Familie & Danksagung

Dieses Projekt gehört zur von [PerryLink](https://github.com/PerryLink) gepflegten DeepSeek-Harness-Toolfamilie (alle unter Apache-2.0), zusammen mit Tools wie [dsh-mask](https://github.com/PerryLink/dsh-mask) (PII-Maskierung an der Modellgrenze) und [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) (echte Host-Installationsnachweise).

Wenn dir dieses Tool eine Runde Installations-Debugging erspart hat, **vergib gern einen Star** – es schaltet nichts frei, hilft aber dem nächsten Plugin-Autor beim Finden.

- [@PerryLink](https://github.com/PerryLink) — Ersteller und Maintainer: Prüfmatrix R1–R18, `--host`-Vertragsbrücke, mehrsprachige Dokumentation.
- [dsh-clinic](https://www.npmjs.com/package/dsh-clinic) — der von `--host` aufgerufene Host-Vertragsprüfer.
- [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) / `dsh-dev test` — Quelle für echte Host-Installationsnachweise.

## License

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-plugin-ready contributors

<p align="center"><sub>Apache-2.0 · Community-CLI-Tool ohne offizielle Verbindung zu DeepSeek.</sub></p>
