---
name: github-pages-deployment
description: Настраивает и проверяет CI и статическую публикацию GitHub Pages.
---

# github-pages-deployment

Применяй при задаче, соответствующей description. Перед работой прочитай AGENTS.md и канонический документ `docs/project/workflow/rules/git-and-release.md` от корня репозитория.

## Порядок
Проверь workflow и права; запусти production build и браузерные проверки; проверь baseUrl, прямые маршруты и фактический публичный URL.

Применяй канонические правила `docs/project/workflow/rules/git-and-release.md` и security gate; не запускай публикацию без явного разрешения и выполненных критериев.

## Ограничения и проверка
Не дублируй правила проекта, не выдумывай результаты проверок и не расширяй scope без необходимости. Применяй единый протокол `docs/project/code/rules/verification.md`. Отчитайся об изменениях, фактической проверке и оставшихся ограничениях.
