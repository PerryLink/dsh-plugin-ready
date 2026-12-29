<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-hero-en-dark.webp">
  <img src="docs/assets/dsh-plugin-ready-hero-en-light.webp" width="100%" alt="dsh-plugin-ready: проверка пакета до установки; 18 статических проверок выдают pass / warn / fail и код возврата">
</picture>

# dsh-plugin-ready

> **Объединение инструментов**: возможности этого инструмента переносятся в единый CLI разработки **`dshdev`** (`PerryLink/dshdev`); целевая команда — `npx dshdev preflight` (уже доступна). Этот репозиторий сохраняется как точка входа для обратной совместимости (`npm unpublish` не выполняется).

**Проверяйте пакет до установки плагина: одна команда сканирует статическую поверхность входа package.json и выводит человекочитаемый или машиночитаемый отчёт pass / fail.**

`dsh-ready` — это CLI без зависимостей для авторов плагинов DeepSeek Harness. Он проверяет метаданные, точку входа, `dsh.bundle` и его patch, `dsh.client`, `engines`, `manifestVersion`, наличие README/LICENSE и запрещённые поля. Он не устанавливает плагин и не запускает хост.

[Установка](#быстрый-старт-за-три-шага) · [Настройка](#настройка) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [Français](README-fr.md) · [Русский](README-ru.md) · [Español](README-es.md) · [Português](README-pt.md) · [Deutsch](README-de.md) · [日本語](README-ja.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-plugin-ready/test.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/actions/workflows/test.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0-339933?style=flat-square&labelColor=2B3245)](https://nodejs.org/)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-plugin-ready?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-plugin-ready/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-plugin-ready?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-plugin-ready)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-plugin-ready)

```sh
# глобальная установка: имя npm-пакета — dsh-plugin-ready, команда — dsh-ready
npm i -g dsh-plugin-ready
dsh-ready .

# или запуск без установки
npx dsh-plugin-ready .
```

</div>

<sub>Инструмент сообщества, не связанный официально с DeepSeek. Единственный репозиторий: <https://github.com/PerryLink/dsh-plugin-ready> (Gitee — зеркало). Не выставляет оценок, не строит рейтингов и не является сертификацией или одобрением.</sub>

<!-- automd:npm-downloads -->
> Всего загрузок на npm: **2,433** (с 2026-11-02 по 2026-12-21, [официальный API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-plugin-ready); официальный подсчёт npm, включая CI/зеркала/ботов)
<!-- /automd:npm-downloads -->

## Что это

`dsh-ready` разбивает вопрос «сможет ли хост распознать этот пакет плагина?» на 18 статических проверок `package.json`, patch-файлов и README/LICENSE в целевом каталоге, выдавая по каждой pass / warn / fail. По умолчанию инструмент только отчитывается и ничего не меняет; `--json` выводит машиночитаемый отчёт со `schema`, `checks` и `notClaimed`, а `--strict` превращает предупреждения в ошибки для CI.

Он сознательно не выходит за границы: не устанавливает плагин, не запускает DeepSeek Harness, не измеряет производительность, не проводит аудит безопасности и ничего не сертифицирует. Для реальных доказательств установки в хост запустите `dsh-dev test` или `dsh-test-drive` и передайте результат в `entry-validate --host-evidence`; флаг `--host` лишь вызывает `dsh-clinic --only X` для проверки контракта хоста и прямо указывает «не C3».

Имя пакета и команды различаются: npm-пакет называется `dsh-plugin-ready`, а исполняемый файл — `dsh-ready` (см. `package.json#bin`). Шага сборки нет: публикуются напрямую `bin/` и `src/`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-plugin-ready-flow-v5-dark.svg">
  <img src="docs/assets/dsh-plugin-ready-flow-v5-light.svg" width="100%" alt="Конечный автомат dsh-plugin-ready: вход → барьер R1 (остановка при ошибке) → проверки R2-R18 → тройной вердикт → exit 0 / 2 / 3; --host опционален, blocked даёт exit 3">
</picture>

## Быстрый старт за три шага

![Реальный запуск dsh-plugin-ready в терминале](docs/assets/dsh-plugin-ready-demo.gif)

*Запись реального запуска в этом репозитории (2026-11-21).*

1. **Установка** (Node ≥24.9.0; ноль runtime-зависимостей):

   ```sh
   npm i -g dsh-plugin-ready   # глобальная установка, добавляет dsh-ready
   dsh-ready --version

   npx dsh-plugin-ready --version   # запуск без установки
   ```

2. **Быстрое использование** (по умолчанию проверяет текущий каталог):

   ```sh
   dsh-ready                          # отчёт для человека
   dsh-ready ./my-plugin --json       # машиночитаемый JSON
   dsh-ready ./my-plugin --json --out ready-report.json
   dsh-ready ./my-plugin --strict     # предупреждения считаются ошибками
   dsh-ready ./my-plugin --host       # добавить dsh-clinic X (не C3)
   ```

3. **Проверка вывода и кода возврата**:

   ```text
   $ dsh-ready ./my-plugin
   dsh-ready 0.2.7
   target: /path/to/my-plugin
   R1 PASS package.json exists and is valid JSON
   ...
   static: pass-with-warnings (16 pass, 1 warn, 0 fail)
   host: not-run (static preflight only; …)
   ```

   Фрагмент; все поля доступны через `--json`. По умолчанию `host` равен `not-run`, чтобы статический успех не выдавал себя за проверку хоста. `$?`: `0` = pass или pass-with-warnings; `2` = есть fail, warn при `--strict` или `--host` вернул fail; `3` = статика дала `0`, но `--host` вернул blocked.

   *Зафиксировано по `src/ready.js:194-231`; пример на валидной фикстуре 16 pass / 1 warn.*

**Удаление**: `npm uninstall -g dsh-plugin-ready` (при использовании `npx` удаление не требуется).

## Основные возможности

- **18 статических проверок входа** — от `name` / `version` / `description` до `exports["."]`, `dsh.bundle` и patch-файлов, соответствия `dsh.client` и `exports["./client"]`, `engines` / `manifestVersion`, наличия README/LICENSE и запрещённых полей вроде `dsh.grade` / `score` / `rank` / `level`. Любой fail проваливает проверку; warn по умолчанию не блокирует.
- **Двойной вывод: текст и JSON** — по умолчанию построчно печатает `R<n> PASS|WARN|FAIL`; `--json` выдаёт отчёт фиксированной схемы `schema: "dsh-plugin-ready/1"` с `checks`, сводкой `static` и массивом `notClaimed`.
- **Удобно для CI-гейтов** — только три кода возврата (`0` / `2` / `3`); `--strict` переводит warn в `2`, а `--out` сохраняет JSON-артефакт в файл.
- **Опциональная проверка контракта хоста** — `--host` вызывает установленный `dsh-clinic --only X`, различая `pass` / `blocked` / `fail`; `blocked` не считается успехом (код `3`), и инструмент не устанавливает clinic сам.
- **Только чтение, без зависимостей** — использует лишь встроенные модули Node; ничего не пишет на диск, кроме `--out`, и не трогает целевой `package.json`.
- **Честные границы** — массив `notClaimed` фиксированно заявляет четыре исключения: не установка в хост, не аудит безопасности, не замер производительности, не сертификация и не официальное одобрение.

```text
dsh-ready <dir> ──▶ package.json ──▶ R1–R18 ──▶ static: pass | fail ──▶ exit 0 / 2
                                        └── --host ──▶ dsh-clinic X ──▶ pass | blocked | fail
```

## Настройка

У `dsh-ready` нет конфигурационных файлов, переменных окружения и скрытого глобального состояния; поведение задаётся только аргументами CLI и целевым каталогом:

| Аргумент | По умолчанию | Значение |
|---|---|---|
| `<dir>` | `.` | Целевой каталог пакета, преобразуется в абсолютный путь через `path.resolve` |
| `--json` | выкл | Вывести машиночитаемый JSON-отчёт в stdout |
| `--out <file>` | не задан | Записать JSON-отчёт в файл; вместе с `--json` вывод в stdout сохраняется |
| `--strict` | выкл | Считать любой warn ошибкой (exit 2) |
| `--host` | выкл | Добавить проверку контракта хоста `dsh-clinic --only X` (не C3) |
| `-h` / `--help` | — | Показать справку и выйти с кодом 0 |
| `-v` / `--version` | — | Вывести только номер версии |

<details>
<summary>Полный список проверок (R1–R18), коды возврата и поля отчёта</summary>

### Проверки

| ID | Уровень | Что проверяется |
|---|---|---|
| R1 | fail | `package.json` существует и является валидным JSON |
| R2 | fail | `name` — непустая строка |
| R3 | fail | `version` — валидный semver |
| R4 | warn | `description` не пусто |
| R5 | warn | `license` не пусто (профиль соответствия, не жёсткий отказ) |
| R6 | fail | Присутствует хотя бы одна точка входа: `exports["."]` или `main` |
| R7 | fail | `dsh.bundle` является объектом (чисто клиентский пакет не считается устанавливаемым) |
| R8 | fail/warn | `dsh.bundle.patch` — строка или массив строк, файл существует и не пуст |
| R9 | fail/warn | При наличии `dsh.client` должны существовать `exports["./client"]` и целевой файл; отсутствие `platform` даёт warn |
| R10 | warn | Присутствует `engines.dsh` (профиль совместимости) |
| R11 | warn | Присутствует `engines.node` |
| R12 | warn | `dsh.manifestVersion` равен `1` |
| R13 | warn | Присутствует `repository` |
| R14 | warn | Присутствует `README.md` |
| R15 | warn | Присутствует `LICENSE` |
| R16 | fail | Запрещены `dsh.grade` / `dsh.score` / `dsh.rank` / `dsh.level` |
| R17 | warn | Если `dsh.standards.entry.status` заявляет статус отличный от `not-run`, только предупреждает без проверки |
| R18 | warn/pass | Warn при расхождении `engines.dsh` и `peerDependencies["@deepseek-ai/dsh"]`; pass при наличии хотя бы одного согласованного поля |

### Коды возврата

| Код | Когда возникает |
|---|---|
| `0` | Статический слой pass или pass-with-warnings без эскалации через `--strict` / `--host` |
| `2` | Любой fail; или warn под `--strict`; или `--host` вернул fail |
| `3` | Статический слой дал `0`, но `--host` вернул blocked (clinic не установлен или группа X выполнена не полностью) |

### Поля отчёта

| Поле | Значение |
|---|---|
| `schema` | Фиксировано `dsh-plugin-ready/1` |
| `tool` / `version` | Имя инструмента и запущенная версия |
| `generatedAt` | ISO-метка времени; меняется при каждом запуске |
| `target` | Разрешённый абсолютный путь цели |
| `package` | `name` / `version` целевого пакета; `null`, если `package.json` нечитаем |
| `static.status` | `pass` / `pass-with-warnings` / `fail` |
| `static.checks[]` | Записи вида `{ id, status, detail }` |
| `host.status` | По умолчанию `not-run`; с `--host`: `pass` / `blocked` / `fail` |
| `host.reason` | Пояснение по слою хоста; с `--host` также `command` / `groups` |
| `notClaimed[]` | Четыре фиксированных отказа от претензий |

</details>

## FAQ

<details>
<summary>Как это связано с реальной установкой плагина?</summary>

Никак. Инструмент не устанавливает пакет, не разбирает profile patch и не запускает DSH — он читает лишь статические файлы каталога. Для реальных доказательств установки в хост используйте `dsh-dev test` или `dsh-test-drive`, а затем передайте результат в `entry-validate --host-evidence`.

</details>

<details>
<summary>Почему --host возвращает blocked с кодом 3?</summary>

Две частые причины: в PATH не найден `dsh-clinic` (подсказка `npm i -g dsh-clinic`), либо группа X в clinic не завершилась полностью / не вывела JSON. `blocked` не равен успеху, поэтому выделен код `3`; инструмент не устанавливает clinic автоматически.

</details>

<details>
<summary>Означает ли статический pass готовность к публикации или официальное одобрение?</summary>

Нет. Инструмент не оценивает, не ранжирует и не сертифицирует пакеты, что зафиксировано в `notClaimed`. Он отвечает лишь на один вопрос: полна ли статическая поверхность входа, которую хост читает первой. Безопасность, производительность, поведение в рантайме и лицензионная чистота вне его области.

</details>

<details>
<summary>Изменит ли он мой package.json или исправит ошибки?</summary>

Нет. Проверка полностью в режиме только чтения; единственная запись на диск — файл, указанный через `--out`. Нет `--fix`, нет `init`, не создаются патчи.

</details>

<details>
<summary>Почему запуск на самом этом репозитории выдаёт R7 FAIL?</summary>

Потому что этот репозиторий — CLI-инструмент, а не плагин DSH, и у него нет `dsh.bundle`. R7 относится только к пакетам плагинов.

</details>

<details>
<summary>Можно ли использовать отчёт напрямую в snapshot-тестах?</summary>

Поле `generatedAt` меняется при каждом запуске, поэтому перед побайтовым сравнением его нужно удалить; порядок `checks` также может меняться, лучше сопоставлять элементы по `id`.

</details>

## Известные ограничения

- **Только статическая предпроверка.** Без установки плагина, запуска хоста и выполнения кода; `host` по умолчанию `not-run`.
- **`--host` зависит от внешнего clinic.** При отсутствии `dsh-clinic` или неполной группе X возвращается `blocked` (exit 3) без автоустановки.
- **`--host` — это не C3.** X проверяет контракт хоста; для C3 нужны реальные доказательства установки через `dsh-dev test` / `dsh-test-drive` и `entry-validate --host-evidence`.
- **Статический pass ≠ аудит, сертификация или оценка.** Поведение в рантайме, безопасность, производительность и лицензии не проверяются.
- **R17 только предупреждает, но не проверяет.** Самодекларируемый `dsh.standards.entry.status` не верифицируется.
- **Только для плагинов DSH.** Обычный npm-пакет без `dsh.bundle` получит R7 FAIL.
- **Только чтение, без автоисправлений.** Нет `--fix`, целевой `package.json` не изменяется.
- **Отчёт не идентичен побайтово между запусками.** `generatedAt` меняется каждый раз.

## Разработка

```sh
npm install                          # без runtime-зависимостей; Node >=24.9.0
npm test                             # node --test test/*.test.js
node bin/dsh-ready.js . --json       # прямой запуск локального CLI
python scripts/gen-readme-assets.py  # пересборка hero webp и SVG-схемы (Python + Pillow)
```

| Путь | Назначение |
|---|---|
| `bin/dsh-ready.js` | Точка входа CLI, передаёт аргументы в `main()` из `src/ready.js` |
| `src/ready.js` | `parse` / `check` / `report` / `runHost` / `main`; все проверки R1–R18 |
| `test/ready.test.js` | Тесты статических проверок, `--strict` и R18 |
| `test/host.test.js` | Тесты `--host` с поддельным `dsh-clinic` |
| `scripts/gen-readme-assets.py` | Генерация hero webp и SVG-схемы |
| `docs/assets/` | Сгенерированные файлы: `dsh-plugin-ready-hero-{zh,en}-{light,dark}.webp`, `dsh-plugin-ready-flow-v5-{light,dark}.svg` |
| `.github/workflows/test.yml` | Запуск `npm test` на push / PR (матрица Node 20 / 24) |
| `.github/workflows/release.yml` | Ручной запуск, `npm publish --provenance` |

Тесты `npm test` формируют путь через `new URL(...).pathname` и имитируют POSIX-скрипт `dsh-clinic`, поэтому локально на Windows они падают; CI выполняется на `ubuntu-latest`.

## Семейство и благодарности

Проект входит в семейство инструментов DeepSeek Harness, поддерживаемое [PerryLink](https://github.com/PerryLink) (все под Apache-2.0), наряду с [dsh-mask](https://github.com/PerryLink/dsh-mask) (маскирование PII на границе модели) и [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) (реальные доказательства установки в хост).

Если инструмент сэкономил вам раунд отладки установки, **поставьте star** — это не открывает скрытых функций, но помогает следующему автору плагина найти его быстрее.

- [@PerryLink](https://github.com/PerryLink) — автор и мейнтейнер: матрица проверок R1–R18, мост контракта `--host`, многоязычная документация.
- [dsh-clinic](https://www.npmjs.com/package/dsh-clinic) — проверяющий контракта хоста, вызываемый через `--host`.
- [dsh-test-drive](https://github.com/PerryLink/dsh-test-drive) / `dsh-dev test` — источник реальных доказательств установки в хост.

## License

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-plugin-ready contributors

<p align="center"><sub>Apache-2.0 · CLI-инструмент сообщества, не связанный официально с DeepSeek.</sub></p>
