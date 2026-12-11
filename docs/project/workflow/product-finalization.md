---
slug: /project/workflow/product-finalization
---

# Product Finalization — 3.0.0

Владелец согласовал два независимых приложения и продолжение работ в main. Этот план заменяет Foundation как план текущей работы, но не отменяет действующие стандарты качества, ограничения и исторические доказательства. Выпуск 3.0.0 — целевой, а не утверждение о готовности или автоматическое разрешение публикации.

## PF01. Исходная точка и инвентаризация

Стабильная база: [v2.1.1](https://github.com/djakuzi/babylon-js-ai/releases/tag/v2.1.1), SHA `d1001453820066c067b99cfea92fa14c66c00267`, дерево `b954592eeba5d534eaaa3d6fb5a55dad3a231116`. [CI №364](https://github.com/djakuzi/babylon-js-ai/actions/runs/48648777412): все 13 jobs success, включая intent, verify, browser, routes, laboratories, четыре visual modes, security, deploy, public-check, release. F10 #7 успешно проверил 572 синтетических урока на предшествующем SHA bc7a7a7bbc7cb2b224e4519f9eab40c46f244da8; после переноса требуется повторный F10 на новом SHA.

Точный снимок исходного дерева: `git ls-tree -r v2.1.1`. По Git Trees API дерево не усечено. На базе: apps/documentation — 195 файлов (67 src, 79 scripts, 35 tests, 4 release, 1 plugin, 9 прочих); curriculum — 79; docs — 35; examples — 19; labs — 15; .ai-core — 15; .github — 10, включая 9 workflow. Симлинков в дереве нет. Не копировать node_modules, build, .docusaurus, generated, результаты тестов и временные артефакты.

Гарантии Academy: 12 модулей, 72 урока, 25 лабораторий, 78 публичных учебных маршрутов, 74 учётных размещения визуализаций, Babylon.js 9.39.0, текущие URL, идентификаторы, localStorage, поиск, дизайн, темы, самостоятельные примеры и Lunar Outpost. Версия 2.1.1 исключает проектные страницы из учебной сборки; новое решение владельца возвращает прежний публичный /docs/ как отдельное приложение, не как часть Academy.

### Карта потребителей при переносе

| Область | Проверенные зависимости / необходимые действия |
| --- | --- |
| Приложение | Перенести существующее дерево apps/documentation в apps/academy без изменения учебных исходников и lock-файла на первом шаге; новая документация получает собственный manifest/lock/config. Имя пакета Academy можно изменить согласованно в manifest/lock после проверки. |
| Генерация | generate-curriculum, generate-references, generate-lab-models, learner search-index, curriculum-routes, относительные импорты к curriculum/labs/examples. Глубина обоих путей одинакова, но абсолютные ссылки требуют аудита. |
| Версии и безопасность | learning-versions.mjs содержит старый путь в release JSON и списке проектов; security-audit.cjs содержит старый путь и имя scope. Сохранить Inspector lock, актуальные advisory policy и точность привязки доказательств. Новое приложение тоже проходит locked dependency audit; исключать его из Security нельзя. |
| Архитектурные проверки | architecture-boundaries.test.mjs содержит пути generated и static; skills.test.mjs валидирует ссылки на правила. .gitignore требует актуальных путей для generated и search assets. |
| CI | documentation-verify.yml привязан к пути, working-directory, скриптам, артефактам, публикации; foundation-scalability.yml и семь dependency/triage workflow необходимо проверить и перенаправить вместе с их тестами. Старые названия артефактов сами по себе не требуют немедленного переименования. |
| Публикация | Существующий release-artifact-evidence.cjs связывает все JS и файлы конкретного артефакта с client graph; после сборки двух приложений нельзя проверять объединённый артефакт одним графом Academy. Проверять каждый независимый build, затем безопасное объединение и его полный manifest/hash, SHA, отсутствие коллизий. |
| Маршруты | Academy сохраняет baseUrl /babylon-js-ai/ и свой 78-route manifest. Documentation использует /babylon-js-ai/docs/ и собственный manifest. /docs/ в standalone Academy остаётся отсутствующим; в итоговом Pages — доступным. verify-public и public-smoke различают эти контексты. |
| Документация | README, CONTRIBUTING, AGENTS, CLAUDE, локальные инструкции, skills и документы с путями. Старые /docs/ slug и anchor проверяются при восстановлении, чтобы не сломать ссылки; проектный поиск изолирован. |
| История и тестовые данные | foundation-visual-inventory.md читается тестом и визуальным аудитом; нельзя удалить, пока не перенесён канонический инвентарь и не обновлены потребители. Старые project-doc-routes, project-search-index, generate-project-sources и тесты — кандидаты на перенос в Documentation или удаление после анализа, не механическую очистку. |

Это инвентаризация структуры и ключевых потребителей, а не полный аудит содержимого 195 файлов. До механического переноса выполнить полный поиск отслеживаемых ссылок на apps/documentation, имена пакета, CI scopes, artifact names, base URL и release paths; классифицировать живые ссылки и исторические. Не переписывать старые релизные свидетельства задним числом.

## Целевая архитектура

- apps/academy — нынешняя образовательная реализация, независимые зависимости, конфигурация, генерация, тесты и build.
- apps/documentation — независимый технический сайт Docusaurus, собственные зависимости, конфигурация, меню, sidebar, поиск, тесты и build. Не импортирует Academy, Babylon runtime, учебные компоненты или стили. Academy также не импортирует Documentation.
- curriculum, labs, examples — канонические источники обучения. docs — канонические технические знания. Никаких дублирующих копий документов в Git.
- GitHub Pages: корень сайта Academy, подкаталог docs — отдельный статический build Documentation. Объединение только на этапе публикации; отдельные локальные запуски не требуют второго приложения. Навигация в Academy не содержит проектного интерфейса. Связь между приложениями допускается обычными публичными URL из подходящего контекста.

## Порядок реализации и критерии

| Этап | Результат | Статус |
| --- | --- | --- |
| PF01 | Исходный стабильный SHA, дерево и карта потребителей; исчерпывающий поиск ссылок перед перемещением | Завершён |
| PF02 | Атомарный перенос Academy, восстановление Documentation как отдельного приложения, независимые install/build | В работе |
| PF03 | Регрессия Academy против v2.1.1 до изменения UI: исходники, URL/ID, поиск, сохранение прогресса, лаборатории, сравнение скриншотов в четырёх режимах, F10 | Ожидает |
| PF04 | Структура и актуальное содержание Documentation; отдельные навигация, sidebar и поиск | Ожидает |
| PF05 | Продуктовый README без команд и временных отчётов; CONTRIBUTING как навигатор правил | Ожидает |
| PF06 | Проверяемая очистка: ссылки, зависимости, тестовые данные, история, мёртвые компоненты/скрипты/стили; без потери действующих проверок | Ожидает |
| PF07 | Babylon.js — центральная тема; Beginner — законченный курс; Junior–Boss — честно обозначенное расширение. Заголовки, тексты, SEO и версии | Ожидает |
| PF08 | Общие токены и default/hover/focus/focus-visible/active/disabled/selected/invalid; фокус рамкой без внешнего отступа для bordered controls, доступный индикатор для остальных | Ожидает |
| PF09 | Независимые CI-проверки двух приложений, Security, проверка и безопасная сборка единого Pages-артефакта; никакого ослабления release gate | Ожидает |
| PF10 | Итоговая проверка трёх аудиторий, все проверки на точном SHA, явный запрос стабильного релиза v3.0.0, public-check и подтверждение GitHub Release | Ожидает |

Минимальная совместимая корректировка CI нужна уже в PF02: ни один промежуточный коммит не должен намеренно ломать основной verification. PF09 завершает и усиливает независимую проверку и сборку артефактов, а не откладывает исправление путей до конца. До PF03 не менять пользовательские тексты, стили или компоненты Academy ради улучшения. Технические изменения путей и проверки изоляции допустимы.

## Правила выпуска

Промежуточные коммиты в main без [publish-release]. Действующий опубликованный v2.1.1 и тег не изменять. Не переиспользовать старый release request как новый выпуск. Существующий release gate, все проверки и требования Security остаются обязательными; необходим отдельный итоговый запрос по согласованному процессу. Приёмка в физическом Safari/устройствах и авторизованный аудит AI-инструментария остаются открытыми ограничениями, если не получены новые доказательства; известные advisory отслеживаются в #4. TASK_COMPLETED только после подтверждения согласованного результата, а не после написания теста или плана.

## PF01 — полный поиск ссылок

GitHub code search не вернул даже известные совпадения, локальное клонирование недоступно. Для воспроизводимого полного сканирования добавлен временный read-only workflow `product-finalization-inventory.yml`: читает каждый отслеживаемый файл в точном checkout, фиксирует SHA, категории, номера строк и совпадения; сохраняет JSON и краткий отчёт в CI artifact. Не устанавливает зависимости, не меняет дерево, не публикует Pages. Диагностический workflow удалить в PF06 после переноса и проверки отсутствия старых живых ссылок. PF01 остаётся в работе до фактического получения и анализа отчёта.

## PF01 — результаты и PF02a

[Inventory #1](https://github.com/djakuzi/babylon-js-ai/actions/runs/48772406995), SHA 2ccca972d1120843f8681db17432794c8f7c51ab: 379/379 tracked text files, 0 skipped, 111 matched files, 152 old-path lines, 21 CI-artifact lines, 4 package-identity lines, 71 release-contract lines, 76 project-route/assets lines. PF01 завершён. Живые пути: девять существующих workflows, .gitignore, root README/AGENTS, локальный AGENTS, architecture-boundaries, learning-versions и его test, scalability-build, security-audit, правила генерации, setup, verification, AI setup и release policy. Исторические Foundation/QA/Blind ссылки, существующие slug технических документов, doc references и имена доказательств не менять механически.

PF02a: существующее Git-поддерево перенесено в apps/academy, исходники src, учебный контент, lock и тесты пользовательского интерфейса сохраняются побайтно. Обновлены живые пути выполнения и проверки generated. Старое имя npm-пакета, названия CI workflow и security scope документации временно сохранены для совместимости с действующими проверками advisory и релизными доказательствами. Технические документы о нынешней Academy временно сохраняют прежние исходные пути и slug. Следующий шаг PF02b — отдельное приложение Documentation с собственными зависимостями, конфигурацией и проверками; затем согласованная композиция Pages и обновление live public checks. Новый SHA требует реального CI; публикация не запрошена, стабильный v2.1.1 не изменён.

## PF02b — независимый Documentation bootstrap

Создан отдельный apps/documentation с собственными manifest, lock, Docusaurus config, sidebar, поиском, тестами и verification workflow. Временно использован точный проверенный lock Academy без разрешения новых версий; избыточные зависимости, включая Babylon.js, не используются техническим интерфейсом и должны быть удалены через npm-generated lock после проверки. Academy не импортируется. Состав и исторические slug технических документов пока сохранены. Изменения CSS только в новом приложении. Общая публикация Pages ещё не реализована и не запрошена. До PF03 требуется успешный independent build и CI миграции.

PF02a: 195/195 файлов перенесены, 188 blob SHA совпадают; 67/67 src и 35/35 tests/fixtures совпадают; lock без изменений. Старые dependency candidate workflows #2–4 запустились из-за правки их путей и упали на дорелизных предпосылках (publicationApproved=false или отсутствие уже принятых overrides). Это не регрессия Academy; не ослаблять защиту и не переиспользовать устаревшие эксперименты. Их жизненный цикл разобрать в PF06/PF09. Основная проверка #367 и F10 #8 требуют подтверждения.

## PF02 — первые результаты независимой сборки

F10 #8 ([run](https://github.com/djakuzi/babylon-js-ai/actions/runs/48772851791)) на SHA c40048f80fd801c868b1236e263d509a1200278c завершился success после переноса Academy. Общий CI #367 отменён последующим push; #368 на e7a9062 пока pending. Technical Documentation #1 ([run](https://github.com/djakuzi/babylon-js-ai/actions/runs/48773423500)): npm ci success; 7 unit tests, 0 failures; TypeScript success; client/server compile success; production build blocked by exactly two broken links: /docs/search/ relative to new base, and historical fixture link outside docs. Исправлены ссылка /search/ и ссылка на точный сохранённый fixture в теге v2.1.1; историческая команда и результаты не переписывались. Строгий onBrokenLinks=throw сохранён. Полный build и postbuild требуют повторной проверки. Selector triage также упал на старом требовании publicationApproved=false; Vite candidate завершился success. Не считать старые экспериментальные workflow регрессией Academy без дополнительных доказательств.

## PF02 — независимая сборка и сокращение зависимостей

Technical Documentation #2 ([run](https://github.com/djakuzi/babylon-js-ai/actions/runs/48773998935)), SHA 18bbc1e0168b5a36b20bfb179daabd0000e27ffb: success; npm ci, 7/7 unit tests, TypeScript, client/server build, 37 независимых маршрутов (36 документов + поиск), 436 production search entries; артефакт 16518125347. npm audit all/production: 30 Moderate, 0 High/Critical по порогу workflow. Это не полная приёмка advisory: требуется разобрать конкретные корни на новом lock, не переносить старые исключения автоматически. Academy #369 ещё pending. Для удаления неиспользуемого Babylon.js из Documentation создан временный read-only candidate workflow: npm генерирует lock в изолированной копии, проверяет отсутствие Babylon-пакетов и изменений сохранённых записей, выполняет независимую сборку и сохраняет точные manifest/lock, diff, SHA и raw audit. После успешного результата принять только сгенерированный npm кандидат; не редактировать lock вручную. Не публикует и не изменяет canonical checkout. Остальные инструменты разработки сохраняются до аудита PF06. PF02 остаётся в работе.

## PF02 — принятие npm-generated lock без Babylon.js

[Cleanup candidate #1](https://github.com/djakuzi/babylon-js-ai/actions/runs/48774541039), SHA bbc4c2a378d0c283bfb4cd5fe4973bf3c5ef03df, job 149946905811: success. npm удалил ровно node_modules/@babylonjs/core (1453 → 1452 lock entries), изменения остальных записей отсутствуют. Isolated npm ci, 7/7 tests, TypeScript, build, 37 routes и 437 production search entries — success. Artifact 16518680236. В каноническое дерево переносится точный опубликованный npm diff; независимо проверены SHA-256 исходного lock d7c73576d2d1e3fac1ecebd16b4dce5852e8bac2988b2435e6eb33cffc0883c7, итогового lock 58c5919807323ed1ca94e9218a0e74d7415fae46e482313a5c9fe07a65a29714 и manifest aeff620be998d3fdb1b04fd5ecb44b861fd6f678b9b898807458f1d4b5101904. Не новое ручное разрешение зависимостей. npm audit all/production: 30 Moderate, 0 High/Critical, три прямых корня css-what (1252497, 1252498, 1252499; GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff). Не считать их автоматически согласованными для нового lock; требуется проверка client graph и advisory review в PF09. Documentation CI #3 также success на предыдущем дереве. Academy #370 ещё pending. Повторный canonical CI обязателен. Academy не изменена, публикация не запрошена.

## PF02 — композиция статических приложений

Добавлены независимые от приложений scripts/release/compose-pages.mjs и compose-pages.test.mjs. Контракт: capture двух артефактов с SHA и полным списком SHA-256 файлов, verify входов, запрет symlink/спецфайлов, пересечения каталогов, reserved namespace и существующего output; Academy остаётся в корне, Documentation копируется только под docs/, затем повторная проверка полного состава и обоих release-info.json. Доказательства хранятся вне публичных каталогов. Unit-тесты включены в независимый CI Documentation; полный интеграционный Pages artifact, граф модулей Documentation и advisory gate ещё предстоят. Старый флаг publicationApproved сброшен в false: выпуск v2.1.1 неизменен, промежуточный main больше не авторизует публикацию незавершённой 3.0.0 даже при ручном запросе. Не включать флаг до итоговой приёмки. Не изменять исходники Academy и существующие проверки её артефакта. CI #371 был pending, Documentation #4 in progress при записи.

## PF02 — композиция в CI без деплоя

Technical Documentation #5 ([run](https://github.com/djakuzi/babylon-js-ai/actions/runs/48775292455)): 5/5 тестов композиции success; npm ci success; независимая проверка ещё выполнялась. Academy #372 pending из-за существующей concurrency: CI #365 ([run](https://github.com/djakuzi/babylon-js-ai/actions/runs/48772139588)) на 0f7ad50 ещё выполняет Inspector V2, его verify/routes/laboratories success. Не считать старый SHA приёмкой переноса. В основном CI добавлен reusable job Technical Documentation (самостоятельный npm ci, verify, audit), без дублирующего push-workflow; ручной запуск по-прежнему возможен. Оба producer job записывают release-info.json и полный inventory отдельно от public files; compose-preview скачивает их из того же workflow run, повторно проверяет прежний Academy client graph, композит и его полный manifest. Артефакты preview/evidence не являются публикацией. Deploy дополнительно зависит от compose-preview и содержит явный fail-closed шаг до PF09: пока старые deployment/public-check и advisory review не адаптированы к обоим приложениям, публикация невозможна даже при ошибочном изменении release flag. Этот временный блок удалить только вместе с полной заменой release pipeline и приёмкой PF09/PF10. Новый CI должен подтвердить интеграцию.

## PF02 — постоянный контракт изоляции приложений

На SHA 911c3092f7b3568a413c13cf3356651d247666e7 сравнение Git blob SHA со стабильным d100145 подтвердило: 195/195 файлов старого приложения присутствуют в apps/academy, 187 неизменны; 67/67 src и 35/35 tests побайтно совпадают, 73/79 scripts совпадают, остальные изменения — перенос путей и проверки границ, AGENTS и блокирующий release flag. 112/113 файлов curriculum/labs/examples неизменны, отличается только labs/AGENTS.md. У Academy нет добавленных файлов. Documentation имеет 16 собственных отслеживаемых файлов до данного теста. Старый CI #365 завершил browser, routes, laboratories и security success; это baseline до переноса, не PF03. CI #373 ([run](https://github.com/djakuzi/babylon-js-ai/actions/runs/48775689442)) стартовал и выполняет обе независимые установки.

В apps/documentation/scripts/application-boundaries.test.mjs добавлен статический AST-контракт для обоих приложений, запускаемый через обычный npm test Documentation: локальные manifests/locks/configs, точные registry dependencies, отсутствие Babylon в техническом дереве, разные baseUrl и канонические источники, отсутствие прямых sibling module imports и module aliases, запрет выхода технических модулей из своего приложения. Проверяются literal import/export/import type/require/require.resolve, относительные и @site пути, quoted CSS imports; runtime src не допускает computed module specifiers. Это не доказательство отсутствия всех возможных динамических FS-доступов или Webpack-алиасов; отдельные сборки и проверка client graph дополняют статический контракт. Три теста ещё должны пройти CI. Не менялись src Academy, её зависимости, контент и browser suite. Одинаковое историческое имя package.json обоих приложений временно сохраняется, согласованное переименование запланировано в PF06. Новый CI не отменяет выполняющийся #373 (main concurrency cancel-in-progress=false).

## PF02 — evidence клиентского графа Documentation

CI #373: technical-documentation/verify success на SHA 911c309 (5/5 composition tests, 7/7 docs tests, 37 routes, 440 search entries, standalone build and integrity artifacts 16518251898/16518336637); verify Academy success по npm verify и first-scene, standalone Lunar Outpost ещё строился. CI #374 pending. В Documentation добавлен собственный opt-in Webpack client graph plugin, который обходит в том числе concatenated/root modules, фиксирует SHA и SHA-256 всех emitted JS. CLI сверяет фактические JS и release marker, запрещает css-what/css-select/cheerio-select/cheerio/svgo/renderkid и @babylonjs модули в client graph. Четыре unit tests, producer verification и повторная проверка скачанного graph/артефакта перед compose-preview включены в CI. Не импортирует Academy. Результат ещё не подтверждён новым запуском; Moderate advisories не считаются согласованными до полного Security review, включая build-time exposure. Deploy остаётся заблокирован.

## PF02 — первая фактическая композиция и браузерный контракт

CI #373 ([run](https://github.com/djakuzi/babylon-js-ai/actions/runs/48775689442)), SHA 911c3092f7b3568a413c13cf3356651d247666e7: verify Academy success (331/331 tests, 78 learner routes, 72 lesson navigation checks, first-scene и Lunar Outpost builds, 328 files/241 JS chunks, no selector modules); technical-documentation success (37 routes); compose-preview success (492 files, reverified hashes; preview artifact 16519421242, integrity 16519645992). Browser/routes/laboratories ещё выполнялись, visual job skipped. Более новые architecture/client graph tests требуют отдельного CI, поэтому PF02 пока открыт. Для проверки реальной композиции добавлен composed-browser job: read-only Chromium test exact downloaded artifact, оба SHA markers, независимые индексы, learner-only navbar, техническая home/sidebar, все document routes и индексированные anchors через DOMParser, рабочий поиск и переходы по якорям, mobile drawer и overflow, browser runtime/HTTP errors. Старый Academy browser test по-прежнему проверяет standalone Academy с отсутствующим /docs/. Новая проверка обязательна для будущего deploy, но сам deploy заблокирован. Не считать написанный браузерный контракт пройденным без фактических результатов CI.

## Подготовка PF04 без изменения Academy

CI #373: routes success после переноса, browser дошёл до независимого Getting Started, laboratories in progress; #376 pending. Добавлен постоянный документ docs/apps/technical-documentation/index.md с описанием фактического независимого приложения, запуска, конфигурации, индекса, build и проверок. Обновлены текущие architecture/index, docs/index и описание Academy; убраны устаревшие утверждения о том, что Documentation ещё не создан. Старый slug /apps/documentation сохранён для Academy; новый /apps/technical-documentation однозначно относится к техническому приложению. Изменения только в проектных Markdown и техническом sidebar. Ожидается 38 технических маршрутов после добавления документа, проверка CI обязательна. Полный PF04, реорганизация истории и PF03 ещё не закрыты. Не изменять учебные исходники до завершения регрессии.
