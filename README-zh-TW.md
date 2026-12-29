<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-hero-zh-dark.webp">
  <img src="docs/assets/dsh-plugin-ready-hero-zh-light.webp" width="100%" alt="dsh-plugin-ready：裝外掛之前先驗包，18 項靜態檢查逐條給出 pass / warn / fail 與結束碼">
</picture>

# dsh-plugin-ready

> **工具鏈收斂提示**：本工具能力正在向統一開發 CLI **`dshdev`**（`PerryLink/dshdev`）遷移；目標指令為 `npx dshdev preflight`（目前已可用）。本儲存庫保留為歷史相容入口（不執行 `npm unpublish`）。

**裝外掛之前先驗包：一條指令掃完 package.json 的靜態入口面，給出人讀或機讀的 pass / fail 報告。**

`dsh-ready` 是給 DeepSeek Harness 外掛作者用的零依賴 CLI——查中繼資料、入口、`dsh.bundle` 與 patch、`dsh.client`、`engines`、`manifestVersion`、README/LICENSE 與禁用欄位；它不安裝外掛，也不啟動宿主。

[安裝](#三步上手) · [設定](#設定) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [Français](README-fr.md) · [Русский](README-ru.md) · [Español](README-es.md) · [Português](README-pt.md) · [Deutsch](README-de.md) · [日本語](README-ja.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-plugin-ready/test.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/actions/workflows/test.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0-339933?style=flat-square&labelColor=2B3245)](https://nodejs.org/)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-plugin-ready?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-plugin-ready)

```sh
# 全域安裝：npm 套件名是 dsh-plugin-ready，裝完指令是 dsh-ready
npm i -g dsh-plugin-ready
dsh-ready .

# 免安裝執行同一入口
npx dsh-plugin-ready .
```

</div>

<sub>社群工具，與 DeepSeek 官方無關。唯一儲存庫：<https://github.com/PerryLink/dsh-plugin-ready>（Gitee 為鏡像）。不評分、不排名、不構成認證或背書。</sub>

<!-- automd:npm-downloads -->
> npm 累計下載量：**2,433**（2026-11-02 至 2026-12-21，[官方 API 核驗](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-plugin-ready)；npm 官方口徑，含 CI/鏡像/爬蟲）
<!-- /automd:npm-downloads -->

## 它是什麼

`dsh-ready` 把「這個外掛包能不能被宿主認出來」拆成 18 項靜態檢查，對著目標目錄的 `package.json`、patch 檔案與 README/LICENSE 逐條判 pass / warn / fail。預設只回報、不改任何檔案；加 `--json` 得到帶 `schema`、`checks`、`notClaimed` 的機讀報告，加 `--strict` 讓警告也變成失敗，適合放進 CI。

它刻意不越界：不安裝外掛、不啟動 DeepSeek Harness、不跑效能測試、不做安全稽核、不認證任何東西。需要真實宿主安裝證據時，用 `dsh-dev test` 或 `dsh-test-drive` 跑一遍，再把證據交給 `entry-validate --host-evidence`；`--host` 只呼叫 `dsh-clinic --only X` 做契約檢查，輸出裡明確寫著「不是 C3」。

套件名與指令名不同：npm 套件是 `dsh-plugin-ready`，可執行檔是 `dsh-ready`（見 `package.json#bin`）。沒有建置步驟，發布物就是 `bin/` 與 `src/`。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-flow-v5-dark.svg">
  <img src="docs/assets/dsh-plugin-ready-flow-v5-light.svg" width="100%" alt="dsh-plugin-ready 狀態機：入口 → R1 閘門（失敗即短路）→ R2-R18 檢查體 → 三態判定 → exit 0 / 2 / 3；--host 是可選支線，blocked 記 exit 3">
</picture>

## 三步上手

![dsh-plugin-ready 真實終端執行](docs/assets/dsh-plugin-ready-demo.gif)

*本儲存庫真實執行的動圖回放（2026-11-21）。*

1. **安裝**（Node ≥24.9.0；零執行期依賴）：

   ```sh
   npm i -g dsh-plugin-ready   # 全域安裝，提供 dsh-ready
   dsh-ready --version

   npx dsh-plugin-ready --version   # 免安裝執行
   ```

2. **快速用法**（預設檢查目前目錄）：

   ```sh
   dsh-ready                          # 人讀報告
   dsh-ready ./my-plugin --json       # 機讀 JSON
   dsh-ready ./my-plugin --json --out ready-report.json
   dsh-ready ./my-plugin --strict     # 警告也算失敗
   dsh-ready ./my-plugin --host       # 追加 dsh-clinic X（不是 C3）
   ```

3. **驗證結果與結束碼**：

   ```text
   $ dsh-ready ./my-plugin
   dsh-ready 0.2.7
   target: /path/to/my-plugin
   R1 PASS package.json exists and is valid JSON
   ...
   static: pass-with-warnings (16 pass, 1 warn, 0 fail)
   host: not-run (static preflight only; …)
   ```

   節選；完整欄位看 `--json`。`host` 預設為 `not-run`，靜態通過不會假裝跑過宿主。`$?`：`0` = pass 或 pass-with-warnings；`2` = 有 fail、或被 `--strict` 升級的警告、或 `--host` 為 fail；`3` = 靜態層本可回傳 `0`、但 `--host` 為 blocked。

   *Observed from `src/ready.js:194-231`；樣例來自一份 16 pass / 1 warn 的合法夾具。*

**解除安裝**：`npm uninstall -g dsh-plugin-ready`（走 `npx` 的話是暫時安裝，無需解除安裝）。

## 核心能力

- **18 項靜態入口檢查** —— 從 `name` / `version` / `description`，到 `exports["."]`、`dsh.bundle` 與 patch 檔案、`dsh.client` 和 `exports["./client"]` 的對應關係、`engines` / `manifestVersion`、README/LICENSE 存在性，以及 `dsh.grade` / `score` / `rank` / `level` 這類禁用欄位。任一 fail 即整體 fail，warn 預設不攔。
- **人讀 + 機讀雙輸出** —— 預設逐行印出 `R<n> PASS|WARN|FAIL` 與詳情；`--json` 輸出固定 `schema: "dsh-plugin-ready/1"` 的報告，含逐項 `checks`、`static` 彙總與 `notClaimed` 陣列。
- **CI 門禁友善** —— 結束碼只有 `0` / `2` / `3` 三檔；`--strict` 把 warn 升級成 `2`，`--out` 可同時落一份 JSON 產物。
- **可選宿主契約檢查** —— `--host` 呼叫已安裝的 `dsh-clinic --only X`，區分 `pass` / `blocked` / `fail`；blocked 明確不算通過（結束碼 `3`），也不會替你把 clinic 裝上。
- **唯讀、零依賴** —— 只 import Node 內建模組；除 `--out` 指定的檔案外不寫碟，不碰目標套件的 `package.json`。
- **誠實邊界** —— 報告裡的 `notClaimed` 固定列出四項不聲稱：不是宿主安裝、不是安全稽核、不是效能測量、不是認證或官方背書。

```text
dsh-ready <dir> ──▶ package.json ──▶ R1–R18 ──▶ static: pass | fail ──▶ exit 0 / 2
                                        └── --host ──▶ dsh-clinic X ──▶ pass | blocked | fail
```

## 設定

`dsh-ready` 沒有設定檔、沒有環境變數、沒有隱藏的全域狀態；行為只由命令列參數和目標目錄決定。最常用的幾項：

| 參數 | 預設 | 意義 |
|---|---|---|
| `<dir>` | `.` | 目標外掛套件目錄，內部 `path.resolve` 成絕對路徑 |
| `--json` | 關 | 輸出機讀 JSON 報告到 stdout |
| `--out <file>` | 未設定 | 把 JSON 報告寫到檔案；與 `--json` 同用時 stdout 仍會印出 |
| `--strict` | 關 | 把任何 warn 變成失敗（exit 2） |
| `--host` | 關 | 追加 `dsh-clinic --only X` 宿主契約檢查（不是 C3） |
| `-h` / `--help` | —— | 印出用法並以 0 結束 |
| `-v` / `--version` | —— | 只印出版本號 |

<details>
<summary>完整檢查項（R1–R18）、結束碼與報告欄位</summary>

### 檢查項

| ID | 失敗級別 | 檢查內容 |
|---|---|---|
| R1 | fail | `package.json` 存在且是合法 JSON |
| R2 | fail | `name` 是非空字串 |
| R3 | fail | `version` 是合法 semver |
| R4 | warn | `description` 非空 |
| R5 | warn | `license` 非空（合規畫像，不是入口硬失敗） |
| R6 | fail | `exports["."]`、`main` 至少有一個入口 |
| R7 | fail | `dsh.bundle` 是物件（純用戶端套件不算可安裝） |
| R8 | fail/warn | `dsh.bundle.patch` 是字串或字串陣列、檔案存在、不是空插入 |
| R9 | fail/warn | 宣告 `dsh.client` 時 `exports["./client"]` 必須存在且目標檔案存在；缺 `platform` 僅 warn |
| R10 | warn | `engines.dsh` 存在（相容性畫像） |
| R11 | warn | `engines.node` 存在 |
| R12 | warn | `dsh.manifestVersion` 為 `1` |
| R13 | warn | `repository` 存在 |
| R14 | warn | `README.md` 存在 |
| R15 | warn | `LICENSE` 存在 |
| R16 | fail | 不允許 `dsh.grade` / `dsh.score` / `dsh.rank` / `dsh.level` |
| R17 | warn | `dsh.standards.entry.status` 若自報非 `not-run` 狀態，只提示、不驗證 |
| R18 | warn/pass | `engines.dsh` 與 `peerDependencies["@deepseek-ai/dsh"]` 不一致時 warn；有任一載體時 pass |

### 結束碼

| 結束碼 | 何時出現 |
|---|---|
| `0` | 靜態層 pass 或 pass-with-warnings，且沒有被 `--strict` / `--host` 升級 |
| `2` | 任一 fail；或 `--strict` 下有 warn；或 `--host` 為 fail |
| `3` | 靜態層本可回傳 `0`，但 `--host` 為 blocked（clinic 未安裝，或 X 組沒跑全） |

### 報告欄位

| 欄位 | 意義 |
|---|---|
| `schema` | 固定為 `dsh-plugin-ready/1` |
| `tool` / `version` | 工具名與本次執行的版本 |
| `generatedAt` | ISO 時間戳記；每次執行都變 |
| `target` | 解析後的目標絕對路徑 |
| `package` | 目標套件的 `name` / `version`；`package.json` 不可讀時為 `null` |
| `static.status` | `pass` / `pass-with-warnings` / `fail` |
| `static.checks[]` | 每條為 `{ id, status, detail }` |
| `host.status` | 預設 `not-run`；`--host` 後為 `pass` / `blocked` / `fail` |
| `host.reason` | 宿主層的人讀原因；`--host` 時還帶 `command` / `groups` |
| `notClaimed[]` | 固定的四項不聲稱聲明 |

</details>

## FAQ

<details>
<summary>它和真正的外掛安裝是什麼關係？</summary>

沒有關係。本工具不執行安裝、不解析 profile patch、不啟動 DSH，只讀目標目錄裡的靜態檔案。外掛安裝是宿主側的事，本工具既不參與也不代替；要真實宿主安裝證據，用 `dsh-dev test` 或 `dsh-test-drive` 跑，再把結果交給 `entry-validate --host-evidence`。

</details>

<details>
<summary>--host 為什麼是 blocked，結束碼還是 3？</summary>

兩種常見原因：PATH 裡找不到 `dsh-clinic`（提示 `npm i -g dsh-clinic`），或 clinic 的 X 組沒有跑全 / 沒輸出 JSON。blocked 明確不是 pass，所以單獨用結束碼 `3` 區分；本工具不會自動安裝 clinic。

</details>

<details>
<summary>靜態 pass 就等於能發布、能上架或被官方認可嗎？</summary>

不是。工具不評分、不排名、不認證，報告裡的 `notClaimed` 固定聲明四項不聲稱。它只回答一個問題：宿主在安裝或載入外掛時最先讀取的靜態入口面是否齊全。安全、效能、執行期行為、授權合規都不在這個工具的測量範圍內。

</details>

<details>
<summary>它會改我的 package.json，或者順手幫我修好嗎？</summary>

不會。整個檢查是唯讀的，唯一的寫碟動作是 `--out` 指定的報告檔案。沒有 `--fix`、沒有 `init`、不會產生建議補丁，也不會改動目標套件的任何檔案。

</details>

<details>
<summary>為什麼對本儲存庫自己跑會得到 R7 FAIL？</summary>

因為本儲存庫本身是 CLI 工具包，不是 DSH 外掛，沒有 `dsh.bundle`。R7 只對外掛套件有意義——這正是工具的預期邊界：它檢查的是「外掛包裝進宿主」所需的欄位，不是通用 npm 套件衛生。

</details>

<details>
<summary>報告能直接拿去做快照測試嗎？</summary>

`generatedAt` 每次執行都不同，逐位元組對比前請先剔除該欄位；`checks` 的排列也可能隨版本調整，建議按 `id` 建映射再比較，而不是按陣列下標。

</details>

## 已知限制

- **只做靜態預檢。** 不安裝外掛、不啟動宿主、不執行外掛程式碼；報告的 `host` 預設為 `not-run`。
- **`--host` 依賴外部 clinic。** 未安裝 `dsh-clinic` 或 X 組沒跑全時回傳 `blocked`（exit 3）；blocked 不是 pass，工具也不會自動補裝。
- **`--host` 不是 C3。** X 是宿主契約檢查；C3 需要真實宿主安裝證據，請用 `dsh-dev test` / `dsh-test-drive`，再交給 `entry-validate --host-evidence`。
- **靜態 pass ≠ 稽核、認證或評分。** 不檢查執行期行為、安全、效能、授權合規；`notClaimed` 固定聲明這些不聲稱項。
- **R17 只提示不驗證。** `dsh.standards.entry.status` 若自報狀態，工具不會核對聲明是否屬實。
- **只面向 DSH 外掛套件。** 沒有 `dsh.bundle` 的普通 npm 套件會 R7 FAIL；本儲存庫自己就是這種 CLI 套件，屬預期結果。
- **唯讀、不修復。** 沒有 `--fix`，不產生建議補丁，也不改目標 `package.json`。
- **報告非逐位元組穩定。** `generatedAt` 每次執行都變；快照對比需先剔除或凍結時鐘。

## 開發

```sh
npm install                          # 無執行期依賴；Node >=24.9.0
npm test                             # node --test test/*.test.js
node bin/dsh-ready.js . --json       # 直接跑本倉 CLI
python scripts/gen-readme-assets.py  # 重出 hero webp 與結構圖 SVG（Python + Pillow）
```

| 路徑 | 作用 |
|---|---|
| `bin/dsh-ready.js` | CLI 入口，把參數轉給 `src/ready.js` 的 `main()` |
| `src/ready.js` | `parse` / `check` / `report` / `runHost` / `main`；R1–R18 全在這裡 |
| `test/ready.test.js` | 靜態檢查、`--strict`、R18 的測試案例 |
| `test/host.test.js` | 用假 `dsh-clinic` 覆蓋 `--host` 的測試案例 |
| `scripts/gen-readme-assets.py` | 產生 hero webp 與結構圖 SVG，可重複執行 |
| `docs/assets/` | 產物：`dsh-plugin-ready-hero-{zh,en}-{light,dark}.webp`、`dsh-plugin-ready-flow-v5-{light,dark}.svg` |
| `.github/workflows/test.yml` | push / PR 跑 `npm test`（Node 20 / 24 矩陣） |
| `.github/workflows/release.yml` | 手動觸發，`npm publish --provenance` |

`npm test` 的案例用 `new URL(...).pathname` 拼入口路徑，並偽造 POSIX 的 `dsh-clinic` 指令碼；在 Windows 本機跑會失敗，CI 在 `ubuntu-latest` 上執行。

## 家族與致謝

本專案是 [PerryLink](https://github.com/PerryLink) 維護的 DeepSeek Harness 工具家族成員（全部 Apache-2.0）。同一家族裡還有 [dsh-mask](https://github.com/PerryLink/dsh-mask)（模型邊界 PII 遮罩）、[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)（真實宿主安裝證據）等工具。

如果這個工具幫你省了一輪裝包排錯，**給個 star**——它不解鎖任何功能，但會讓下一個外掛作者更容易找到它。

- [@PerryLink](https://github.com/PerryLink) —— 建立者與維護者：R1–R18 檢查矩陣、`--host` 契約橋、多語文件。
- [dsh-clinic](https://www.npmjs.com/package/dsh-clinic) —— `--host` 呼叫的宿主契約檢查器。
- [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) / `dsh-dev test` —— 真實宿主安裝證據的來源。

## License

[LICENSE](LICENSE)（Apache License 2.0）© 2026 dsh-plugin-ready contributors

<p align="center"><sub>Apache-2.0 · 社群命令列工具，與 DeepSeek 官方無關。</sub></p>
