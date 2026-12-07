# Сайт документации

Node.js 22 (не ниже 22.12), npm, Docusaurus 3.10.2, React 19.2.0, Babylon.js 9.38.1. Точные версии прямых зависимостей в package.json; lock-файл должен создаваться npm, не вручную. До его появления bootstrap CI выполняет установку и публикует lock как артефакт. После добавления lock использовать npm ci.

Из корня репозитория:

```bash
cd apps/documentation
npm install # только если lock ещё отсутствует
npm run dev
npm run verify
```

Когда lock существует, замените npm install на npm ci. npm run preview обслуживает production build. Базовый путь /babylon-js-ai/ одинаков в development и production. Публикация только из main после release gate; текущее состояние не опубликовано.

Источники: https://docusaurus.io/docs/installation и https://www.npmjs.com/package/@babylonjs/core. Совместимость подтверждается только реальной установкой и сборкой.

## Учебная навигация

/beginner/ — каталог, поиск по названиям, ID и результатам обучения, раскрываемые prerequisites и практический прогресс. /learn/ — документация готовых уроков. Запланированные уроки не имеют активных ссылок. Состояние progress:v1 хранится по стабильным ID, проверяется при чтении, не синхронизируется с сервером и представляет самооценку. Компоненты LessonPrerequisites и LessonProgress подключаются к готовым MDX-урокам. Полнотекстовый поиск по содержимому ещё не реализован.
