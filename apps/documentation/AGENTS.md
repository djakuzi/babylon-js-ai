# Сайт документации
Перед задачей прочитать ../../AGENTS.md и ../../docs/project/architecture/index.md. Команды выполнять в apps/documentation. Текст уроков хранится только в curriculum; проектные материалы — в docs/project. Использовать клиентскую границу для Babylon.js, не инициализировать GPU в SSR. TypeScript strict, доступный UI, CSS Modules для локальных компонентов. Проверять npm run verify и браузерные сценарии. Не считать каркас сайта готовым релизом.

Снимок `src/curriculum/generated/academy.json` генерируется командой `npm run generate:curriculum`, автоматически перед dev/build/typecheck; не редактировать и не коммитить. При изменении реестров во время dev перезапускать npm run dev. Каталоги доступных уровней регистрирует `plugins/curriculum-routes.cjs`.

`src/generated/reference/` генерируется из корневых examples командой `npm run generate:references` перед dev/build/test/typecheck. Не редактировать или коммитить копии. При изменении канонической сцены перезапустить dev.

`src/generated/labs/` создаётся из `labs/` перед dev/build/test/typecheck. Не редактировать generated; при изменении модели перезапустить dev. Unit-тесты импортируют канонические модели напрямую.

Проектные Markdown из корневого docs подключаются отдельным plugin instance project (/docs/). Для каждого опубликованного .md указывать стабильный slug; route manifest проверяет все такие документы. AGENTS.md не публикуются. Новые разделы добавлять в sidebars.project.cjs; не смешивать учебный и проектный индекс поиска.

Каноническая документация приложения: [обзор](../../docs/apps/documentation/index.md), [генерируемые исходники](../../docs/apps/documentation/rules/generated-sources.md), [проверки](../../docs/apps/documentation/sections/verification.md). Новые правила и описания помещать в соответствующие rules/sections.

Проектный поиск — отдельный от учебного индекса маршрут /docs/search/. Production индекс строится после сборки из фактического HTML; dev — из Markdown без якорей. Не добавлять уроки в project-search.json и не коммитить производные индексы.
