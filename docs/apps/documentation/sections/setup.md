---
slug: /apps/documentation/setup
sidebar_position: 1
---

# Запуск и сборка Academy

Требуется Node.js 22, не ниже 22.13.0 и ниже 23, и npm. Точные версии определяются package.json и package-lock.json; устанавливать зависимости через npm ci.

| Компонент | Закреплённая версия |
| --- | --- |
| Babylon.js Core | 9.39.0 |
| Docusaurus | 3.10.2 |
| React | 19.2.0 |
| TypeScript | 5.9.3 |

Версии курса и статус их проверки описаны на [странице версий Academy](https://djakuzi.github.io/babylon-js-ai/versions/). Стабильный релиз v2.1.1 использует Babylon.js 9.39.0.

## Локальная разработка

Из корня репозитория:

```bash
cd apps/academy
npm ci
npm run dev
```

Открыть URL из терминала с базовым путём /babylon-js-ai/. Для отдельной production-проверки остановить dev-сервер и выполнить:

```bash
npm run verify
npm run preview
```

verify выполняет проверку учебных данных, unit-тесты, lint, TypeScript и production build. preview обслуживает уже собранный build. Перед dev/build генерируются модели, реестры, копии канонических сцен и учебный индекс; эти производные файлы не редактировать вручную.

## Самостоятельные примеры

First Scene и Lunar Outpost находятся в examples/first-scene и examples/lunar-outpost. Каждый имеет собственные package.json, package-lock.json и независимую Vite-сборку с Babylon.js 9.39.0, TypeScript 5.9.3 и Vite 7.3.8. Для каждого из этих каталогов команды одинаковы:

```bash
npm ci
npm run dev
```

Для production-проверки: npm run build, затем npm run preview. Node.js для примеров — версия 22, не ниже 22.12.0. Примеры не требуют установки Academy или Documentation.

First Scene: src/main.ts отвечает за canvas, Engine, render loop и освобождение ресурсов; src/world.ts — каноническая фабрика сцены, которую использует учебная лаборатория.

Lunar Outpost: src/main.ts владеет Engine, ResizeObserver и подписками; src/outpostWorld.ts создаёт сцену, src/outpostModel.ts содержит размеры, пресеты и чистую модель оценки. Сцена не моделирует физику или оборудованный интерьер. Это эталон для сравнения после самостоятельной работы, а не обязательный шаблон.

Правила копирования канонического кода в Academy — в [генерируемых данных](../rules/generated-sources.md). Технический сайт запускается отдельно: [Documentation](../../technical-documentation/index.md).

## Публикация

Локальный build не является разрешением на публикацию. Проверки CI, критерии допуска и явный запрос релиза описаны в [правилах Git и выпуска](../../../project/workflow/rules/git-and-release.md). Во время Product Finalization деплой заблокирован.
