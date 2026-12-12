---
slug: /project/architecture
---

# Архитектура платформы

Цель: статическая русскоязычная академия 3D-инженерии, не справочник вызовов API. Основная аудитория знает JS/TS, HTML, CSS, npm, но не графику и линейную алгебру.

## Решения
- Docusaurus + React + MDX: генерация страниц и оболочки лабораторий; не привязывать учебный Babylon.js к React.
- Babylon.js на чистом TypeScript, WebGL как основной backend Beginner; WebGPU вводится по необходимости позже.
- Два самостоятельных приложения: Academy в apps/academy и [Documentation](../../apps/technical-documentation/index.md) в apps/documentation. У каждого собственный manifest, lock, Docusaurus config, интерфейс, тесты и build. Общая версия Node.js 22; обновления зависимостей подтверждаются независимой установкой и сборкой. Babylon.js используется в Academy и самостоятельных примерах, не в Documentation.
- `courses/babylon/curriculum/` — единственный источник текста уроков и учебных реестров Babylon.js. `packages/learning-core/` — общая модель и загрузчик; `courses/registry.json` определяет доступные курсы. `docs/project/` — проектные правила. `apps/academy/src/` — оболочка и учебная навигация; курс подключён через generated projection. `courses/babylon/runtime/` — Babylon viewport, контракт сцен, 12 фабрик сцен и 24 React-компонента демонстраций; `courses/babylon/learning-versions.json` — каноническая политика версий курса; `courses/babylon/assets/illustrations/` — SVG-иллюстрации и чистая модель изометрии; `packages/laboratory-core/` — чистые общие механизмы lifecycle. `courses/babylon/laboratories/` — чистые учебные модели без зависимостей от UI и движка. `courses/babylon/examples/` — независимые Vite-проекты; сайт генерирует копии их канонических сцен.
- Каталог уровней — courses/babylon/curriculum/levels.json, реестр Beginner — courses/babylon/curriculum/beginner/registry.json. Будущие уровни пока только в плане. Незавершённые уроки не показывать как готовые.
- Без сервера, аккаунтов и базы данных; прогресс хранится локально по стабильным ID и версии схемы. Состояние «прочитано» не означает подтверждённую компетенцию.
- GitHub Pages из main: Academy использует baseUrl /3d-academy/, Documentation — /3d-academy/docs/. Параметры сборки вычисляются из config/platform.json; новый публичный адрес подтверждается только после публикации. CI собирает приложения независимо и объединяет проверенные артефакты только в release tooling. Публикация требует явного запроса и release gate; промежуточный Product Finalization не публикуется.

Учебный поиск: чистые функции извлечения текста MDX, сопоставления запроса и проверки индекса находятся в `packages/learning-core/search.mjs`. Build-time индексатор читает источник курса, UI загружает индекс по запросу; общий модуль не импортирует приложения, движки или браузерные API. Индексы v2 раздельны по courseId; клиент проверяет identity до использования данных, planned courses/lessons не индексируются. Корневой v1 остаётся производной совместимой копией Babylon, технический поиск Documentation независим.

Самопроверка: `packages/learning-core/assessment.mjs` хранит нейтральный контракт вопроса и чистые операции над попыткой; состояние React, доступность, фокус и оформление остаются в Academy. Самопроверка не подтверждает самостоятельную компетенцию и не записывает milestones.

Контекст урока и предыдущий/следующий урок вычисляются в `packages/learning-core/navigation.mjs` из явно переданных каталога и политики URL. Academy сохраняет совместимые MDX entry points, а представления принимают каталог, routes и версию как параметры. Текущий composition root всё ещё выбирает Babylon; переход на multi-course storage и routes остаётся отдельной задачей.

Каталог уровня и отображение версии разделены на `LevelCatalogView` / `LearningVersionView` и текущие course adapters. Представления получают каталог, маршруты, описание, версию, путь индекса и snapshot прогресса извне; курс Babylon хранит собственные тексты каталога в `courses/babylon/presentation.json` и использует существующую version policy. Старый DOM marker версии сохраняется только адаптером. Персистентность прогресса и учебные индексы разделены по courseId.

Course-specific consumers загружают данные через loadRegisteredCourse(id). Прежний babylon-compatibility loader удалён; отдельный implemented-course-scope guard блокирует сборку и release при расхождении доступных курсов с реально реализованными Docusaurus routes. Guard не ограничивает независимые loaders, поисковые индексы и pure catalog. Текущий implemented scope — Babylon; новый production курс требует регистрации полноценного route/render/progress контекста.

Sidebar создаётся через `createCourseSidebar(courseId, catalog)`; customProps всех level/module/lesson items содержат courseId. Адаптер текущего docs plugin передаёт Babylon явно, sidebar progress игнорирует чужой scope до PF07. Route data каталога включает courseId и levelId; действующий page adapter отвергает неподдерживаемый курс. Legacy catalog redirects принадлежат только Babylon.

Учебные снимки генерируются раздельно в `src/curriculum/generated/courses/<courseId>.json`; общий `snapshot.mjs` проверяет schemaVersion и ожидаемый courseId перед построением каталога. Прежний `academy.json` не используется. Babylon sidebar и runtime adapter импортируют только собственный снимок; platform-catalog.json остаётся отдельной сводкой маршрутов. Генерация данных не означает готовность Docusaurus route/render integration второго курса.

CourseContext объединяет validated catalog, courseId, route policy, searchPath, presentation и version evidence. `courseContextModel.ts` не импортирует выбранный курс; `babylonCourse.ts` — текущий composition adapter. `useCourseContext` разрешает курс из pathname и deployment base, сверяет route data; только существующая Babylon landing явно получает его на root. Учебные компоненты и sidebar используют этот контракт. Общий PWA Root не получает eager course imports. Progress store получает courseId и readyIds из CourseContext; legacy Babylon pages сохраняют compatibility exports. Регистрация второго Docusaurus docs runtime ещё не реализована.

`apps/academy/course-registration.mjs` задаёт реализованные docs adapters и строит Docusaurus options из course descriptor, включая source/edit paths и route base. Babylon сохраняет default docs plugin ID; config пока отклоняет дополнительные registrations до подключения их runtime. Генератор catalog routes перечисляет implemented courses, legacy redirects только Babylon; штатный paginator проверяет lessonPaths активного CourseContext, а не глобальный Babylon catalog.

PF07: прогресс хранится в `3d-academy:progress:v2:<courseId>` как `{schemaVersion:2,courseId,lessons}`. Только Babylon при отсутствии v2 читает `babylon-academy:progress:v1`, фильтрует ready IDs и сохраняет v2, не меняя v1. Пустой v2 авторитетен после reset; чужой, повреждённый или более новый envelope не перезаписывается, используется fallback в памяти. Same-tab события и storage listener scoped по courseId/ключу. Изменения старым клиентом после миграции не синхронизируются обратно. Остальные ключи localStorage не затронуты.

Resume Learning использует `courseLearningResume(course, scopedProgress)`: проверяет идентичность снимка, агрегирует available/ready lessons в порядке реестра, возвращает per-level totals, следующий незавершённый урок и canonical href. Только applied/mastered считаются решённой задачей; review/planned не учитываются. Home Babylon сохраняет Beginner-specific resume, roadmap использует единую сводку, каталог использует тот же level helper. `useCourseProgress(course)` позволяет будущим platform cards читать явный scope, не подменяя активный маршрут. Новая главная и переключатель относятся к PF08.

Рубрика Lunar Outpost сохраняет исторический Babylon-specific ключ, независимый от progress v2; чтение не записывает черновик до явного изменения. Тема Docusaurus и PWA dismissal остаются платформенными, offline cache scoped по deployment path и release version (PF10). [Владение браузерным хранилищем](../../apps/documentation/sections/progress.md#владение-браузерным-хранилищем) фиксирует compatibility policy; storage-boundaries проверяет прямых потребителей canonical source.

PF08: корневая страница Academy отображает компактный `course-directory.json` (projection из platform catalog) без импорта course runtime/illustrations. Каталог `/courses/` использует общий CourseDirectoryCards. Babylon overview `/courses/babylon/` получает course-specific `overviewComponent` из course registration; прежняя насыщенная landing, схемы, практические примеры и Beginner resume перенесены без изменения уроков и URL. Root не выбирает Babylon автоматически; PWA-панель остаётся доступной на обеих страницах. Маршрутный inventory не расширен.

PF08: общий CourseDirectoryCards на root и /courses/ отображает персональную карточку через client-only CourseProgressSlot (dynamic import). Static directory не зависит от загруженного progress module; при ошибке chunk сохраняется overview link. CourseCardProgress получает context по явному courseId, использует общий useCourseProgress и courseLearningResume, не выбирает scope текущего URL. Loading/empty/started/completed/unavailable-storage состояния не меняют curriculum и milestones. F10 измеряет home после загрузки progress card.

## Интерактивность
MDX → LabContainer (React) → клиентский SceneCanvas → фабрика сцены на TypeScript. Контролы, метрики, код и состояние используют общий контракт. Не создавать общий универсальный движок лабораторий заранее: извлекать повторяемые механизмы после вертикального среза.
Импорт Babylon.js и создание Engine только в клиентской части; корректные resize, остановка рендера вне области видимости, освобождение подписок и ресурсов, обработка ошибок и статический fallback. Код примера должен соответствовать наблюдаемой сцене.

## Интерфейс
Главная со статической инженерной схемой без запуска WebGL, карта шести уровней, учебная навигация (/courses/babylon/learn/); проектные документы читаются в отдельном Documentation или GitHub и не включаются в учебную сборку, поиск по русскому и английскому, светлая/тёмная темы, мобильный режим, оглавление и переходы между уроками. Визуальный язык: инженерная лаборатория, читаемая типографика, оси X/Y/Z с текстовыми метками, минимум декоративного движения. Интерактивные примеры доступны с клавиатуры и touch; поддерживать reduced motion.

## Проверки
TypeScript, lint, валидация реестра и ссылок, unit tests, production build, браузерные тесты, ручная проверка сцен и мобильных размеров. Не выдавать неподтверждённый результат за проверенный.
