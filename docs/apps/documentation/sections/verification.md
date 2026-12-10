---
slug: /apps/documentation/verification
sidebar_position: 6
---

# Проверки сайта

Все три lock-файла хранятся в Git. CI устанавливает зависимости через npm ci. Browser audit проверяет ожидаемые маршруты из общего manifest в двух текущих smoke-режимах (desktop-dark и mobile-light) и сохраняет JSON-отчёт и снимки представительных страниц. Скриншоты day/night Lunar Outpost сняты непосредственно с Canvas в браузерном сценарии. В жилом модуле проём двери построен из отдельных стен, без физики и готового интерьера.

Не смешивать автоматическое наличие рендера с оценкой геометрии и учебного результата. Общие критерии — [проверки кода](../../../project/code/rules/verification.md), текущий план — [Foundation](../../../project/workflow/foundation-plan.md).


## Граница учебного сайта

Postbuild проверяет полный учебный route manifest и отсутствие docs/, project-sources/ и project-search.json. Публичная приёмка проверяет отсутствие проектного меню в desktop/mobile и 404 для прежних публичных проектных ресурсов. Канонические Markdown остаются в GitHub.
