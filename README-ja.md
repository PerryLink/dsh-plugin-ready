<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-hero-en-dark.webp">
  <img src="docs/assets/dsh-plugin-ready-hero-en-light.webp" width="100%" alt="dsh-plugin-ready：インストール前にパッケージを事前検証。18 項目の静的チェックで pass / warn / fail と終了コードを出力">
</picture>

# dsh-plugin-ready

> **ツールチェーン統合のお知らせ**：本ツールの機能は統合開発 CLI **`dshdev`**（`PerryLink/dshdev`）へ移行中です。移行先コマンドは `npx dshdev preflight`（すでに利用可能）です。本リポジトリは互換エントリとして維持されます（`npm unpublish` は行いません）。

**プラグインを入れる前にパッケージ検証：1 コマンドで package.json の静的エントリ面を走査し、人間向けまたは機械可読の pass / fail レポートを出力します。**

`dsh-ready` は DeepSeek Harness プラグイン作者向けのゼロ依存 CLI です。メタデータ、エントリポイント、`dsh.bundle` と patch、`dsh.client`、`engines`、`manifestVersion`、README/LICENSE の有無、禁止フィールドを検査します。プラグインのインストールやホスト起動は行いません。

[インストール](#3ステップで開始) · [設定](#設定) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [Français](README-fr.md) · [Русский](README-ru.md) · [Español](README-es.md) · [Português](README-pt.md) · [Deutsch](README-de.md) · [日本語](README-ja.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-plugin-ready/test.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/actions/workflows/test.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0-339933?style=flat-square&labelColor=2B3245)](https://nodejs.org/)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-plugin-ready?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-plugin-ready)

```sh
# グローバルインストール：npm パッケージ名は dsh-plugin-ready、コマンド名は dsh-ready
npm i -g dsh-plugin-ready
dsh-ready .

# インストールせずに実行
npx dsh-plugin-ready .
```

</div>

<sub>コミュニティ製ツールであり DeepSeek 公式とは無関係です。正規リポジトリ：<https://github.com/PerryLink/dsh-plugin-ready>（Gitee はミラー）。採点・順位付け・認定・公式保証は行いません。</sub>

<!-- automd:npm-downloads -->
> npm 累計ダウンロード数：**2,433**（2026-11-02 ～ 2026-12-21、[公式 API で確認](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-plugin-ready)；CI・ミラー・ボットを含む npm 公式集計）
<!-- /automd:npm-downloads -->

## 概要

`dsh-ready` は「このプラグインパッケージをホストが認識できるか」を 18 項目の静的チェックに分解し、対象ディレクトリの `package.json`・patch ファイル・README/LICENSE に対して pass / warn / fail を判定します。既定では報告のみで一切変更しません。`--json` で `schema`・`checks`・`notClaimed` を含む機械可読レポートを出力し、`--strict` で警告も失敗扱いにできるため CI に組み込みやすい設計です。

意図的に境界を守っています。プラグインのインストール、DeepSeek Harness の起動、性能計測、セキュリティ監査、認定はいずれも行いません。実ホストでのインストール証跡が必要な場合は `dsh-dev test` または `dsh-test-drive` を実行し、`entry-validate --host-evidence` へ渡してください。`--host` は `dsh-clinic --only X` によるホスト契約チェックのみを呼び出し、「C3 ではない」と明示します。

パッケージ名とコマンド名は異なります。npm パッケージは `dsh-plugin-ready`、実行コマンドは `dsh-ready` です（`package.json#bin` 参照）。ビルド工程はなく、`bin/` と `src/` がそのまま公開されます。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-flow-v5-dark.svg">
  <img src="docs/assets/dsh-plugin-ready-flow-v5-light.svg" width="100%" alt="dsh-plugin-ready 状態遷移：入口 → R1 ゲート（失敗時は即終了）→ R2-R18 チェック群 → 3 値判定 → exit 0 / 2 / 3。--host は任意分岐で blocked は exit 3">
</picture>

## 3ステップで開始

![dsh-plugin-ready の実端末実行デモ](docs/assets/dsh-plugin-ready-demo.gif)

*本リポジトリでの実動作録画（2026-11-21）。*

1. **インストール**（Node ≥24.9.0、ランタイム依存ゼロ）：

   ```sh
   npm i -g dsh-plugin-ready   # グローバルインストール（dsh-ready を提供）
   dsh-ready --version

   npx dsh-plugin-ready --version   # インストール不要で実行
   ```

2. **クイック実行**（既定ではカレントディレクトリを検査）：

   ```sh
   dsh-ready                          # 人間向けレポート
   dsh-ready ./my-plugin --json       # 機械可読 JSON
   dsh-ready ./my-plugin --json --out ready-report.json
   dsh-ready ./my-plugin --strict     # 警告も失敗扱い
   dsh-ready ./my-plugin --host       # dsh-clinic X を追加（C3 ではない）
   ```

3. **結果と終了コードの確認**：

   ```text
   $ dsh-ready ./my-plugin
   dsh-ready 0.2.7
   target: /path/to/my-plugin
   R1 PASS package.json exists and is valid JSON
   ...
   static: pass-with-warnings (16 pass, 1 warn, 0 fail)
   host: not-run (static preflight only; …)
   ```

   抜粋です。全フィールドは `--json` で確認してください。`host` は既定で `not-run` となり、静的通過をもってホスト検証済みとは偽りません。`$?` は `0` = pass または pass-with-warnings、`2` = fail あり／`--strict` 下の warn／`--host` が fail、`3` = 静的層は `0` だが `--host` が blocked。

   *`src/ready.js:194-231` の挙動に基づく。例は 16 pass / 1 warn の有効フィクスチャ。*

**アンインストール**：`npm uninstall -g dsh-plugin-ready`（`npx` 利用時は不要）。

## 主な機能

- **18 項目の静的エントリ検査** — `name` / `version` / `description` から、`exports["."]`、`dsh.bundle` と patch ファイル、`dsh.client` と `exports["./client"]` の整合、`engines` / `manifestVersion`、README/LICENSE の存在、`dsh.grade` / `score` / `rank` / `level` などの禁止フィールドまで確認。fail が 1 件でもあれば全体 fail、warn は既定ではブロックしません。
- **人間向け＋機械可読の 2 形式出力** — 既定では `R<n> PASS|WARN|FAIL` を 1 行ずつ表示。`--json` では固定 `schema: "dsh-plugin-ready/1"` のレポート（`checks`・`static` 集計・`notClaimed` 配列）を出力。
- **CI ゲート向け設計** — 終了コードは `0` / `2` / `3` の 3 値のみ。`--strict` で warn を `2` に昇格し、`--out` で JSON ファイルを同時出力できます。
- **任意のホスト契約チェック** — `--host` は導入済みの `dsh-clinic --only X` を呼び出し、`pass` / `blocked` / `fail` を判別します。`blocked` は通過扱いにならず（終了コード `3`）、clinic の自動導入も行いません。
- **読み取り専用・ゼロ依存** — Node 組み込みモジュールのみ使用。`--out` 指定先以外へ書き込みせず、対象パッケージの `package.json` には一切触れません。
- **正直な境界線** — `notClaimed` に「ホスト導入ではない」「セキュリティ監査ではない」「性能計測ではない」「認定や公式保証ではない」の 4 点を常時明記します。

```text
dsh-ready <dir> ──▶ package.json ──▶ R1–R18 ──▶ static: pass | fail ──▶ exit 0 / 2
                                        └── --host ──▶ dsh-clinic X ──▶ pass | blocked | fail
```

## 設定

`dsh-ready` に設定ファイル・環境変数・隠れたグローバル状態はありません。挙動は CLI 引数と対象ディレクトリのみで決まります。

| 引数 | 既定 | 意味 |
|---|---|---|
| `<dir>` | `.` | 対象プラグインディレクトリ（内部で `path.resolve` により絶対パス化） |
| `--json` | オフ | 機械可読 JSON レポートを stdout に出力 |
| `--out <file>` | 未指定 | JSON レポートをファイルへ保存（`--json` 併用時も stdout 出力を維持） |
| `--strict` | オフ | すべての warn を失敗（exit 2）として扱う |
| `--host` | オフ | `dsh-clinic --only X` のホスト契約チェックを追加（C3 ではない） |
| `-h` / `--help` | — | 使い方を表示して 0 で終了 |
| `-v` / `--version` | — | バージョン番号のみ表示 |

<details>
<summary>全チェック項目（R1–R18）・終了コード・レポートフィールド</summary>

### チェック項目

| ID | レベル | 検査内容 |
|---|---|---|
| R1 | fail | `package.json` が存在し有効な JSON である |
| R2 | fail | `name` が空でない文字列 |
| R3 | fail | `version` が有効な semver |
| R4 | warn | `description` が空でない |
| R5 | warn | `license` が空でない（コンプライアンス指標、致命的失敗ではない） |
| R6 | fail | `exports["."]` または `main` のいずれかのエントリがある |
| R7 | fail | `dsh.bundle` がオブジェクトである（クライアント専用パッケージは導入対象外） |
| R8 | fail/warn | `dsh.bundle.patch` が文字列または文字列配列で、ファイルが存在し空でない |
| R9 | fail/warn | `dsh.client` 宣言時は `exports["./client"]` と対象ファイルが必須。`platform` 欠落は warn |
| R10 | warn | `engines.dsh` が存在する（互換性指標） |
| R11 | warn | `engines.node` が存在する |
| R12 | warn | `dsh.manifestVersion` が `1` |
| R13 | warn | `repository` が存在する |
| R14 | warn | `README.md` が存在する |
| R15 | warn | `LICENSE` が存在する |
| R16 | fail | `dsh.grade` / `dsh.score` / `dsh.rank` / `dsh.level` を禁止 |
| R17 | warn | `dsh.standards.entry.status` が `not-run` 以外を自己申告している場合、通知のみ行い検証はしない |
| R18 | warn/pass | `engines.dsh` と `peerDependencies["@deepseek-ai/dsh"]` が不一致なら warn。いずれかがあり整合していれば pass |

### 終了コード

| 終了コード | 発生条件 |
|---|---|
| `0` | 静的層が pass または pass-with-warnings で、`--strict` / `--host` による昇格なし |
| `2` | fail がある、`--strict` 下で warn がある、または `--host` が fail |
| `3` | 静的層は `0` だが、`--host` が blocked（clinic 未導入または X グループ未完走） |

### レポートフィールド

| フィールド | 意味 |
|---|---|
| `schema` | 固定値 `dsh-plugin-ready/1` |
| `tool` / `version` | ツール名と実行バージョン |
| `generatedAt` | ISO タイムスタンプ（実行ごとに変化） |
| `target` | 解決後の対象絶対パス |
| `package` | 対象パッケージの `name` / `version`（`package.json` 読取不可時は `null`） |
| `static.status` | `pass` / `pass-with-warnings` / `fail` |
| `static.checks[]` | 各項目 `{ id, status, detail }` |
| `host.status` | 既定 `not-run`、`--host` 時は `pass` / `blocked` / `fail` |
| `host.reason` | ホスト層の説明理由（`--host` 時は `command` / `groups` も含む） |
| `notClaimed[]` | 固定の 4 項目免責宣言 |

</details>

## FAQ

<details>
<summary>実際のプラグインインストールとはどのような関係ですか？</summary>

無関係です。本ツールはインストールを実行せず、profile patch の解析や DSH 起動も行わず、対象ディレクトリ内の静的ファイルのみを読み取ります。実ホストの導入証跡が必要な場合は `dsh-dev test` または `dsh-test-drive` を実行し、結果を `entry-validate --host-evidence` へ渡してください。

</details>

<details>
<summary>--host が blocked になり、終了コードが 3 になるのはなぜですか？</summary>

主な原因は 2 つです。PATH に `dsh-clinic` が見つからない（`npm i -g dsh-clinic`）、または clinic の X グループが完走せず JSON を出力しなかった場合です。`blocked` は pass ではないため終了コード `3` で区別しており、clinic の自動インストールは行いません。

</details>

<details>
<summary>静的 pass なら公開・掲載・公式認定されるという意味ですか？</summary>

いいえ。本ツールは採点・順位付け・認定を行わず、`notClaimed` に 4 項目を明記しています。ホストが導入・読み込み時に最初に参照する静的エントリ面が揃っているかのみを確認します。安全性・性能・実行時挙動・ライセンス適合は対象外です。

</details>

<details>
<summary>package.json を書き換えたり自動修正したりしますか？</summary>

しません。検査は完全に読み取り専用で、書き込み先は `--out` 指定ファイルのみです。`--fix` や `init`、パッチ提案機能はありません。

</details>

<details>
<summary>本リポジトリ自身に対して実行すると R7 FAIL になるのはなぜですか？</summary>

本リポジトリは CLI ツールパッケージであり DSH プラグインではないため、`dsh.bundle` を持たないからです。R7 はプラグインパッケージ専用チェックであり、想定どおりの挙動です。

</details>

<details>
<summary>レポートをそのままスナップショットテストに使えますか？</summary>

`generatedAt` は毎回変わるためバイト比較前に除外してください。`checks` の順序もバージョンで変わる可能性があるため、配列インデックスではなく `id` キーで比較することを推奨します。

</details>

## 既知の制限

- **静的事前検査のみ。** インストール・ホスト起動・コード実行は行わず、`host` は既定で `not-run`。
- **`--host` は外部 clinic に依存。** `dsh-clinic` 未導入や X グループ未完走時は `blocked`（exit 3）となり自動補完はしません。
- **`--host` は C3 ではない。** X はホスト契約検査であり、C3 には `dsh-dev test` / `dsh-test-drive` と `entry-validate --host-evidence` による実導入証跡が必要です。
- **静的 pass ≠ 監査・認定・採点。** 実行時挙動・セキュリティ・性能・ライセンス適合は検査しません。
- **R17 は通知のみで検証しない。** 自己申告の `dsh.standards.entry.status` の真偽は確認しません。
- **DSH プラグイン専用。** `dsh.bundle` を持たない通常 npm パッケージは R7 FAIL になります。
- **読み取り専用・自動修正なし。** `--fix` はなく対象 `package.json` は変更しません。
- **実行ごとにバイト完全一致にはならない。** `generatedAt` が毎回変化します。

## 開発

```sh
npm install                          # ランタイム依存なし、Node >=24.9.0
npm test                             # node --test test/*.test.js
node bin/dsh-ready.js . --json       # ローカル CLI を直接実行
python scripts/gen-readme-assets.py  # hero webp とフロー SVG を再生成（Python + Pillow）
```

| パス | 役割 |
|---|---|
| `bin/dsh-ready.js` | CLI エントリ。引数を `src/ready.js` の `main()` に渡す |
| `src/ready.js` | `parse` / `check` / `report` / `runHost` / `main`（R1–R18 すべて実装） |
| `test/ready.test.js` | 静的チェック・`--strict`・R18 のテスト |
| `test/host.test.js` | 疑似 `dsh-clinic` を用いた `--host` テスト |
| `scripts/gen-readme-assets.py` | hero webp と構成図 SVG を再生成 |
| `docs/assets/` | 生成物：`dsh-plugin-ready-hero-{zh,en}-{light,dark}.webp`、`dsh-plugin-ready-flow-v5-{light,dark}.svg` |
| `.github/workflows/test.yml` | push / PR で `npm test` を実行（Node 20 / 24 マトリクス） |
| `.github/workflows/release.yml` | 手動トリガーで `npm publish --provenance` |

`npm test` は `new URL(...).pathname` と POSIX 形式の疑似 `dsh-clinic` スクリプトを使うため Windows ローカルでは失敗します。CI は `ubuntu-latest` 上で実行されます。

## ファミリーと謝辞

本プロジェクトは [PerryLink](https://github.com/PerryLink) が保守する DeepSeek Harness ツールファミリー（すべて Apache-2.0）の一員です。同ファミリーには [dsh-mask](https://github.com/PerryLink/dsh-mask)（モデル境界 PII マスク）や [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)（実ホスト導入証跡）などがあります。

このツールでパッケージ検証の手間が省けたら、ぜひ **Star** を付けてください。機能が解放されるわけではありませんが、次のプラグイン作者が見つけやすくなります。

- [@PerryLink](https://github.com/PerryLink) — 作成者・メンテナ：R1–R18 検査マトリクス、`--host` 契約ブリッジ、多言語ドキュメント。
- [dsh-clinic](https://www.npmjs.com/package/dsh-clinic) — `--host` が呼び出すホスト契約チェッカー。
- [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) / `dsh-dev test` — 実ホスト導入証跡の提供元。

## License

[LICENSE](LICENSE)（Apache License 2.0）© 2026 dsh-plugin-ready contributors

<p align="center"><sub>Apache-2.0 · コミュニティ製 CLI ツール（DeepSeek 公式とは無関係）。</sub></p>
