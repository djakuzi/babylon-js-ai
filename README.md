# Babylon.js AI

Русскоязычная интерактивная академия Babylon.js для веб-разработчиков. Изучайте устройство 3D-сцен, пространственную математику, геометрию, камеры, освещение, материалы и работу графического движка на практических примерах TypeScript.

**[Начать обучение](https://djakuzi.github.io/babylon-js-ai/)** · [Программа Beginner](https://djakuzi.github.io/babylon-js-ai/beginner/) · [Техническая документация](https://djakuzi.github.io/babylon-js-ai/docs/) · [Стабильный релиз](https://github.com/djakuzi/babylon-js-ai/releases/latest)

## Beginner — фундамент Babylon.js

Законченный базовый курс для разработчиков, знакомых с JavaScript и TypeScript. Предыдущий опыт разработки 3D не требуется.

| Программа | Содержание |
| --- | --- |
| 12 модулей | От первой сцены до самостоятельного проекта |
| 72 урока | Теория, примеры кода, иллюстрации и задания |
| 25 интерактивных лабораторий | Исследование поведения сцены и параметров движка |
| 2 самостоятельных примера | First Scene и Lunar Outpost |

Учебные эксперименты показывают причинно-следственные связи между кодом и изображением. Состояние обучения сохраняется локально в браузере; итоговая рубрика предназначена для самостоятельной оценки, не для выдачи сертификата.

Программа организована по шести уровням владения 3D: Beginner → Junior → Middle → Senior → Expert → Boss. Beginner доступен как самостоятельный курс; следующие уровни описаны в [учебной архитектуре](docs/project/curriculum/index.md).

## Технологии

| Область | Стек |
| --- | --- |
| Движок курса | Babylon.js 9.39.0, WebGL |
| Код | TypeScript 5.9.3 |
| Интерфейс | Docusaurus 3.10.2, React 19.2.0, MDX |
| Самостоятельные примеры | Vite 7.3.8 |
| Проверки и публикация | Node.js 22, GitHub Actions, GitHub Pages |

Соответствие версии движка учебным материалам: [версии обучения](https://djakuzi.github.io/babylon-js-ai/versions/). Официальный справочник Babylon.js развивается независимо от курса.

## Репозиторий

| Каталог | Назначение |
| --- | --- |
| [apps/academy](apps/academy) | Учебное приложение |
| [apps/documentation](apps/documentation) | Независимый технический сайт |
| [curriculum](curriculum) | Каноническая учебная программа и уроки |
| [labs](labs) | Чистые модели лабораторий |
| [examples](examples) | [First Scene](examples/first-scene/README.md) и [Lunar Outpost](examples/lunar-outpost/README.md) |
| [docs](docs/index.md) | Архитектура, разработка и сопровождение |
| [.ai-core](.ai-core) | Канонические Skills для AI-инструментов |

Приложения устанавливаются и собираются независимо. Учебная программа не содержит проектных правил; техническая документация не использует runtime Babylon.js.

## Разработка

[Запуск Academy](docs/apps/documentation/sections/setup.md) · [Запуск Documentation](docs/apps/technical-documentation/index.md) · [CONTRIBUTING](CONTRIBUTING.md) · [AGENTS](AGENTS.md) · [CHANGELOG](CHANGELOG.md)

[Официальная документация Babylon.js](https://doc.babylonjs.com/) · [Исходники движка](https://github.com/BabylonJS/Babylon.js)
