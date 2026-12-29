<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-hero-en-dark.webp">
  <img src="docs/assets/dsh-plugin-ready-hero-en-light.webp" width="100%" alt="dsh-plugin-ready : vérifiez le paquet avant installation ; 18 contrôles statiques renvoient pass / warn / fail et un code de sortie">
</picture>

# dsh-plugin-ready

> **Convergence de la chaîne d'outils** : les fonctionnalités de cet outil migrent vers la CLI de développement unifiée **`dshdev`** (`PerryLink/dshdev`) ; la commande cible est `npx dshdev preflight` (déjà disponible). Ce dépôt reste maintenu comme point d'entrée de compatibilité (pas de `npm unpublish`).

**Validez le paquet avant d'installer le plugin : une commande inspecte la surface d'entrée statique de package.json et produit un rapport pass / fail lisible par humain ou par machine.**

`dsh-ready` est une CLI sans dépendance pour les auteurs de plugins DeepSeek Harness. Elle vérifie les métadonnées, le point d'entrée, `dsh.bundle` et ses patchs, `dsh.client`, `engines`, `manifestVersion`, la présence de README/LICENSE et les champs interdits. Elle n'installe pas le plugin et ne démarre pas d'hôte.

[Installation](#démarrage-en-trois-étapes) · [Configuration](#configuration) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [Français](README-fr.md) · [Русский](README-ru.md) · [Español](README-es.md) · [Português](README-pt.md) · [Deutsch](README-de.md) · [日本語](README-ja.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-plugin-ready/test.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/actions/workflows/test.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0-339933?style=flat-square&labelColor=2B3245)](https://nodejs.org/)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-plugin-ready?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-plugin-ready)

```sh
# installation globale : le paquet npm est dsh-plugin-ready, la commande est dsh-ready
npm i -g dsh-plugin-ready
dsh-ready .

# ou exécuter sans installation
npx dsh-plugin-ready .
```

</div>

<sub>Outil communautaire, sans affiliation officielle avec DeepSeek. Dépôt unique : <https://github.com/PerryLink/dsh-plugin-ready> (Gitee est un miroir). Aucune note, aucun classement, aucune certification ni aval.</sub>

<!-- automd:npm-downloads -->
> Téléchargements npm cumulés : **2,433** (2026-11-02 au 2026-12-21, [vérification API officielle](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-plugin-ready) ; métrique officielle npm incluant CI/miroirs/bots)
<!-- /automd:npm-downloads -->

## Ce que c'est

`dsh-ready` découpe la question « l'hôte peut-il reconnaître ce paquet de plugin ? » en 18 contrôles statiques sur `package.json`, les fichiers de patch et README/LICENSE du répertoire cible, chacun noté pass / warn / fail. Par défaut, il se contente de rapporter sans modifier aucun fichier ; `--json` produit un rapport machine avec `schema`, `checks` et `notClaimed`, et `--strict` transforme les avertissements en échecs pour la CI.

Il reste volontairement dans son périmètre : pas d'installation de plugin, pas de lancement de DeepSeek Harness, pas de benchmark, pas d'audit de sécurité et aucune certification. Pour des preuves réelles d'installation hôte, exécutez `dsh-dev test` ou `dsh-test-drive` puis passez la preuve à `entry-validate --host-evidence` ; `--host` appelle uniquement `dsh-clinic --only X` pour le contrat hôte et indique explicitement « pas C3 ».

Le nom du paquet et la commande diffèrent : le paquet npm est `dsh-plugin-ready`, l'exécutable est `dsh-ready` (voir `package.json#bin`). Aucune étape de build : les artefacts publiés sont directement `bin/` et `src/`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-flow-v5-dark.svg">
  <img src="docs/assets/dsh-plugin-ready-flow-v5-light.svg" width="100%" alt="Machine d'état dsh-plugin-ready : entrée → barrière R1 (court-circuit en cas d'échec) → contrôles R2-R18 → verdict ternaire → exit 0 / 2 / 3 ; --host est optionnel, blocked renvoie exit 3">
</picture>

## Démarrage en trois étapes

![Exécution réelle dans un terminal de dsh-plugin-ready](docs/assets/dsh-plugin-ready-demo.gif)

*Capture réelle exécutée sur ce dépôt (2026-11-21).*

1. **Installation** (Node ≥24.9.0 ; zéro dépendance d'exécution) :

   ```sh
   npm i -g dsh-plugin-ready   # installation globale, fournit dsh-ready
   dsh-ready --version

   npx dsh-plugin-ready --version   # exécution sans installation
   ```

2. **Utilisation rapide** (vérifie le répertoire courant par défaut) :

   ```sh
   dsh-ready                          # rapport lisible
   dsh-ready ./my-plugin --json       # JSON machine
   dsh-ready ./my-plugin --json --out ready-report.json
   dsh-ready ./my-plugin --strict     # les avertissements deviennent des échecs
   dsh-ready ./my-plugin --host       # ajoute dsh-clinic X (pas C3)
   ```

3. **Vérifier le résultat et le code de sortie** :

   ```text
   $ dsh-ready ./my-plugin
   dsh-ready 0.2.7
   target: /path/to/my-plugin
   R1 PASS package.json exists and is valid JSON
   ...
   static: pass-with-warnings (16 pass, 1 warn, 0 fail)
   host: not-run (static preflight only; …)
   ```

   Extrait ; utilisez `--json` pour tous les champs. `host` vaut `not-run` par défaut afin qu'un succès statique ne prétende pas avoir testé l'hôte. `$?` : `0` = pass ou pass-with-warnings ; `2` = au moins un fail, un warn sous `--strict`, ou `--host` en fail ; `3` = couche statique à `0` mais `--host` en blocked.

   *Observé dans `src/ready.js:194-231` ; exemple issu d'une fixture valide 16 pass / 1 warn.*

**Désinstallation** : `npm uninstall -g dsh-plugin-ready` (inutile avec `npx`).

## Capacités principales

- **18 contrôles statiques d'entrée** — de `name` / `version` / `description` à `exports["."]`, `dsh.bundle` et ses fichiers patch, la correspondance entre `dsh.client` et `exports["./client"]`, `engines` / `manifestVersion`, la présence de README/LICENSE, ainsi que les champs interdits comme `dsh.grade` / `score` / `rank` / `level`. Un seul fail fait échouer l'ensemble ; un warn ne bloque pas par défaut.
- **Double sortie humain + machine** — affiche par défaut `R<n> PASS|WARN|FAIL` ligne par ligne ; `--json` émet un rapport fixe `schema: "dsh-plugin-ready/1"` avec `checks`, le résumé `static` et le tableau `notClaimed`.
- **Adapté aux portes CI** — uniquement trois codes de sortie (`0` / `2` / `3`) ; `--strict` fait passer les warn à `2`, et `--out` écrit un fichier JSON en parallèle.
- **Contrôle de contrat hôte optionnel** — `--host` invoque `dsh-clinic --only X` s'il est installé, en distinguant `pass` / `blocked` / `fail` ; `blocked` ne compte jamais comme réussi (code `3`) et l'outil n'installe pas clinic à votre place.
- **Lecture seule, zéro dépendance** — n'importe que des modules natifs Node ; n'écrit rien sur disque hors `--out` et ne modifie jamais le `package.json` cible.
- **Limites explicites** — `notClaimed` déclare toujours quatre exclusions : pas d'installation hôte, pas d'audit de sécurité, pas de mesure de performance, pas de certification ni d'aval officiel.

```text
dsh-ready <dir> ──▶ package.json ──▶ R1–R18 ──▶ static: pass | fail ──▶ exit 0 / 2
                                        └── --host ──▶ dsh-clinic X ──▶ pass | blocked | fail
```

## Configuration

`dsh-ready` n'utilise aucun fichier de configuration, aucune variable d'environnement ni état global caché ; tout dépend des arguments CLI et du répertoire cible :

| Option | Défaut | Signification |
|---|---|---|
| `<dir>` | `.` | Répertoire du paquet cible, résolu en chemin absolu via `path.resolve` |
| `--json` | désactivé | Écrit le rapport JSON sur stdout |
| `--out <file>` | non défini | Enregistre le rapport JSON dans un fichier ; stdout reste actif avec `--json` |
| `--strict` | désactivé | Convertit tout warn en échec (exit 2) |
| `--host` | désactivé | Ajoute le contrôle de contrat hôte `dsh-clinic --only X` (pas C3) |
| `-h` / `--help` | — | Affiche l'aide et quitte avec 0 |
| `-v` / `--version` | — | Affiche uniquement la version |

<details>
<summary>Liste complète des contrôles (R1–R18), codes de sortie et champs du rapport</summary>

### Contrôles

| ID | Gravité | Vérification |
|---|---|---|
| R1 | fail | `package.json` existe et contient du JSON valide |
| R2 | fail | `name` est une chaîne non vide |
| R3 | fail | `version` est un semver valide |
| R4 | warn | `description` non vide |
| R5 | warn | `license` non vide (profil de conformité, non bloquant) |
| R6 | fail | Au moins un point d'entrée parmi `exports["."]` ou `main` |
| R7 | fail | `dsh.bundle` est un objet (un paquet purement client n'est pas installable) |
| R8 | fail/warn | `dsh.bundle.patch` est une chaîne ou un tableau de chaînes, le fichier existe et n'est pas vide |
| R9 | fail/warn | Si `dsh.client` est déclaré, `exports["./client"]` et son fichier cible doivent exister ; `platform` manquant donne un warn |
| R10 | warn | `engines.dsh` présent (profil de compatibilité) |
| R11 | warn | `engines.node` présent |
| R12 | warn | `dsh.manifestVersion` égal à `1` |
| R13 | warn | `repository` présent |
| R14 | warn | `README.md` présent |
| R15 | warn | `LICENSE` présent |
| R16 | fail | Interdit `dsh.grade` / `dsh.score` / `dsh.rank` / `dsh.level` |
| R17 | warn | Si `dsh.standards.entry.status` s'auto-déclare différent de `not-run`, avertit sans vérifier |
| R18 | warn/pass | Warn si `engines.dsh` et `peerDependencies["@deepseek-ai/dsh"]` divergent ; pass dès qu'au moins un est présent et cohérent |

### Codes de sortie

| Code | Condition |
|---|---|
| `0` | Couche statique pass ou pass-with-warnings sans escalade via `--strict` / `--host` |
| `2` | Un fail ; ou un warn sous `--strict` ; ou `--host` en fail |
| `3` | Couche statique à `0`, mais `--host` en blocked (clinic absent ou groupe X incomplet) |

### Champs du rapport

| Champ | Signification |
|---|---|
| `schema` | Toujours `dsh-plugin-ready/1` |
| `tool` / `version` | Nom de l'outil et version exécutée |
| `generatedAt` | Horodatage ISO ; change à chaque exécution |
| `target` | Chemin absolu résolu de la cible |
| `package` | `name` / `version` du paquet cible ; `null` si `package.json` illisible |
| `static.status` | `pass` / `pass-with-warnings` / `fail` |
| `static.checks[]` | Entrées `{ id, status, detail }` |
| `host.status` | `not-run` par défaut ; `pass` / `blocked` / `fail` avec `--host` |
| `host.reason` | Raison lisible ; inclut `command` / `groups` avec `--host` |
| `notClaimed[]` | Les quatre exclusions fixes |

</details>

## FAQ

<details>
<summary>Quel est le lien avec une véritable installation de plugin ?</summary>

Aucun. Cet outil n'installe rien, ne parse pas les patchs de profil et ne démarre pas DSH : il ne lit que les fichiers statiques du répertoire cible. Pour obtenir une preuve réelle d'installation hôte, utilisez `dsh-dev test` ou `dsh-test-drive`, puis transmettez le résultat à `entry-validate --host-evidence`.

</details>

<details>
<summary>Pourquoi --host renvoie-t-il blocked avec le code de sortie 3 ?</summary>

Deux causes fréquentes : `dsh-clinic` est introuvable dans le PATH (`npm i -g dsh-clinic`), ou le groupe X de clinic ne s'est pas exécuté entièrement / n'a pas produit de JSON. `blocked` n'est pas un succès, d'où le code distinct `3` ; l'outil n'installe jamais clinic automatiquement.

</details>

<details>
<summary>Un pass statique signifie-t-il que le plugin est prêt à être publié ou approuvé officiellement ?</summary>

Non. L'outil ne note, ne classe et ne certifie rien, et `notClaimed` le rappelle explicitement. Il vérifie uniquement si la surface d'entrée statique lue en premier par l'hôte est complète. Sécurité, performances, comportement d'exécution et conformité de licence sortent de son périmètre.

</details>

<details>
<summary>Va-t-il modifier mon package.json ou corriger les erreurs automatiquement ?</summary>

Non. Le contrôle est strictement en lecture seule ; la seule écriture disque éventuelle est le fichier passé à `--out`. Il n'y a ni `--fix`, ni `init`, ni patch suggéré.

</details>

<details>
<summary>Pourquoi l'exécution sur ce propre dépôt renvoie-t-elle R7 FAIL ?</summary>

Parce que ce dépôt est un paquet CLI et non un plugin DSH : il n'a pas de champ `dsh.bundle`. R7 cible exclusivement les paquets de plugins.

</details>

<details>
<summary>Le rapport peut-il être utilisé directement dans des tests de snapshot ?</summary>

`generatedAt` varie à chaque exécution et doit être retiré avant comparaison octet par octet ; l'ordre de `checks` pouvant évoluer, indexez-le par `id` plutôt que par position.

</details>

## Limites connues

- **Pré-vérification statique uniquement.** Pas d'installation, pas d'hôte, pas d'exécution de code ; `host` vaut `not-run` par défaut.
- **`--host` dépend de clinic externe.** Sans `dsh-clinic` ou si le groupe X est incomplet, renvoie `blocked` (exit 3) sans installation automatique.
- **`--host` n'est pas C3.** X vérifie le contrat hôte ; C3 exige une preuve d'installation réelle via `dsh-dev test` / `dsh-test-drive` puis `entry-validate --host-evidence`.
- **Pass statique ≠ audit, certification ou note.** Comportement à l'exécution, sécurité, performances et conformité de licence ne sont pas évalués.
- **R17 avertit sans vérifier.** L'outil ne vérifie pas la véracité d'un `dsh.standards.entry.status` auto-déclaré.
- **Uniquement pour les plugins DSH.** Un paquet npm ordinaire sans `dsh.bundle` échoue sur R7.
- **Lecture seule, sans correction.** Pas de `--fix`, aucun changement sur le `package.json` cible.
- **Sortie non déterministe octet par octet.** `generatedAt` change à chaque exécution.

## Développement

```sh
npm install                          # aucune dépendance d'exécution ; Node >=24.9.0
npm test                             # node --test test/*.test.js
node bin/dsh-ready.js . --json       # exécuter la CLI locale directement
python scripts/gen-readme-assets.py  # régénérer hero webp et diagramme SVG (Python + Pillow)
```

| Chemin | Rôle |
|---|---|
| `bin/dsh-ready.js` | Point d'entrée CLI, transmet les arguments à `main()` dans `src/ready.js` |
| `src/ready.js` | `parse` / `check` / `report` / `runHost` / `main` ; contient R1–R18 |
| `test/ready.test.js` | Tests pour les contrôles statiques, `--strict` et R18 |
| `test/host.test.js` | Tests pour `--host` avec un faux `dsh-clinic` |
| `scripts/gen-readme-assets.py` | Génère les hero webp et les SVG de flux |
| `docs/assets/` | Fichiers générés : `dsh-plugin-ready-hero-{zh,en}-{light,dark}.webp`, `dsh-plugin-ready-flow-v5-{light,dark}.svg` |
| `.github/workflows/test.yml` | Exécute `npm test` sur push / PR (matrice Node 20 / 24) |
| `.github/workflows/release.yml` | Déclenchement manuel, `npm publish --provenance` |

Les tests utilisent `new URL(...).pathname` et simulent un script POSIX `dsh-clinic` ; ils échouent localement sous Windows et s'exécutent en CI sur `ubuntu-latest`.

## Famille et remerciements

Ce projet fait partie de la famille d'outils DeepSeek Harness maintenue par [PerryLink](https://github.com/PerryLink) (tous sous Apache-2.0), aux côtés notamment de [dsh-mask](https://github.com/PerryLink/dsh-mask) (masquage PII à la frontière du modèle) et [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) (preuves réelles d'installation hôte).

Si cet outil vous évite un tour de débogage d'installation, **laissez une étoile** : cela n'active aucune option mais aide le prochain auteur de plugin à le trouver.

- [@PerryLink](https://github.com/PerryLink) — créateur et mainteneur : matrice R1–R18, pont `--host`, documentation multilingue.
- [dsh-clinic](https://www.npmjs.com/package/dsh-clinic) — vérificateur de contrat hôte appelé par `--host`.
- [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) / `dsh-dev test` — source de preuves réelles d'installation hôte.

## License

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-plugin-ready contributors

<p align="center"><sub>Apache-2.0 · Outil CLI communautaire, sans affiliation officielle avec DeepSeek.</sub></p>
