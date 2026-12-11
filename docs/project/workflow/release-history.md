---
slug: /project/workflow/release-history
sidebar_position: 3
---

# История релизов и доказательства

Стабильные релизы, их исходники и отчёты сохраняются в Git. Исторический отчёт описывает только проверенный в нём SHA; он не является действующим стандартом и не подтверждает автоматически более поздний коммит. Не перемещать опубликованные теги.

| Релиз | Назначение |
| --- | --- |
| [v1.0.0](https://github.com/djakuzi/babylon-js-ai/releases/tag/v1.0.0) | Первый публичный курс Beginner |
| [v2.1.1](https://github.com/djakuzi/babylon-js-ai/releases/tag/v2.1.1) | Стабильная версия Foundation; [полная проверка и публикация](https://github.com/djakuzi/babylon-js-ai/actions/runs/48648777412) |

## Архив приёмки Foundation

Следующие отчёты сохранены в неизменяемом снимке Git 23d1adac7af801bee23e49a6f569a538606e875f. Из актуального дерева технических документов они удалены: это завершённые исследования и доказательства, а не инструкции к текущей реализации.

| Материал | Источник |
| --- | --- |
| Architecture 2.0 — проектирование и миграция | [foundation-architecture.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/architecture/foundation-architecture.md) |
| Исследование структуры Blind | [foundation-blind-research.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-blind-research.md) |
| Индивидуальная приёмка 72 уроков | [foundation-curriculum-acceptance.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-curriculum-acceptance.md) |
| Содержательный аудит Beginner | [foundation-curriculum-audit.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-curriculum-audit.md) |
| Индивидуальная приёмка 25 лабораторий | [foundation-laboratory-acceptance.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-laboratory-acceptance.md) |
| Мастер-план Foundation | [foundation-plan.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-plan.md) |
| Техническое качество и AI-инструменты | [foundation-quality-acceptance.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-quality-acceptance.md) |
| Исходный аудит репозитория | [foundation-repository-audit.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-repository-audit.md) |
| Приёмка UI/UX | [foundation-ui-acceptance.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-ui-acceptance.md) |
| Индивидуальная приёмка 74 визуализаций | [foundation-visual-acceptance.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-visual-acceptance.md) |
| Исторический инвентарь визуализаций | [foundation-visual-inventory.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/foundation-visual-inventory.md) |
| QA первого релиза | [qa-audit.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/qa-audit.md) |
| План и итог первого релиза | [release-plan.md](https://github.com/djakuzi/babylon-js-ai/blob/23d1adac7af801bee23e49a6f569a538606e875f/docs/project/workflow/release-plan.md) |

Визуальный инвентарь, используемый тестами, находится в [актуальной фикстуре](https://github.com/djakuzi/babylon-js-ai/blob/main/apps/academy/tests/fixtures/beginner-visual-placements.md). Правила независимой приёмки — в [стандарте проверок](../code/rules/verification.md) и [стандарте урока](../content/lesson-standard.md).

## Открытые ограничения

Авторизованные сценарии Codex и Claude Code отслеживаются в [Issue #3](https://github.com/djakuzi/babylon-js-ai/issues/3); автоматизированная проверка manifests не заменяет фактическое выполнение. Остаточные advisory и их область воздействия — [Issue #4](https://github.com/djakuzi/babylon-js-ai/issues/4). Визуальная приёмка Chromium в desktop/mobile не является доказательством работы на всех браузерах, физических устройствах или полной доступности.

[Все релизы](https://github.com/djakuzi/babylon-js-ai/releases) · [Changelog](https://github.com/djakuzi/babylon-js-ai/blob/main/CHANGELOG.md)

## История экспериментов с зависимостями

Одноразовые workflows удалены из актуальной конфигурации после принятия проверенных версий либо завершения конкретного исследования. Их воспроизводимые исходники сохранены в Git; это не подтверждение безопасности более позднего lock.

| Эксперимент | Неизменяемый исходник |
| --- | --- |
| babylon-dependency-candidate | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/babylon-dependency-candidate.yml) |
| combined-dependency-candidate | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/combined-dependency-candidate.yml) |
| dependency-candidate | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/dependency-candidate.yml) |
| documentation-dependency-candidate | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/documentation-dependency-candidate.yml) |
| katex-dependency-candidate | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/katex-dependency-candidate.yml) |
| selector-dependency-triage | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/selector-dependency-triage.yml) |
| typescript-eslint-dependency-candidate | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/typescript-eslint-dependency-candidate.yml) |
| technical-documentation-cleanup | [Сценарий](https://github.com/djakuzi/babylon-js-ai/blob/8a2cdc6d8d794b01e70691411bec269a91f9a827/.github/workflows/technical-documentation-cleanup.yml) |

Текущая процедура — [изменение дерева зависимостей](../code/rules/dependencies.md#изменение-дерева-зависимостей). Остаточные selector advisory не закрыты удалением диагностического workflow: сборки сохраняют проверки фактических графов, а [Issue #4](https://github.com/djakuzi/babylon-js-ai/issues/4) остаётся источником открытых ограничений.

## Архив разделения приложений

Временный [Reference inventory workflow](https://github.com/djakuzi/babylon-js-ai/blob/038aa72e14484655b77ad8a8a6f6186acf7f2a17/.github/workflows/product-finalization-inventory.yml) завершил исследования структуры и зависимостей. Он не является частью текущего release gate. Неизменяемые доказательства:

| Проверка | Источник |
| --- | --- |
| Исходная инвентаризация всех tracked файлов | [Inventory #1](https://github.com/djakuzi/babylon-js-ai/actions/runs/48772406995) |
| Очистка исторических документов | [Inventory #3](https://github.com/djakuzi/babylon-js-ai/actions/runs/48779078813) |
| Отсутствие прямых потребителей устаревших файлов Academy | [Inventory #4](https://github.com/djakuzi/babylon-js-ai/actions/runs/48781095140) |
| Проверка архивных ссылок и npm-кандидат Documentation | [Inventory #6](https://github.com/djakuzi/babylon-js-ai/actions/runs/48781875254) |
| Базовая регрессия разделённых приложений | [CI #390](https://github.com/djakuzi/babylon-js-ai/actions/runs/48794756601) |
| Проверка масштабируемости и 127 бюджетных критериев | [F10 #10](https://github.com/djakuzi/babylon-js-ai/actions/runs/48795232246) |

Эти свидетельства относятся к конкретным историческим SHA, не к будущему выпуску. Действующие проверки маршрутов, границ приложений, генерации, client graphs, безопасности и масштабируемости остаются в штатном CI.
