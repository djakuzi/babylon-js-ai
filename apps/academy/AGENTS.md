# Образовательная платформа Academy
Перед задачей прочитать ../../AGENTS.md и ../../docs/project/architecture/index.md. Команды выполнять в apps/academy. Текст уроков Babylon.js хранится только в courses/babylon/curriculum; проектные материалы — в docs/project. Использовать клиентскую границу для Babylon.js, не инициализировать GPU в SSR. TypeScript strict, доступный UI, CSS Modules для локальных компонентов. Проверять npm run verify и браузерные сценарии. Не считать каркас сайта готовым релизом.

Снимок `src/curriculum/generated/academy.json` генерируется командой `npm run generate:curriculum`, автоматически перед dev/build/typecheck; не редактировать и не коммитить. При изменении реестров во время dev перезапускать npm run dev. Каталоги доступных уровней регистрирует `plugins/curriculum-routes.cjs`.

`src/generated/reference/` генерируется из courses/babylon/examples командой `npm run generate:references` перед dev/build/test/typecheck. Не редактировать или коммитить копии. При изменении канонической сцены перезапустить dev.

`src/generated/labs/` создаётся из `courses/babylon/laboratories/` перед dev/build/test/typecheck. Не редактировать generated; при изменении модели перезапустить dev. Unit-тесты импортируют канонические модели напрямую.

Проектные знания остаются в корневом docs/ и читаются в независимом Documentation или GitHub, не подключаются к учебному сайту. Не регистрировать в Academy отдельный project docs plugin, страницы /docs/, пункт меню, проектный поисковый индекс или копии Markdown. Независимое приложение Documentation размещается отдельно и не импортирует Academy. Postbuild и standalone browser checks запрещают их появление в Academy. При объединённой публикации проверять отдельно техническое приложение.

`src/generated/babylon-runtime/` создаётся из `courses/babylon/runtime/` и `packages/laboratory-core/` командой `npm run generate:babylon-runtime` перед dev/build/test/typecheck. Проекция включает viewport, 12 scene factories, 24 demonstration components, LabIdentity, course-owned learning-versions.json и 4 SVG illustration sources из courses/babylon/assets/illustrations. MDX и course pages подключают проекцию непосредственно через src/generated/babylon-runtime; прежние source adapters удалены. После изменения исходников перезапустить dev.

Каноническая документация приложения: [обзор](../../docs/apps/documentation/index.md), [генерируемые исходники](../../docs/apps/documentation/rules/generated-sources.md), [проверки](../../docs/apps/documentation/sections/verification.md). Новые правила и описания помещать в соответствующие rules/sections.

Учебный индекс содержит только доступные учебные MDX. Чистые операции учебного поиска принадлежат `packages/learning-core/search.mjs`; приложение сохраняет build-time чтение файлов, клиентский fetch и локальный v1 формат одного курса. Генератор копий проектных документов удалён; predev и prebuild очищают прежние публичные артефакты. Реализация технического поиска и её тесты принадлежат только Documentation. Standalone route и browser contracts сохраняют запрет проектных ресурсов в Academy.
