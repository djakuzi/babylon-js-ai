# Babylon.js AI

Интерактивная образовательная энциклопедия 3D-графики для веб-разработчиков.

Цель — понимать 3D-разработку через Babylon.js, а не запоминать API.

Шесть уровней: Beginner → Junior → Middle → Senior → Expert → Boss.

Разработка ведётся непосредственно в `main`. Опубликованный сайт обновляется только после явного запроса релиза и полного CI/CD. Текущая цель — [Beginner Foundation 2.1](docs/project/workflow/foundation-plan.md): масштабируемая архитектура, отдельная проектная документация в GitHub и независимый аудит всех учебных материалов.

## Локальный запуск

Node.js 22.13+ (ветка 22).

```bash
cd apps/documentation
npm ci
npm run dev
npm run verify
```

Снимок учебных данных генерируется автоматически перед dev/build/typecheck. После изменения реестров перезапустите dev-сервер.

Учебные материалы: [curriculum](curriculum). План и критерии первого релиза: [release-plan](docs/project/workflow/release-plan.md). [Актуальный стабильный релиз Beginner](https://github.com/djakuzi/babylon-js-ai/releases/latest): [начать обучение](https://djakuzi.github.io/babylon-js-ai/). 12 модулей, 72 урока, 25 лабораторий. Следующие уровни остаются дорожной картой. Дополнительная авторизованная приёмка AI-инструментария — [Issue #3](https://github.com/djakuzi/babylon-js-ai/issues/3).

Самостоятельные примеры: [First Scene](examples/first-scene/README.md) и [Lunar Outpost](examples/lunar-outpost/README.md). Каждый имеет собственный package.json и lock-файл; сайт генерирует копии канонических сцен перед dev/build/test/typecheck.

Чистые модели лабораторий: [labs/](labs/AGENTS.md). Сборка сайта автоматически генерирует их копии; изменения вносить в канонические файлы.

Проектная документация: [docs/](docs/index.md). Проектная документация читается в GitHub; в учебный сайт не включаются её страницы, поиск и копии Markdown. Версии обучения задаются в [learning-versions.json](apps/documentation/release/learning-versions.json), проверяются против трёх lock-файлов и показываются в интерфейсе. Официальная документация обновляется независимо.
