---
slug: /apps/documentation
sidebar_position: 1
---

# Образовательная платформа Academy

Docusaurus — приложение представления учебных материалов, не их каноническое хранилище. Источники сборки: courses/babylon/curriculum, courses/babylon/laboratories и courses/babylon/examples. Проектные знания docs читаются в [независимом приложении Documentation](../technical-documentation/index.md) или в GitHub, не в Academy. Общее устройство описано в [архитектуре платформы](../../project/architecture/index.md).

| Раздел | Содержание |
| --- | --- |
| [Запуск и сборка](sections/setup.md) | Версии, локальная разработка, CI и примеры |
| [Навигация](sections/navigation.md) | Учебный Docs Plugin, каталоги уровней, маршруты |
| [Генерируемые данные](rules/generated-sources.md) | Источники истины и производные артефакты |
| [Runtime лабораторий](sections/runtime.md) | Engine, SceneCanvas, кадры и освобождение ресурсов |
| [Реализации лабораторий](sections/laboratories.md) | Текущие контракты демонстраций Beginner |
| [Поиск и прогресс](sections/progress.md) | Индекс, локальное состояние и рубрика |
| [Проверки сайта](sections/verification.md) | Сборка, browser, routes и laboratories |

Описания реализации отражают состояние ветки main; прохождение проверки указывается отдельно в CI и журнале приёмки.


Этот раздел описывает Academy. Исторический публичный slug /apps/documentation сохранён для совместимости ссылок; фактическое приложение находится в apps/academy/.
