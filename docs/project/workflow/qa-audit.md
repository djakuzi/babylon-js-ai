---
slug: /project/workflow/qa-audit
---

# QA первого релиза — журнал

## Подтверждённое состояние

- Полный CI 69 уроков: run 47893994257, commit 6cb84f7. Production build, standalone first-scene, Chromium успешны.
- Все 72 MDX-файла прочитаны по commit 4b1e637; у каждого найдены slug, LessonPrerequisites, LessonProgress, KnowledgeCheck и упоминание практики/задания.
- Поиск по содержимому, исправление fallback прогресса и обработка ошибок update/reset: commit 4b1e637. Нужен CI этого изменения.
- Bootstrap lock: run 47896049977, commit 25fed1c. Все три lock-файла записаны. Строгий npm ci должен пройти в следующем полном CI.
- Все уроки review. Релиз не опубликован.

## Ручная проверка после структурного скрининга

Это признаки для ручной проверки, не автоматически подтверждённые нарушения. Подсказка/ориентир может содержать полноценные критерии. Теоретический или аттестационный урок может не нуждаться в отдельном примере кода.

| Признак | Кандидаты |
| --- | --- |
| Явный маркер критериев | introduction-frame, introduction-babylon, getting-started-first-scene, mathematics-axes, geometry-vertices, geometry-primitives, cameras-clipping, final-project-brief, final-project-build |
| Визуализация не распознана простым шаблоном | introduction-cpu-gpu, getting-started-setup, getting-started-first-mesh, engine-scene-scene, engine-scene-dispose |
| Нет отдельного TS/JS/bash-блока | practice-reproduce, final-project-brief, final-project-review |
| Нет внешней или внутренней ссылки | final-project-review |

## Техническая приёмка

Browser verification сохраняет реальные day/night изображения Outpost и отчёт routes.json с HTTP, темой, overflow, ленивой инициализацией и исключениями. Проверяются все 72 урока плюс главная, каталог, roadmap, learning, в desktop-dark и mobile-light (152 проверки). Скриншоты 12 представительных уроков в двух режимах — артефакт для визуального просмотра; автоматическая проверка не заменяет визуальную оценку.

В эталоне Lunar Outpost исправлена декоративная дверь на фасаде жилого модуля: стены теперь формируют реальный проём. Интерьер не оборудован, физика и столкновения не входят в Beginner.

Остаются: ручной аудит технического содержания и UI, проверка всех интерактивных режимов и прогресса после ready, проверка источников, Skills, публикация и проверка публичного URL.

## Ошибка первой полной сборки

Run 47895254686: unit-тесты, ESLint и TypeScript завершились до ошибки production build. MDX-компилятор сообщил end-tag-mismatch в beginner-final-project-build.mdx, строка 66: открывающие details и summary были на одной строке, а блок содержал несколько абзацев и code fence. Теги разнесены по отдельным строкам; требуется повторная сборка. Standalone Lunar Outpost в этом запуске не проверен, browser job пропущен.

## UI и проверка знаний

Добавлено детерминированное перемешивание вариантов по тексту вопроса и номеру попытки. Исходные индексы правильных ответов сохраняются. SSR и клиент используют одинаковый порядок. Навигация в конце каждого урока следует реестру и доступна также в review. Устаревший текст главной исправлен; добавлена ссылка на итоговый проект. Стили select/textarea, кнопок и длинных значений адаптированы для тем и мобильных экранов. Проверка в браузере ожидается.

## Разбор кандидатов структурного скрининга

- Семь практических заданий усилены конкретными наблюдаемыми критериями (frame, babylon, first-scene, axes, vertices, primitives, clipping). Часть уже имела подсказки, но критерии теперь явно отделены от ответа.
- CPU/GPU и setup получили разные схемы ответственности. First-mesh, scene, dispose используют прямые ссылки на ранее введённые лаборатории; дублировать их не требуется.
- Brief — спецификация и критерии сдачи, build — этапы реализации и проверка, review — рубрика. Не нужно искусственно добавлять код в спецификацию или рубрику. Practice reproduce использует живой код в RelayWorkshop и требует самостоятельную реализацию. В review добавлены ссылки на корректирующие уроки.
- Установка существующего примера в setup приведена к npm ci; создание нового проекта по-прежнему использует npm install.

Скрининг разобран, но это не означает полный аудит всех API и кода. Остаются проверка источников, визуальные артефакты и полный CI.

## Skills

Прочитаны все 12 инструкций SKILL.md и пять JSON-манифестов/настроек. Добавлены три автоматические проверки согласованности имён, ссылок, путей и подключения обоих marketplace. Запуск настоящих Codex/Claude Code в этом окружении не выполнен.

## Независимая браузерная приёмка

В commit b4e0a5e подтверждены строгий npm ci и production build всех 72 уроков (run 47896936880, шаг Verify success). В этой итерации разделены три браузерных задания CI: функциональные регрессии, аудит маршрутов и аудит лабораторий. Последний проверяет 25 представительских сценариев (24 компонента, SpacePivotLab в двух режимах) в desktop-dark/mobile-light, запускает реальный WebGL в 15 сценариях, ждёт первого успешного scene.render(), снимает Canvas и лабораторию, проверяет удаление Canvas. Схемы и рубрика снимаются без WebGL. Отчёт labs.json и PNG загружаются даже при дефектах. Это автоматический smoke, а не визуальная экспертиза изображения или доказательство отсутствия утечек GPU. Исправлен cleanup first-scene: очистка Engine при исключении фабрики, идемпотентность и снятие pagehide.

## Подготовка публикации

В run 47896936880 подтверждены Verify, First Scene и Lunar Outpost standalone build, загрузка preview. Браузерный результат ещё не подтверждён. Добавлены release-gate (три unit-теста), идентификатор SHA в артефакте, deploy только на main после всех четырёх проверок, public-check всех 76 маршрутов и индекса. Добавлен браузерный сценарий сохранения прогресса, синхронизации вкладок, удаления и отказа записи, активируется при ready. Проверить Settings → Pages через доступные инструменты не удалось (API endpoint недоступен); фактическая публикация не выполнена.

## Визуальный аудит CI 47896936880 и первая партия ready

Полный CI b4e0a5e завершён success: Verify, оба standalone и Chromium. Получен артефакт 16095891389 (documentation-qa): routes.json содержит 152 записи, 0 failures; вручную просмотрены 24 снимка страниц и два фактических Canvas-рендера day/night. Большинство снимков лабораторий показывают состояние до запуска, поэтому визуальная приёмка всех работающих 3D-сцен ещё не завершена. В Outpost обнаружены слабая читаемость ночной сцены, небольшой масштаб станции и скрытая за корпусом панель. Изменены обзорный пресет, заполняющий свет ночью, расположение панели (Z = −3,7 вместо +3,7), добавлены тонкие конструктивные детали, расширена поверхность. Спецификация синхронизирована, новый рендер требует проверки.

Прочитаны полностью девять уроков Introduction и Getting Started: проверены объяснения, примеры, ответы и практические критерии. Уточнены критерии выбора API, структура standalone и описание обработки ошибок. Первые 9 уроков переведены в ready для проверки реального прогресса; предыдущий полный CI включает их. 63 остаются review. Внешние URL ещё не проверены систематически; последние изменения и новый сценарий прогресса требуют CI.

Партия: beginner-introduction-graphics, beginner-introduction-frame, beginner-introduction-cpu-gpu, beginner-introduction-graphics-apis, beginner-introduction-babylon, beginner-getting-started-setup, beginner-getting-started-first-scene, beginner-getting-started-first-mesh, beginner-getting-started-minimal-app.

## Приёмка Engine & Scene и 3D Mathematics

Полностью прочитаны 14 уроков, проверены объяснения, примеры, ответы и расчёты; дополнительно сверены vectorMath, vectorScene, VectorLab, FrameLoopLab, LifecycleLab и resizeMath. Уточнено различие числа шагов и выполненных кадров, коэффициента hardware scaling и прямого множителя, очистки pagehide/ResizeObserver, положения центра куба и опоры, ортографического вида сверху и глубины. Убрано перекрытие маркеров и вырожденный отрезок для нулевого смещения; добавлены два unit-теста. Эти 14 уроков переведены в ready; всего 23 ready и 49 review. Изменения ещё требуют актуального CI. Внешние ссылки не проверены систематически.

## Визуальный аудит лабораторий

Run 47898778639, commit e7b39ba: verify, browser, laboratories завершились success; Lab audit 50 checks, 0 failures. Скачан артефакт 16097025682: 50 снимков интерфейсов, 30 снимков Canvas, labs.json. Просмотрены контактные листы всех 30 Canvas в desktop-dark/mobile-light. Найден дефект Frame Controller: после первого ручного кадра изображение куба отсутствует на обоих снимках, несмотря на отметку data-rendered. Для ручной лаборатории включён preserveDrawingBuffer, первый вызов ждёт scene.isReady(), добавлена проверка фактических бирюзовых пикселей после остановки. Причина может включать как очистку буфера, так и неготовность материалов; исправление требует повторного рендера. Остальные 28 Canvas показывают ожидаемую геометрию или намеренно отсутствующий контейнер Broken Scene; это просмотр стартовых состояний, не всех режимов. Снимки относятся к версии до последнего изменения Outpost и до исправления VectorLab.

## Приёмка Mesh & Geometry и Transformations

Прочитаны все 13 уроков, проверены упражнения, примеры и ответы; сверены GeometryExplorer factory/model, SpacePivotLab factory/model, CompositionLab и Transform Studio factory/parameters. Порядок Euler Y-X-Z в локальных осях сверен с официальной Rotation Conventions и TransformNode API. Уточнены общая геометрия и материал, эксперимент с индексами, допуск нормалей, опорная плоскость, отличие центра геометрии от начала, условие высоты после scaling. В Space/Pivot появились реальные показания мирового центра и pivot, с числовыми критериями и Chromium-проверками. Добавлены шесть тестов на Babylon NullEngine (без WebGL): вершинные записи, clone/unique, ComputeNormals, local/world, pivot, TRS. Эти тесты ещё не запускались в CI. 13 уроков приняты по содержанию: 36 ready, 36 review. Полный CI e7b39ba (47898778639) завершился success; следующий запуск 47900032080 завершился startup_failure без jobs, 47899704760 оставался queued. Новые тесты прогресса и сохранения одиночного кадра требуют актуального запуска. Систематическая проверка всех внешних URL не завершена.

## Приёмка Cameras и Lighting

Прочитаны все 16 уроков; сверены формулы проекции, target, FOV, clipping, различие управления камерой, направления и роли света. Проверены фабрики и UI CameraSimulator, NavigationLab, LightStudio. По официальным источникам сверены camera.fovMode и range локальных источников, ограничения StandardMaterial. В CameraSimulator добавлен расчёт глубин всех углов и статуса near/far с явным ограничением: боковые границы и перекрытие не проверяются. Ортографические границы пересчитываются только при изменении aspect/span; сброс орбиты снимает инерцию панорамирования. Код LightStudio теперь явно нормализует направление; число включённых источников отличено от фактического светового вклада. Уточнены десять уроков; все 16 приняты по содержанию, всего 52 ready и 20 review. Добавлены шесть тестов (пять используют Babylon NullEngine, один — чистую модель), проверки диапазона глубин в Chromium. NullEngine не проверяет визуальный свет. Run 47900263885, 47900090357 и 47900032080 завершились startup_failure без jobs. Check-suite endpoint недоступен через GitHub connector, точная причина не установлена. Последний успешный полный CI остаётся 47898778639. Новые изменения, прогресс и Frame Controller требуют успешного актуального запуска.

## Приёмка Materials и Debugging

Прочитаны все 13 уроков и восемь файлов лабораторий MaterialStudio/AlphaLab/BrokenScene/MetricsLab. Сверены модель прозрачности и API StandardMaterial, Inspector V2, Scene. Исправлено различие методик счёта: вершины и индексы теперь обе суммы по зарегистрированным Mesh; не утверждается, что это GPU-работа или память уникальной геометрии. AlphaLab показывает два прозрачных слоя в обратном порядке с непрозрачным фоном, без промежуточного округления. BrokenScene очищает устаревший снимок при изменении параметра и блокирует оценку до актуального снимка; добавлены visible, visibility, мировая позиция и pivot. Уточнены девять уроков. Добавлены семь тестов (пять с Babylon NullEngine, один Color3 API, один чистая композиция); браузерные проверки порядка слоёв и разности счётчиков для 200 кубов. 13 уроков приняты по содержанию: 65 ready, 7 review. Inspector V2 документирован, но установка и запуск фактического пакета 9.38.1 не проверены в standalone. Проверка внешних URL не завершена. Актуальный CI по-прежнему не подтверждён: последние доступные запуски startup_failure/queued, новые коммиты ещё не отображаются в списке запусков.

## Приёмка Practice и Final Project

Прочитаны последние семь уроков, сверены модели, фабрики и UI RelayWorkshop, Outpost, рубрики и standalone. Крыша Relay теперь квадратная при изменении размера, панели используют общий материал, направление света нормализуется, зазор мачты до крыши явно проверяется (0,05). Уточнены шесть уроков. В Outpost уникализированы имена деталей, платформа касается плоскости грунта. Черновик рубрики сохраняется локально с проверкой допустимых оценок, есть копирование отчёта и fallback ручного копирования. Добавлены пять unit-тестов и проверка восстановления рубрики после reload. Все 72 урока приняты по содержанию, реестр ready; это не подтверждает релиз. Найдена отдельная ошибка CI-конфигурации: после добавления NullEngine тесты больше не являются независимыми от npm-пакетов, но workflow запускал npm test до npm ci. До установки оставлена только проверка реестра, после установки npm run verify запускает весь набор тестов. Runner закреплён на Ubuntu 24.04. Эта ошибка не объясняет startup_failure без jobs. Последний успешный полный CI — 47898778639; текущий кандидат требует актуального CI, включая реальные рендеры, прогресс и публичную проверку. Систематическая проверка внешних ссылок и запуск Inspector V2/Skills в клиентах не подтверждены.

## Release Candidate — независимая регрессия

На SHA a46341f локально выполнены practice.test.mjs и outpost.test.mjs: 21 passed, 0 failed, 0 skipped. Использованы Node 22.16.0 и точные копии четырёх Git blobs: practiceModel 4a9676067f68fbb779e61a9851e99f67b15c9bfe; outpostModel 3522479da22aa4d2de264ad8dd44fad3788221e8; practice.test a8398e5f2057e4e8d37835cb60223134446c0067; outpost.test 4d54d202a4b7b91d354705a670e67811756863ac. Контроль git hash-object совпал. Полный npm ci локально недоступен: DNS не разрешает github.com и registry.npmjs.org. Проверены Markdown-ссылки /learn/beginner/ всех 72 уроков: отсутствующих идентификаторов нет. Добавлен отдельный беззависимостный inventory/валидатор ссылок и два unit-теста. Внешние URL инвентаризируются, а не объявляются проверенными по HTTP; часть официальных страниц Babylon.js проверена поиском/открытием, полная внешняя проверка остаётся.

На момент проверки шесть последних Actions runs startup_failure без jobs, 47899704760 остаётся queued, у a46341f нет зарегистрированного push-run. Последний полный успешный CI 47898778639 относится к e7b39ba. Для development/PR включена отмена устаревших запусков по concurrency, main сохраняет последовательную публикацию. Это предотвращает накопление устаревших проверок при работающем Actions, но не гарантирует устранения startup_failure. Не ослаблять release gate, не переносить development в main до зелёного CI и визуальной приёмки.

## Восстановление CI и проверка API-ссылок

Run 47902824341 (f2f28c2) выполнил verify до установки зависимостей: 101 тест прошёл, три тестовых файла не загрузились с ERR_MODULE_NOT_FOUND @babylonjs/core. Это подтверждает ранее исправленную ошибку порядка npm ci, а не результат выполнения 19 отдельных Babylon API-тестов. Run 47903376971 (79c9723) прошёл установку npm ci и перешёл к Verify; итог на момент проверки ещё не известен. Run 47903508911 (a46341f) pending. Actions начал исполнять jobs после предыдущих startup_failure. У dc68560 пока нет pull_request run; PR #1 открыт как draft и mergeable, не слит.

На dc68560 локально повторно выполнены 23/23 теста (Practice 9, Outpost 12, lesson-links 2), 0 ошибок/пропусков. Шесть файлов проверены git hash-object: четыре ранее зафиксированных blob и lesson-links.mjs b575c8edc8d1151939ecd1bcdaac09737870d0d3, lesson-links.test.mjs 96eca6619623a574ae97fe93945f16498a389f47. Результаты CI и локального прогона частично пересекаются; их нельзя складывать. Полный тестовый набор всё ещё требует проверки актуального SHA.

Проверены страницы TypeDoc для StandardMaterial, Color3, Color4, Scene, AbstractMesh, TransformNode, Engine в пространстве @babylonjs/core; приведены 14 ссылок в 11 уроках к этому пространству имён. Проверены также ES6/NPM Support, The Very First Step, Babylon.js and React, GlowLayer, Optimizing Your Scene. Старые BABYLON URL не объявляются несуществующими: некоторые доступны как legacy; новое пространство соответствует используемому пакету. Это частичная проверка внешних источников, не полный HTTP-аудит. Изменения касаются только ссылок и журнала, не API-примеров.


## RC d012f41 — confirmed regression and mobile catalog fix

Development run 47904674198: verify success (127/127 tests, npm ci, typecheck/lint, Docusaurus and both standalone builds); browser success (progress persistence, cross-tab update, deletion and storage fallback, catalog and lab interactions, rubric reload); laboratories success (50/50 scenarios). Route audit 151/152: only mobile-light catalog at width 390 overflowed horizontally; no JS exceptions, HTTP 200, no premature Canvas. The screenshot in artifact 16097697409 shows the long resume button extending past the viewport. CSS now wraps the full title and constrains catalog grid children; added explicit width 320/390 resume-button and page overflow assertions and overflow element diagnostics. Re-run the entire gate; do not waive the failed route.

Downloaded exact preview artifact 16097742826, zip CRC valid, release-info.sha d012f41cd42633edfd14282ed8e1426c45384d38, search index contains 72 lessons, 76 expected route HTML files present with headings, 72 progress selects, 77 distinct internal page-link targets and 3 asset references inspected without missing targets. This is static HTML validation, not browser execution. Local Chromium blocked navigation to loopback by administrator policy; no local runtime success claimed.

Downloaded lab artifact 16098693471: labs.json 50 checks, no failures. Frame Controller manualFrameVisible true in both desktop-dark and mobile-light; inspected actual desktop frame screenshot showing the cube after pause. Inspected updated desktop Outpost render: solar panel is visible on the near side and station fills the frame better. The browser test confirmed day/night image change. Remaining: inspect current night render and complete current-SHA route/visual gate, external URL review and Pages deployment.


## RC — source links and night render

Inspected the actual night render from functional artifact 16098732376 (d012f41). The updated station is readable in night mode, with solar panel, modules, beacon and entrance light visible. This confirms the revised composition, not all possible camera positions.

Static inspection of the same production HTML found a source-link defect: 72 lesson pages plus learning index use edit URLs ending in /edit/development/../../docs/learning/..., which resolve outside the repository edit path. The Docusaurus app is nested two directories below the repository root. Changed editUrl to a function mapping the relative docPath directly into docs/learning on development; the official plugin-content-docs configuration supports this callback. Route audit now checks the exact edit href of 73 documentation pages in both modes. External lesson references were not changed. The previous mobile catalog fix remains in place. These changes require a fresh CI; no claim of passing the new assertions yet.


## RC e1ceb815 — camera-projection browser exception

Push run 47907740079: verify, browser, routes succeeded (including repository-relative edit links); laboratories failed with 49/50 scenarios. Pull request run 47907754032 reproduced the same desktop-dark camera-projection failure: `e.transition is not a function` reported as pageerror. Canvas was rendered and unmounted in both failed rows; mobile-light camera-projection passed. The previous lab audit stored only exception messages, so the originating library was not established. The perspective lesson contains a Mermaid flowchart while the Camera Simulator component itself has no transition call. This is a plausible Mermaid/D3-related failure, not a confirmed root cause.

Replaced the simple flowchart in Perspective Projection with a responsive inline SVG showing a geometrically proportional vertical frustum section (H at d, 2H at 2d), accessible name and caption, without runtime diagram dependencies. Babylon.js camera logic and the numerical experiment are unchanged. Lab audit now asserts the new diagram is visible in both modes and records exception stacks alongside messages, including failures encountered before the final assertion. Existing zero-pageerror and Canvas lifecycle requirements are retained. The change needs a fresh complete CI and visual check; no failure is waived. Main remains unchanged, PR #1 remains draft.
