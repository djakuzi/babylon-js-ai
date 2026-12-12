---
slug: /apps/documentation
sidebar_position: 1
---

# Образовательная платформа Academy

Docusaurus — приложение представления учебных материалов, не их каноническое хранилище. Общий registry определяет источники зарегистрированных курсов; Academy строит scoped снимки, каталог, навигацию и поиск. Текущие course-specific источники — `courses/babylon/`. Общие контракты находятся в `packages/learning-core/` и `packages/laboratory-core/`. Проектные знания docs читаются в [независимом приложении Documentation](../technical-documentation/index.md) или в GitHub, не в Academy. Общее устройство описано в [архитектуре платформы](../../project/architecture/index.md).

| Раздел | Содержание |
| --- | --- |
| [Запуск и сборка](sections/setup.md) | Версии, локальная разработка, CI и примеры |
| [Навигация](sections/navigation.md) | Учебный Docs Plugin, каталоги уровней, маршруты |
| [Генерируемые данные](rules/generated-sources.md) | Источники истины и производные артефакты |
| [Поиск и прогресс](sections/progress.md) | Индекс, локальное состояние и рубрика |
| [Проверки сайта](sections/verification.md) | Сборка, browser, routes и laboratories |

Курс Babylon.js имеет отдельные технические описания: [runtime](sections/runtime.md), [лаборатории Beginner](sections/laboratories.md), [самостоятельные примеры](../../examples/index.md). Эти реализации не являются универсальными контрактами платформы.

Описания реализации отражают состояние ветки main; прохождение проверки указывается отдельно в CI и журнале приёмки.


Этот раздел описывает Academy. Исторический публичный slug /apps/documentation сохранён для совместимости ссылок; фактическое приложение находится в apps/academy/.
