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
