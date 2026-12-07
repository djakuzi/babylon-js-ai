---
slug: /apps/documentation/rules/generated-sources
sidebar_position: 1
---

# Правила генерируемых исходников

| Производный файл или каталог | Канонический источник | Команда |
| --- | --- | --- |
| src/curriculum/generated/academy.json | curriculum/levels.json и реестры | npm run generate:curriculum |
| src/generated/reference/ | три исходника сцен и модели в examples | npm run generate:references |
| src/generated/labs/ | чистые модели labs | npm run generate:labs |
| src/generated/project-docs/metadata.json и static/project-sources/ | проектные Markdown и Git-история | npm run generate:project-sources |
| static/project-search.json (dev), build/project-search.json (production) | проектный Markdown / фактические HTML-заголовки и текст | npm run generate:project-search / postbuild |
| static/search-index.json | доступные учебные MDX | node scripts/search-index.mjs |

Пути производных файлов указаны относительно apps/documentation. Не редактировать и не добавлять производные артефакты в Git. Генераторы запускаются штатными npm lifecycle-скриптами перед соответствующими проверками и сборкой. Если канонический источник изменён во время dev, перезапустить dev-сервер.

Не создавать независимый второй источник. Генерируемые копии TypeScript нужны для разрешения зависимостей внутри приложения; unit-тесты чистых моделей читают канонические файлы напрямую. Проверять актуальность и идентичность копий, отсутствие пропущенных файлов и устаревших артефактов. Изменения генератора проверять с чистого checkout.
