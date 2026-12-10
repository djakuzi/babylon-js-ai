---
slug: /project/workflow/foundation-plan
---

# Beginner Foundation 2.0 — мастер-план

Статус: начат, 8 декабря 2026 года. Цель: довести Beginner до эталонного качества и создать масштабируемый фундамент для шести уровней. До приёмки Foundation не реализовывать Junior–Boss. Версия v2.0.0 — рабочая цель, окончательная схема версий определяется соглашением.

## Исходная точка

Stable v1.0.0: 13740d2dd9d1be695a1a2126a2344440693516dc. 12 модулей, 72 урока, 25 лабораторий, два standalone-примера, 12 Skills. Предыдущая приёмка зафиксирована в [истории первого релиза](release-plan.md). Она не заменяет независимую проверку качества Foundation.

## Процесс

Работа непосредственно в main по указанию владельца. Development и QA-ветки не изменять, исторические теги не перемещать. Каждый логически целостный шаг фиксировать коммитом; перед изменением изучать инструкции, зависимости, проверять текущий SHA. CI проверяет обычный push; публикация только по явному запросу после release gate: ручной publish=true либо отдельная строка `[publish-release]` в HEAD-коммите main с валидным release/request.json. Автоматический стабильный релиз создаётся только после успешной публичной проверки. Blind — только read-only референс.

## Этапы

| ID | Этап | Результат и условие выхода | Статус |
| --- | --- | --- | --- |
| F00 | Подготовка | Правила main, защита Pages, мастер-план, baseline | Выполнен: [CI 47934572164](https://github.com/djakuzi/babylon-js-ai/actions/runs/47934572164), 4 success, deploy/public-check skipped |
| F01 | Discovery | Полная инвентаризация дерева, зависимостей, кода, уроков, лабораторий, визуальных материалов, UX; реестр дефектов с доказательствами | Сверено: [реестр 16 исходных наблюдений](foundation-repository-audit.md) — 14/16 приняты в реализованном Beginner, исторически два остатка в F10/F11; ARCH-004 закрыт F10, QA-003 остаётся F11. Полное актуальное дерево 2be03d9: 337 blobs, truncated=false, 72/72 MDX paths, 0 missing/extra. Исторический инвентарь сохранён; F08/F09 отдельно |
| F02 | Blind research | Сравнить документацию, AGENTS, AI, CI, структуру, навигацию; матрица перенести/адаптировать/отказаться | Выполнен: [матрица применимости](foundation-blind-research.md); прототипы в F03–F04 |
| F03 | Architecture 2.0 | ADR, карта зависимостей, поэтапная миграция, стабильные IDs/URL/прогресс, отсутствие циклов | Реализация M01–M06.5 подтверждена в Beginner scope: [архитектура](../architecture/foundation-architecture.md), №319 и №322 9/9 jobs success; 300/300 tests, 113 routes, обе standalone-сборки, синтетический второй уровень и границы проверены. F10 полномасштабный сценарий принят отдельно (см. F10) |
| F04 | Project docs | Публичный /docs/ с независимой навигацией, поиск, правила и знания о проекте, связь с реализацией | Принято в production preview №319: 35 проектных документов, 70 route/source checks, отдельный sidebar, поиск (412 записей), представительные desktop/mobile screenshots; №319 routes/browser success. Не считать новой публичной публикацией — F11 отдельно |
| F05 | Curriculum | Индивидуальная оценка всех исходных 72 уроков, prerequisites, формул/API, заданий и компетенций; исправления и повторная приёмка | Завершён: [журнал приёмки](foundation-curriculum-acceptance.md) 72/72, все 12 модулей. CI №292 all eight verification jobs success, 60/60 independent scenarios, 59 typechecked, actual Architecture close/reopen, Outpost bootstrap/dev/build and separate offline gate 90/100 (12 technical, 8 visual, 38 file hashes). История и ограничения в журнале. F06–F09 и release approval отдельно. |
| F06 | Visual overhaul | Реестр всех иллюстраций, индивидуальная оценка, точная геометрия, общий визуальный стандарт, повторная визуальная проверка | Завершён: [сводная приёмка](foundation-visual-acceptance.md) 74/74, №299 296/296, 1360 heading/1108 canvas entries, 3830 files present; 120 selected viewport PNG reviewed for last 18 placements. №322 four visual jobs success on 2be03d9. |
| F07 | Labs | Все 25 исходных лабораторий: педагогика, сцена/код, управление, reset, resize, lifecycle, ошибки и ресурсы | Завершён: [индивидуальная приёмка](foundation-laboratory-acceptance.md) 25/25; №299 50/50, Camera Navigation 26 actual states, 30 PNG reviewed, stationary pose preserved across resize, actual cleanup. Regression №303 48/50: Transform reset audit accidentally toggled fullscreen; corrected b0e8851; №309 labs 50/50, both Transform modes pass. №322 laboratories 50/50 success on 2be03d9. |
| F08 | UI/UX | Design system, чтение уроков, поиск, каталог, навигация, доступность, desktop/mobile, обе темы | Завершён в заявленном объёме: [матрица](foundation-ui-acceptance.md) 10/10; №322 Routes 226/226, 164 UI states, 16/16 keyboard scenarios, 48/48 contrast samples and all 16 focus PNG reviewed. Chromium representative scope, not full WCAG/physical touch/screen reader. №322 all 9 jobs success on 2be03d9; documentation commit regression separately |
| F09 | Quality & AI | Обновить стандарты, AGENTS, Skills, проверки структуры, учебных данных, визуальных моделей и сборки | Техническая приёмка подтверждена на 2be03d9: [журнал F09](foundation-quality-acceptance.md), [№322](https://github.com/djakuzi/babylon-js-ai/actions/runs/48419995507) 9/9; восемь audit scopes, 0 High/Critical, фактический Inspector lock audited; 12 Skills/5 AGENTS reviewed, AST checks passed. Остаточные Low/Moderate и overrides — Issue #4; внешняя авторизованная AI-приёмка — Issue #3 (не выполнена). Регрессия этого коммита документации отдельно |
| F10 | Scalability | Проверить синтетическую программу шести уровней (~572 урока как сценарий, не квота), сборку, поиск, прогресс и добавление уровня без переписывания приложения | Завершён в синтетическом объёме: [Scalability №3](https://github.com/djakuzi/babylon-js-ai/actions/runs/48430370293), 127/127 критериев, 572 урока / 618 маршрутов, межуровневый поиск и прогресс, publication gate блокирует fixture; [регрессия №327](https://github.com/djakuzi/babylon-js-ai/actions/runs/48430370301) на b661668: 304/304 tests, 226/226 routes, browser/labs/security success. Visuals skipped по условиям workflow; ранее №323 full visuals success. [Доказательства и бюджеты](https://github.com/djakuzi/babylon-js-ai/issues/6). Не проверяет реальные будущие GPU-лаборатории или CDN. |
| F11 | Acceptance | Независимая повторная приёмка, CI, публикация, публичная проверка, стабильный релиз | Открыт |
| F12 | Junior | Проектировать после F11, без дублирования Beginner | Заблокирован F11 |

Первичный аудит F01 должен охватывать содержание, визуализации и лаборатории до архитектурной миграции; детальный review и исправления выполняются F05–F08. Уточнения и обнаруженные дефекты сохранять в реестре, не скрывать за общими статусами.

## Объём работ и изменение этапа (8–10 декабря 2026)

Первоначальный этап по указанию владельца был ограничен F05–F09; после его закрытия продолжена работа над полным Foundation gate. F10 выполнен в изолированном синтетическом сценарии без реализации Junior–Boss. F11 открыт, publicationApproved=true после принятия pre-publication CI №343; публикация и публичная проверка ещё не выполнены. Решение продолжить обязательную проверку F10 вместо исключения из gate принято в рамках делегированной работы. Существующий полный release gate не считается выполненным автоматически.

Приёмка текущего этапа требует отдельных доказательств:
- F05: 72 индивидуальные оценки с обоснованием, проверкой примеров и самостоятельных заданий.
- F06: каждый объект инвентаря оценён по исходнику и фактическому рендеру в применимых режимах.
- F07: 25 индивидуальных заключений; реальные изменения состояния сцены, reset, повторный запуск, resize, ошибки, освобождение ресурсов.
- F08: проверка клавиатуры, фокуса, контраста, адаптивности, поиска, каталога, навигации и обеих тем; автоматизация не заменяет ручную проверку.
- F09: синхронизация правил и Skills с фактической архитектурой, критериями доказательности и проверками CI.

Для каждого заключения сохранять SHA, метод, наблюдаемый результат и открытые ограничения. Не повышать статус до «принято» при отсутствии доказательств.

## Целевая структура (частично реализована: curriculum)

- curriculum/: канонические учебные материалы и данные программы, шесть уровней; ресурсы рядом с уроками.
- docs/: знания о проекте. По аналогии с Blind тематический index.md, rules/, sections/ только при необходимости. Проектные правила, архитектура, приложения, устройство учебной программы, лабораторий, дизайн, качество, ADR, процесс.
- apps/documentation/: Docusaurus, навигация, композиция UI; /learn/ для уроков и /docs/ для документации.
- labs/, examples/: самостоятельные лаборатории и примеры, если границы подтверждены аудитом.
- packages/: только независимые модули с реальными потребителями. Не добавлять монорепозиторную инфраструктуру ради структуры.
- scripts/, tests/, .ai-core/, .github/: инструменты и проверки в соответствии с их реальной областью ответственности.

Сохранить существующий реестр как один источник истины или мигрировать его без параллельных канонических копий. Сохранить публичные маршруты /learn/, /beginner/, стабильные ID, prerequisites, старые ключи прогресса либо предоставить проверенную миграцию. Не добавлять backend без основания.

## Аудит и приёмка

Реестр дефектов: ID, область, путь/ID урока/визуализации, наблюдение, доказательство, критичность P0–P3, исправление, критерий и результат повторной проверки. P0 — ошибочное обучение или блокирующий дефект; P1 — существенный недостаток; P2 — улучшение; P3 — косметика. Непроверенные элементы явно отмечать.

Оценка урока из 100: техническая корректность 20, понятность 15, педагогическая ценность 15, примеры 10, иллюстрации 15, последовательность 10, практика 10, отсутствие воды 5. Неприменимые критерии обосновывать и нормировать оставшиеся веса. Проверять объяснение, ментальную модель, runnable-примеры, задания и обратную связь.

Оценка визуализации из 100: математика 30, геометрия 25, педагогика 20, читаемость 10, композиция 10, адаптивность/темы 5. Неприменимые критерии обосновывать и нормировать. Для каждого объекта: ID, потребители, исходник, назначение, баллы, обоснование, решение оставить/исправить/заменить/удалить. Проверять геометрию, проекцию, handedness, координаты, подписи, сетку, цвета, стрелки и соответствие коду. Точные схемы строить из числовых данных, не полагаться на генеративные изображения. Проверять фактический рендер, а не только SVG/MDX.

Лаборатории: наблюдаемая учебная цель, предсказание результата, управление, соответствие коду, эксперимент, проверка результата, сброс и освобождение ресурсов. Проверять повторный запуск и реальные значения/кадры, не только факт создания Canvas.

Проходные баллы 90/100 — предлагаемый минимум; фактические ошибки недопустимы независимо от балла. Независимая проверка после исправлений, письменные обоснования, не выставлять оценки заочно.

## Release gate Foundation

- [ ] 100% исходных уроков, лабораторий и визуальных объектов проаудированы; инвентарь актуализирован после изменений.
- [ ] Все учебные и геометрические ошибки, P0/P1 устранены; оценка каждого урока и применимой визуализации не ниже 90/100.
- [ ] Новая структура, границы, документация /docs/, единые стандарты и Skills приняты.
- [ ] URL, поиск, прогресс, prerequisites, примеры, лаборатории, desktop/mobile и обе темы проверены.
- [ ] Нет циклических зависимостей, битых внутренних ссылок, незадокументированных обязательных исключений.
- [x] Синтетическая проверка шести уровней и измеряемые бюджеты сборки/поиска/клиентского JS приняты на b661668 (Scalability №3 и CI №327).
- [ ] CI, визуальная и содержательная повторная приёмка успешны на конкретном SHA.
- [ ] Явная публикация, публичная проверка SHA и всех маршрутов, stable release.
- [ ] Статус отдельной авторизованной AI-приёмки Issue #3 указан честно; установка/discovery не равны выполнению модельного сценария.

Не объявлять TASK_COMPLETED до выполнения Foundation gate. Решения, принятые без отдельного указания владельца, фиксировать с обоснованием. Не повторять успешные проверки без причины; повторять после релевантных изменений.


## Foundation 2.1 — развитие интерфейса до Junior

Foundation 2.0 принят в [Issue #6](https://github.com/djakuzi/babylon-js-ai/issues/6), стабильный v2.0.1 исправил порядок меню. Исторический план F00–F12 выше описывает дорелизные контрольные точки. Junior не начинать до завершения 2.1.

| Этап | Задача | Состояние |
| --- | --- | --- |
| V01 | Дизайн-токены и общие UI-компоненты | Реализован и проверен на CI №359 |
| V02 | Боковое меню, активная тема, прогресс | Реализован и проверен на CI №359 |
| V03 | Компактный каталог и прогресс модулей | Реализован и проверен на CI №359 |
| V04 | Единая визуальная структура урока | Реализован и проверен на CI №359 |
| V05 | Лаборатории: viewport, inspector, управление | Реализован и проверен на CI №359 |
| V06 | Мобильный интерфейс и клавиатура | Реализован и проверен на CI №359 |
| V07 | Главная и итоговый проект | Реализован и проверен на CI №359 |
| V08 | Дорожная карта навыков | Реализован и проверен на CI №359 |
| V09 | Версии обучения, совместимость и история | Реализован и проверен на CI №359 |
| V10 | Обновление Babylon.js после отдельной проверки | Реализован и проверен на CI №359 |
| V11 | Полный визуальный аудит и регрессия | Приёмка на CI №359; повторная проверка №360 перед отправкой запроса |
| V12 | Публикация Foundation 2.1 | Запрос v2.1.0: публикация только после полного CI/CD |

V09: одна политика learning-versions.json, точные версии в трёх манифестах и lock-файлах, Inspector использует ту же версию, метаданные видны на главной, каталоге, каждом уроке и в navbar. /versions/ объясняет границы совместимости и содержит историю с доказательствами. Не путать целевую версию с проверенной; не заявлять индивидуальную компиляцию всех фрагментов. При смене версии не копировать прежнюю приёмку на новый движок. V10 требует отдельно проверить API и примеры, лаборатории, Inspector, advisory review и визуальные материалы; новую запись истории добавлять только после доказательной приёмки.

Работа начинается с V09 по приоритету владельца. Текущий стабильный релиз не изменять до полной приёмки 2.1. Сохранить публичные URL, идентификаторы уроков, доступность, локальный прогресс и security gates.

V01: семантические токены в apps/documentation/src/styles/tokens.css; тема чтения отделена от палитры 3D viewport. Панели, поля, акцент, границы, радиусы, фокус и минимальный размер touch-target используют общие значения; существующие DOM-контракты сохраняются. Новые стили используют --academy-* вместо локальных копий палитры. Тесты проверяют определения и потребителей токенов, браузер проверяет вычисленные значения в обеих темах. Изменения композиции меню, каталога и лабораторий остаются отдельными этапами. V09 CI №347 обнаружил устаревший ожидаемый размер множества маршрутов (79 вместо 78); исправлено, проверка prerequisites отделена от ссылки на версию. Security пропущенного Browser не считается принятым.

V02: Docusaurus sidebar получает типизированные метаданные из реестра, обёртка DocSidebarItem использует существующий useProgress и сохраняет штатные ссылки, раскрытие и клавиатуру. Уровень и модули показывают решённые самостоятельные задачи / готовые уроки, отдельно от чтения и экспериментов; непроверенные темы не входят в знаменатель. Урок показывает конкретный milestone, активная ссылка выделена без зависимости от одного цвета. SSR не выдумывает локальный прогресс; после загрузки он синхронизируется с текущей и соседними вкладками. Project docs не затронуты. Добавлены модельные и браузерные проверки обеих тем; мобильные взаимодействия — V06. Не менять ключ LocalStorage и правила isApplied.

V03: каталог сохраняет все темы, порядок и ссылки, но по умолчанию раскрывает модуль следующего урока. Кнопки раскрытия/сворачивания используют aria-expanded и aria-controls; поиск раскрывает совпадения автоматически, его состояние не изменяет обычное раскрытие. Счётчики и полосы прогресса используют полное число ready-уроков модуля, а не отфильтрованный список; завершение = applied/mastered, как V02. Фильтр незавершённых задач исключает planned/review и applied/mastered. Добавлены карточка продолжения, групповое раскрытие, сброс фильтров, модельные тесты и проверки клавиатуры/фильтра в четырёх режимах. CI №348: Verify успешно (319/319, 72 sidebar/next/prev и точные версии); отдельная визуальная/браузерная приёмка пока не завершена.

V04: общая шапка выводит канонический номер уровня, модуля и урока, включая позицию в модуле; postbuild проверяет значения на каждой доступной учебной странице. Типографика, отступы, подписи схем, блок целей, самопроверка и этапы результата используют дизайн-токены, проектная документация сохраняет свои стили. Проверяемый ответ содержит текстовый результат и визуальную границу; quiz не выдаёт прогресс. Шкала показывает выбранную самооценку без автоматического присвоения предыдущих этапов. MDX-материалы и ссылки не изменены. CI №350: Verify 324/324, routes 228/228, laboratories, 4 visual jobs и security успешны; Browser остановился на прежнем имени resume link. Обновлены точный селектор и проверка ширины заголовка. CI №348: materials-emissive снял чистый фон при frames=4 и существующих enabled meshes. Гипотеза — незавершённая компиляция эффекта; добавлено ожидание scene.isReady() и трёх следующих кадров для этого варианта без изменения пиксельных критериев. Повторный запуск должен подтвердить исправление; причина пока не доказана.

V05: все 24 компонента (25 лабораторий с двумя режимами SpacePivotLab) используют общую идентичность: 3D/WebGL с точной версией Babylon.js, учебная модель без WebGL или самостоятельная оценка. Маркер не утверждает запуск GPU; остановленный viewport, loading/ready/lost/error и paused отмечаются фактическими состояниями. Панель параметров, числовые значения, fieldsets, цветовые поля, активные вкладки, код и задания оформлены общими токенами. Не добавлять декоративные элементы поверх кадров: сохраняются чистые пиксельные проверки и исходные сцены/модели. Fullscreen сохраняется там, где уже реализован (Transform Studio); глобальный Inspector или новый runtime не вводятся. Модельный тест покрытия компонентов и браузерная проверка 25 лабораторий/двух тем, UI-сценарии четырёх режимов. Финальная визуальная приёмка V11 обязательна.

V06: нативное мобильное меню Docusaurus использует общую ширину двух панелей, 44px для переключателей/ссылок и вертикальную прокрутку; существующие aria и порядок не изменяются. У каталога/уроков/версий улучшены узкие экраны 320px, минимальные размеры основных полей и кнопок, перенос текста; код прокручивается внутри блока. Лаборатории сохраняют native Babylon pointer gestures и lazy WebGL; контролы не накладываются на viewport. Добавлена отдельная браузерная проверка в Chromium с hasTouch/isMobile, 320 light и 390 dark: раскрытие каталога, меню, переход урока, реальные touch-жесты через CDP для прокрутки страницы и орбиты, неизменность world, release ресурсов, горизонтальная ориентация. Это эмуляция браузера, не физические устройства/iOS Safari. Предыдущий CI №351 Verify успешен; остальные проверки, включая гипотезу о компиляции emissive, ещё не завершены.

V07: главная стала точкой входа: фактические показатели Beginner из реестра, продолжение с первой неотмеченной самостоятельной задачи через общий learningResume (одинаковый алгоритм с каталогом), три прямых ссылки на эксперименты, отдельный блок Lunar Outpost с требованиями и рубрикой. Иллюстрация станции схематическая и подписана, не выдается за рендер или собственный результат студента. Никаких новых движков, canvas, запросов индекса или GPU на главной. Тесты проверяют новую/возобновляемую сессию, сброс, переходы и отсутствие canvas в четырёх режимах. Приёмка предыдущих этапов остаётся обязательной.

V08: вертикальная адаптивная карта шести уровней использует academy.levels для порядка, доступности и количества уроков; roadmap-profile.json содержит краткие описания навыков, входа и результата на основе существующей учебной архитектуры, а не новые реестры уроков. Тест сверяет покрытие и названия проектов с docs/project/curriculum/index.md. Для доступных уровней отображается локальный практический прогресс; planned не получают фиктивные ссылки, счётчики или требования разблокировки. Браузерные тесты четырёх режимов проверяют порядок, названия проектов, отсутствие ссылок будущих уровней, обновление и сброс прогресса. Junior и следующие уровни не реализованы. CI №351 прошёл Verify, routes, laboratories и четыре visual jobs; Getting Started завершён, Inspector выполняется. Новые CI №352–354 остаются в очереди.

V10: на 10.12.2026 официальный стабильный релиз Babylon.js — 9.39.0 (08.12.2026, https://github.com/BabylonJS/Babylon.js/releases/tag/9.39.0). Changelog: освобождение заменяемого EffectWrapper, сортировка opaque/alpha-test по текущей камере, изменения очистки camera target, fallback шейдеров, WebGPU и Inspector. Явных breaking changes для используемых Beginner API не заявлено, но это не доказательство совместимости. Введён read-only workflow babylon-dependency-candidate: npm разрешает ровно core 9.39.0 в трёх изолированных проектах, проверяет registry tarball/integrity, запрещает изменения посторонних lock entries, сохраняет оригиналы и candidate bytes/sha256, список ссылок на 9.38.1 и результаты verify/build. История 9.38.1 остаётся историей. Кандидат не деплоится. После успешного кандидата перенести точные байты, проверить все учебные ссылки/версии и запустить полный CI с Inspector 9.39.0. Любые новые advisory fingerprints требуют отдельной оценки, старые approvals не переносить автоматически. PublicationApproved=false до финальной приёмки Foundation 2.1; существующий публичный v2.0.1 не затронут. Не записывать 9.39.0 как проверенную версию до доказательной приёмки.

V10 candidate #1 (48571189549): npm resolution completed in all three projects, but same-step EVIDENCE_DIR was undefined because GITHUB_ENV only affects subsequent steps. Failed artifact is not accepted. Export both environment variables within the resolution step and rerun unchanged validation/build requirements.

V10 candidate #2 (48571857956): exact registry integrity and all three lockfiles passed, 328/328 unit tests passed on 9.39.0. Typecheck failed in V08 roadmap.tsx(32,155) TS2532 (previous indexed level could be undefined under noUncheckedIndexedAccess). Fixed using checked previous reference without assertions or compiler relaxation. Candidate checkout now uses full history and verifies clean detached worktree before resolution. Failed candidate #2 is not accepted; rerun full candidate build. Publication remains blocked.

V10 candidate #3: https://github.com/djakuzi/babylon-js-ai/actions/runs/48572884356, SHA 8976389333bfbb4655cf13d5e47a133c1b8ec346, artifact 16416924468. Success, 328/328 unit tests, 114 built routes, 72 sidebar/next/prev, both standalone builds successful. ZIP CRC and 13 manifest/lock/policy SHA256 independently checked; exact npm-generated candidate bytes reconstructed for transport and verified against Git blob SHA before updating main. Only core and root lock entries changed. New documentation lock SHA256 d7c73576d2d1e3fac1ecebd16b4dce5852e8bac2988b2435e6eb33cffc0883c7; prior advisory approvals deliberately retained without changing fingerprints until actual audit. Installation snippets and pinned Inspector source updated; historical 9.38.1 negative example preserved. Official 9.39.0 source confirms InspectorToken.dispose(): Promise<void>. History not extended until real regression acceptance. Full [visual-audit] mandatory, publication remains false.

V11 evidence: canonical candidate 242d7b4de8ba2b024726db38ed3bdf047103a7d2, CI #359 https://github.com/djakuzi/babylon-js-ai/actions/runs/48578949214. All ten verification jobs successful (publication jobs skipped by design). 328/328 tests, 228/228 direct route checks, 72 canonical lesson sidebars/links, 50/50 lab checks. Downloaded route evidence 16420937717 and reviewed ui-mobile (320 light, 390 dark, real CDP touch orbit, preserved world, navigation and disposal), ui-navigation/lessons/labs four modes, ui-sidebar two themes. Selected actual screenshot contact sheets reviewed: home, catalog, roadmap, started Transform Studio, sidebar progress in both themes; mobile drawer/orbit/landscape. This is representative manual review, not pixel-by-pixel inspection of every screenshot; all four automated visual jobs pass. Physical devices and Safari not tested. Security evidence 16423915844: all eight scopes pass High/Critical gate, six known root fingerprints identical to prior review apart from documentation lock digest. Reviewed actual candidate lock (only root/core changed); existing css-what consumers do not admit 8.1.0. Downloaded exact preview 16420589409 and graph evidence 16422252015: independently matched 494 file SHA256, 279 JS SHA256 and canonical graph digest, zero matched selector modules. Scope-specific approvals added, evidence https://github.com/djakuzi/babylon-js-ai/issues/4#issuecomment-7592477623; upstream risk not remediated, issue remains open. Release automation: bounded read-after-write visibility retry for tag/release, no write retry, conflict or API exception fails immediately, added tests. Earlier v2.0.1 creation succeeded but immediate list lookup failed, eventual visibility is plausible not proven. Publication still false; rerun exact candidate and verify advisory-review.passed before V12.

V12: подготовленный запрос v2.1.0 содержит новую запись истории с SHA проверенной базы CI №359, а не самоотсылку на SHA релизного коммита. Точный SHA релиза определяется GitHub Release и публичным маркером. Продвижение этого коммита в main допускается только после успешного CI №360 и подтверждения advisory-review.passed. Повторный полный CI релизного SHA, проверка артефакта, Pages, public smoke и неизменяемый тег обязательны. До завершения этих проверок выпуск не считать опубликованным.


## Foundation 2.1.1 — граница учебного интерфейса

V12 завершён: v2.1.0 опубликован 10.12.2026, CI [48595209963](https://github.com/djakuzi/babylon-js-ai/actions/runs/48595209963), SHA 5a20a38368dfaa16f626239fac1caf1101ea5fed; 114 публичных маршрутов, 11 public smoke checks, все 13 jobs success, тег указывает на проверенный SHA. Владелец потребовал убрать проектную документацию из учебного сервиса. Решение F04 о публичном /docs/ отменено для последующих релизов, его исторические свидетельства сохранены. Проектные знания остаются в GitHub. Учебная сборка исключает /docs/, project-sources/ и project-search.json; проверки защищают desktop/mobile меню, состав артефакта и отсутствие прежних публичных ресурсов. Учебные ID, URL, прогресс и версия Babylon.js не меняются. Запрос v2.1.1 подлежит полному release gate; не считать опубликованным до результата CI и public-check.

CI №362: 330/331 unit tests passed; the synthetic route fixture still expected 584 routes instead of 583 after removal of project search. F10 run #6 failed before npm ci because importing the route-inspection helper eagerly loaded cheerio through check-learning-navigation. Security lacked Inspector evidence after the Verify failure; no deployment took place. Follow-up fixes the count, keeps HTML navigation checks in postbuild via dynamic import, and checks project-asset exclusion in both isolated builds. Re-request v2.1.1 on the corrected SHA; no existing release tag is changed. Full CI and public acceptance remain required.

CI №363: F10 #7 success; intent, Verify and routes success. Browser verification step failed while other browser/visual jobs were still running; job log was not yet downloadable. Source inspection found a deterministic obsolete block in tests/browser.cjs that still opens /docs/, copies Markdown and exercises removed project search. Remove that block only, retaining the explicit 404 checks in public smoke and all learner/WebGL checks. The sidebar audit previously navigated to a retired URL without checking status; replace with explicit 404 plus successful catalog navigation and absence of lesson sidebar. Exact browser failure log remains to be confirmed; new SHA requires full regression and publication checks.
