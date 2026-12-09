---
name: documentation-development
description: Развивает Docusaurus, MDX, навигацию и поиск.
---

# documentation-development

Применяй при задаче, соответствующей description. Перед работой прочитай AGENTS.md и канонический документ `docs/project/architecture/index.md` от корня репозитория.

## Порядок
Проверь источники материалов и маршруты; используй штатные механизмы Docusaurus; проверь SSR, ссылки, baseUrl и production build.

Сохраняй разделение учебного и проектного поиска, канонических исходников и generated; сверяй route manifest и фактический production HTML.

## Ограничения и проверка
Не дублируй правила проекта, не выдумывай результаты проверок и не расширяй scope без необходимости. Применяй единый протокол `docs/project/code/rules/verification.md`. Отчитайся об изменениях, фактической проверке и оставшихся ограничениях.
