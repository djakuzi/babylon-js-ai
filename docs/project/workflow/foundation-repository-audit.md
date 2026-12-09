---
slug: /project/workflow/foundation-repository-audit
---

# F01 — Первичный аудит репозитория

Срез: e89e2e8b1c8371ed397731ca1a4eeb8192d69a06. Проверено дерево Git через recursive tree API (truncated=false), выборочные исходники и соответствие реестра путям. Это первичный архитектурный аудит, не финальная техническая, педагогическая или визуальная приёмка.

## Инвентарь

| Область | Файлов |
| --- | ---: |
| Всего отслеживаемых blobs | 240 |
| docs/learning | 74 |
| docs/project | 10 |
| apps/documentation/src | 69 |
| apps/documentation/scripts | 29 |
| apps/documentation/tests | 4 |
| apps/documentation/examples | 17 |
| Отдельные SVG/PNG/JPEG/WebP/GIF | 0 |

Отсутствие отдельных изображений не означает отсутствие иллюстраций: inline SVG, Mermaid, Canvas, CSS и WebGL требуют инвентаризации исходников и фактического рендера. Не выставлять визуальные оценки на основании расширений или smoke-тестов.

## Реестр учебных материалов

| Модуль | Уроков | Ready | Независимо оценено |
| --- | ---: | ---: | ---: |
| introduction | 5 | 5 | 0 |
| getting-started | 4 | 4 | 0 |
| engine-scene | 6 | 6 | 0 |
| mathematics | 8 | 8 | 0 |
| geometry | 6 | 6 | 0 |
| transformations | 7 | 7 | 0 |
| cameras | 9 | 9 | 0 |
| lighting | 7 | 7 | 0 |
| materials | 8 | 8 | 0 |
| debugging | 5 | 5 | 0 |
| practice | 4 | 4 | 0 |
| final-project | 3 | 3 | 0 |
| Всего | 72 | 72 | 0 |

MDX-файлов: 72. Отсутствующих: 0. Неучтённых: 0. Сопоставление путей не доказывает корректность текста и содержания. Исторический ready сохраняется до определения модели повторной приёмки.

## Лаборатории

В tests/lab-audit.cjs найдено 25 сценариев: 15 WebGL, 10 без WebGL. Это тестовый список, не доказательство полного охвата всех визуальных компонентов.

| ID | Опорный маршрут или урок | WebGL | Педагогическая приёмка |
| --- | --- | --- | --- |
| raster | beginner-introduction-graphics | нет | не выполнена |
| frame-explorer | beginner-introduction-frame | нет | не выполнена |
| first-scene | beginner-getting-started-first-scene | да | не выполнена |
| frame-controller | beginner-engine-scene-render-loop | да | не выполнена |
| resize | beginner-engine-scene-resize | нет | не выполнена |
| lifecycle | beginner-engine-scene-lifecycle | нет | не выполнена |
| vector | beginner-mathematics-vector-add | да | не выполнена |
| handedness | beginner-mathematics-handedness | нет | не выполнена |
| angles | beginner-mathematics-angles | нет | не выполнена |
| geometry | beginner-geometry-meshbuilder | да | не выполнена |
| indices | beginner-geometry-triangles | нет | не выполнена |
| transform | /labs/transform/ | да | не выполнена |
| space | beginner-transformations-spaces | да | не выполнена |
| pivot | beginner-transformations-pivot | да | не выполнена |
| composition | beginner-transformations-composition | нет | не выполнена |
| camera-projection | beginner-cameras-perspective | да | не выполнена |
| camera-navigation | beginner-cameras-camera-controls | да | не выполнена |
| light | beginner-lighting-light-combination | да | не выполнена |
| material | beginner-materials-alpha | да | не выполнена |
| alpha | beginner-materials-alpha | нет | не выполнена |
| broken-scene | beginner-debugging-invisible-scene | да | не выполнена |
| metrics | beginner-debugging-basic-metrics | да | не выполнена |
| relay | beginner-practice-reproduce | да | не выполнена |
| outpost | beginner-final-project-brief | да | не выполнена |
| rubric | beginner-final-project-review | нет | не выполнена |

## Реестр наблюдений

Приоритет отражает риск для Foundation, а не утверждение о поломке стабильного v1.0.0. Все пункты открыты.

| ID | Приоритет | Доказательство (путь относительно корня) | Наблюдение / риск | Условие закрытия |
| --- | --- | --- | --- | --- |
| ARCH-001 | P1 | apps/documentation/docusaurus.config.ts; docs/learning/ | Уроки в docs, проектные материалы не публикуются отдельным docs plugin | Раздельные канонические источники и /learn/ + /docs/ с независимой навигацией |
| ARCH-002 | P1 | apps/documentation/src/curriculum/catalog.ts | Прямой import beginner.json; lessonUrl всегда /learn/beginner/ | Единый типизированный каталог уровней и маршрутов, сохранение прежних ID/URL |
| ARCH-003 | P1 | apps/documentation/scripts/validate-curriculum.mjs | registry.level и префикс ID жёстко beginner, путь MDX вычислен отдельно | Общая схема уровней, межуровневые prerequisites, единый resolver, проверки DAG |
| ARCH-004 | P1 | apps/documentation/scripts/search-index.mjs; src/pages/beginner.tsx (в приложении) | Индекс строится для одного уровня и целиком загружается по запросу; проектные docs не индексируются | Измерить сценарий шести уровней, единый контракт индекса, фильтры областей; разбивка только по данным замеров |
| ARCH-005 | P1 | apps/documentation/scripts/lesson-links.mjs; verify-public.mjs; release-gate.mjs | Маршруты, набор 72 уроков и 12 модулей закреплены вручную в разных проверках | Версионированный release manifest и проверка полного набора доступных маршрутов, включая docs и labs |
| ARCH-006 | P1 | apps/documentation/tests/route-audit.cjs; docusaurus.config.ts | Ссылки Edit this page и их тест указывают development | Одновременно изменить ссылки и тесты на main; проверить все страницы |
| ARCH-007 | P1 | apps/documentation/src/pages/roadmap.tsx | Шесть уровней заданы вручную, отдельно от каталога | Метаданные уровней из общего источника без дублирования |
| ARCH-008 | P1 | apps/documentation/src/curriculum/progress.ts; progressStore.ts | Декодер отбрасывает ID вне validIds; update перезаписывает весь ключ | Зафиксировать семантику validIds и миграцию; тест: прогресс других уровней не теряется при обновлении одного |
| ARCH-009 | P2 | apps/documentation/src/components/laboratory/SceneCanvas.tsx; src/runtime/; src/demonstrations/ | Жизненный цикл и сцены уже разделены частично, но находятся внутри Docusaurus приложения | Уточнить границы runtime и UI; сохранить lazy initialization и dispose; не извлекать пакет без причины |
| ARCH-010 | P2 | apps/documentation/examples/; docs/project/architecture/index.md | Standalone находятся внутри приложения документации; часть заявленных границ не отражена физически | Определить самостоятельность примеров и зависимостей, сохранить сборку обоих |
| QA-001 | P1 | apps/documentation/tests/route-audit.cjs | Скриншоты по 12 выбранным урокам; desktop-dark и mobile-light связывают два фактора | Полный визуальный реестр, скриншоты каждого объекта и покрытие обеих тем/размеров независимо |
| QA-002 | P1 | apps/documentation/tests/lab-audit.cjs | 25 опорных сценариев × 2 режима; проверка жизненного цикла/рендера не равна педагогической или геометрической приёмке | Отдельная рубрика каждой лаборатории и подтверждение числовых/визуальных результатов |
| QA-003 | P1 | apps/documentation/scripts/verify-public.mjs; src/pages/labs/transform.tsx | Публичный список из 76 маршрутов не содержит отдельный /labs/transform/ | Проверять полный генерируемый набор опубликованных маршрутов |
| VIS-001 | P1 | apps/documentation/src/demonstrations/mathematics/HandednessLab.tsx | Переключение LH/RH меняет символ Z и текст координат P, но сама точка P не показана графически | Согласованная схема базисов и отображение одной физической точки; числовой тест и снимки обеих систем |
| VIS-002 | P1 | apps/documentation/src/demonstrations/mathematics/vectorScene.ts; docs/learning/beginner/mathematics/beginner-mathematics-axes.mdx | Оси построены численно, концы отмечены сферами; в фабрике нет видимых текстовых меток XYZ. Опора только на цвет и текст урока снижает самостоятельную читаемость | Проверить фактический рендер, метки +X/+Y/+Z и origin, единый цветовой стандарт; доступность без цвета |
| DOC-001 | P1 | docs/project/architecture/index.md | Устаревший workflow development; декларируемая отдельная проектная навигация ещё не реализована | Обновить архитектуру после фактической миграции, отделить целевые решения от текущего состояния |

## Что сохранить

- Стабильные идентификаторы уроков, prerequisites и ключ babylon-academy:progress:v1.
- Чистые модели и scene factories, общие SceneCanvas/sceneContract/renderGate, отложенный запуск WebGL и cleanup.
- Закреплённые версии зависимостей, существующие unit и browser проверки, самостоятельные примеры.
- Исторические результаты v1.0.0 и неизменный стабильный тег.

## Следующие проверки

Прочитать все исходные MDX, перечислить каждую inline-визуализацию и импортируемый визуальный компонент с местом использования; отдельно оценить их фактические кадры. Проверить все оставшиеся инструкции и Skills на ссылки development. Изучить Blind и сопоставить архитектурные соглашения. До этого не утверждать окончательную структуру каталогов и не закрывать F01.

Ограничения: изучена выборка исходников, а не все 240 blobs; измерений производительности и браузерной приёмки в этом аудите нет. VIS-001/002 — наблюдения по коду, визуальные баллы не выставлены. ARCH-008 — риск при расширении на несколько уровней, не подтверждённая потеря текущего прогресса.


## Сверка исходных наблюдений после реализации Foundation

Сверка исходников на 2be03d9567a07b8f0834aacdc907ef2e36678125 и сохранённых доказательств: [№319](https://github.com/djakuzi/babylon-js-ai/actions/runs/48399994703) на 0f74004 — все 9 проверочных jobs success; [№321](https://github.com/djakuzi/babylon-js-ai/actions/runs/48406105396) на e1a210c — все jobs, кроме routes (226 direct routes success, отдельный roadmap focus timing failure). №322 subsequently completed 9/9 jobs success on 2be03d9; deploy/public-check skipped. Исторический инвентарь выше не является актуальным подсчётом Git tree.

| ID | Состояние в реализованном Beginner | Доказательство / остаток |
| --- | --- | --- |
| ARCH-001 | Принято в preview | docusaurus.config.ts: отдельные /learn и /docs, sidebar; №319 routes |
| ARCH-002 | Принято | catalog.ts использует createCatalog и lessonRoute из curriculum/core.mjs; №319 144 lessonNavigation records |
| ARCH-003 | Принято в реализованном объёме | №319 verify: second level resolves cross-level prerequisites, future level and cycle rejected; F10 отдельно |
| ARCH-004 | Частично; F10 | Раздельные индексы и области поиска реализованы, №319 project search 412 entries; измерение сценария шести уровней отложено |
| ARCH-005 | Принято в preview | release/manifest.json schemaVersion 1 и requiredLevels; №319 build route manifest 113 routes; public execution отдельно |
| ARCH-006 | Принято в preview | docusaurus.config.ts editUrl main для curriculum и docs; №319 route gate |
| ARCH-007 | Принято | roadmap.tsx читает curriculum/levels.json, тест шести уровней в №319 |
| ARCH-008 | Принято в проверенном объёме | №319 unit legacy Beginner progress survives edits and resets in another level; полноценный multi-level browser F10 |
| ARCH-009 | Принято в проверенном объёме | architecture-boundaries tests; чистые labs, SceneCanvas остаётся адаптером; F07 25/25, №319 labs/browser success |
| ARCH-010 | Принято | Оба standalone в examples, независимые lockfiles и сборки №319; generated references из канонических сцен |
| QA-001 | Принято | F06 74/74, №299 296/296; №319 все четыре visuals success |
| QA-002 | Принято | F07 25/25; №319 laboratories success; индивидуальные доказательства в журнале F07 |
| QA-003 | Реализация принята; F11 | verify-public.mjs использует loadRouteManifest, включая labs и project docs; публичное выполнение для нового SHA не было разрешено |
| VIS-001 | Принято | V011 97/100; Handedness Explorer: неизменная физическая точка при LH/RH, координата и ось Z меняются; отдельное заключение F07 |
| VIS-002 | Принято | V010 96/100; Vector Lab: фактические подписи положительных осей и числовые/визуальные проверки F07 |
| DOC-001 | Принято в preview | architecture/index.md описывает main и отдельные области; №319 project docs routes и project search |

Итого: 14/16 исходных наблюдений приняты в заявленном объёме, 2/16 имеют явно выделенный остаток ARCH-004 (F10) и QA-003 (F11). Это не утверждение, что вся новая версия готова или что нет иных дефектов. Актуальное полное дерево получено отдельной проверкой ниже; 240 blobs относятся исключительно к историческому срезу. Отдельные критерии F08, F09, F10 и F11 остаются в мастер-плане. См. [F06](foundation-visual-acceptance.md), [F07](foundation-laboratory-acceptance.md), [F08](foundation-ui-acceptance.md), [F09](foundation-quality-acceptance.md). Не изменять исторические строки, баллы и исходные SHA.


## Актуальный Git-инвентарь — 10 декабря 2026

GitHub Git Data API `git/trees/2be03d9567a07b8f0834aacdc907ef2e36678125?recursive=1`: truncated=false, 440 entries, 337 blobs, 103 trees, иных типов нет. Сравнение с 240 blobs первичного среза: +97. Это полная инвентаризация путей и типов, не утверждение о повторном прочтении содержимого каждого файла.

| Область | Blobs |
| --- | ---: |
| apps/documentation | 161 |
| curriculum | 79 |
| docs | 35 |
| examples | 19 |
| labs | 15 |
| .ai-core | 15 |
| .github | 4 |
| .agents / .claude | 2 |
| Корень | 7 |
| Всего | 337 |

Подсрезы: apps/documentation/src 62, scripts 56, tests 31; docs/project 26; curriculum/beginner 73 (72 MDX и registry.json). Реестр содержит 12 модулей, 72 уникальных ожидаемых MDX-пути; сравнение с Git tree: missing 0, extra 0. Отдельных SVG/PNG/JPEG/WebP/GIF нет; это не означает отсутствия визуализаций. В проверенных roots apps/documentation/build, .docusaurus, src/generated, src/curriculum/generated и examples/*/dist нет tracked blobs. 12 SKILL.md, пять AGENTS.md, три canonical package-lock.json. Точные lock Git blobs: documentation 4b6faa754b5b6649af936f4671c9519e15265bf9, first-scene 7766da864ea43e9ce7c785b40d7e9ec7f2fec933, lunar-outpost e84ecc020a746f2631b5dcef4d8a57b8fa695593. Этот инвентарь снимает ограничение отсутствия текущего дерева; F10/F11 остаются открытыми.

## Дополнение 10 декабря 2026 — завершение F10

ARCH-004 (P1) принят в синтетическом объёме на `b6616688b48c2b5032b50d2f5f6d1fec6cc47e1b`: [Scalability №3](https://github.com/djakuzi/babylon-js-ai/actions/runs/48430370293) success, 572 урока, 618 маршрутов, автоматические бюджеты, полнотекстовый поиск всех шести уровней, межуровневый прогресс и защита публикации. [Documentation №327](https://github.com/djakuzi/babylon-js-ai/actions/runs/48430370301): 304/304 тестов, 226/226 маршрутов, laboratories/browser/security success; visuals skipped по условиям workflow, предыдущая визуальная приёмка №323 сохранена. Доказательства и ограничения — [Issue #6](https://github.com/djakuzi/babylon-js-ai/issues/6). ARCH-008 дополнительно проверен в шестиуровневом браузерном сценарии. Разделение индекса по уровням не требуется по текущим бюджетам; повторить при существенном росте реального контента. Исторический срез 14/16 выше сохранён, актуальный итог 15/16; QA-003 остаётся открытым до публичного выполнения F11. Не считать синтетические материалы готовой учебной программой.
