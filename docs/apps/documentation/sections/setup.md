---
slug: /apps/documentation/setup
sidebar_position: 1
---

# Запуск и сборка

Node.js 22 (не ниже 22.12), npm, Docusaurus 3.10.2, React 19.2.0, Babylon.js 9.38.1. Точные версии прямых зависимостей в package.json; lock-файл создаётся npm, не вручную. Все три lock-файла существуют; использовать npm ci.

Из корня репозитория:

```bash
cd apps/documentation
npm ci
npm run dev
npm run verify
```

npm run preview обслуживает production build. Базовый путь /babylon-js-ai/ одинаков в development и production. Публикация только из main после release gate и явного workflow_dispatch с publish=true; стабильный v1.0.0 опубликован, Foundation пока нет.

Источники: https://docusaurus.io/docs/installation и https://www.npmjs.com/package/@babylonjs/core. Совместимость подтверждается только реальной установкой и сборкой.



## Самостоятельные примеры

examples/first-scene — отдельный Vite + TypeScript проект. Его канонический src/world.ts копируется в генерируемые исходники сайта и используется лабораторией Scene Builder. CI отдельно устанавливает и собирает пример. Учебная оболочка изменяет существующие mesh и light; самостоятельное приложение не зависит от React или Docusaurus.
