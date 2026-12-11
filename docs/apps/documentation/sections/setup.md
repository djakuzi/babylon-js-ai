---
slug: /apps/documentation/setup
sidebar_position: 1
---

# Запуск и сборка

Node.js 22 (не ниже 22.13), npm, Docusaurus 3.10.2, React 19.2.0, Babylon.js 9.39.0 (целевая версия; статус приёмки — на [странице версий](https://djakuzi.github.io/babylon-js-ai/versions/)). Точные версии прямых зависимостей в package.json; lock-файл создаётся npm, не вручную. Все три lock-файла существуют; использовать npm ci.

Из корня репозитория:

```bash
cd apps/academy
npm ci
npm run dev
npm run verify
```

npm run preview обслуживает production build. Базовый путь /babylon-js-ai/ одинаков в development и production. Публикация только из main после release gate и явного запроса релиза либо workflow_dispatch с publish=true. Стабильный v2.1.1 использует 9.39.0; Product Finalization выполняется без промежуточной публикации.

Источники: https://docusaurus.io/docs/installation и https://www.npmjs.com/package/@babylonjs/core. Совместимость подтверждается только реальной установкой и сборкой.



## Самостоятельные примеры

examples/first-scene — отдельный Vite + TypeScript проект. Его канонический src/world.ts копируется в генерируемые исходники сайта и используется лабораторией Scene Builder. CI отдельно устанавливает и собирает пример. Учебная оболочка изменяет существующие mesh и light; самостоятельное приложение не зависит от React или Docusaurus.
