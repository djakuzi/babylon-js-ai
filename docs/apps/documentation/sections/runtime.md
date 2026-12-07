---
slug: /apps/documentation/runtime
sidebar_position: 3
---

# Runtime лабораторий

Канонические чистые модели находятся в корневом `labs/`; `npm run generate:labs` копирует их в src/generated/labs перед dev/build/test/typecheck. Сайт владеет React-компонентами, SceneCanvas и Babylon.js scene factories. Unit-тесты читают модели непосредственно из labs.

/labs/transform/ — предварительная лаборатория. GPU инициализируется только по кнопке, через динамический импорт в клиентском effect. SceneCanvas управляет Engine, Scene, IntersectionObserver, ResizeObserver и visibilitychange. При остановке или размонтировании отключаются наблюдатели и render loop, освобождаются Scene и Engine. Сцена получает параметры через типизированный контракт; преобразование градусов и генерация фрагмента кода используют одну функцию. При WebGL-ошибке остаются доступны параметры и пример. Тесты pure functions не заменяют реальный браузерный тест и проверку WebGL.

## Ручной кадр

Frame Controller передаёт retainFrame в SceneCanvas: сохранение drawing buffer включено только для этой лаборатории, первый кадр ожидает scene.isReady(). Это компромисс для пошаговой демонстрации; постоянный цикл остальных лабораторий не использует этот режим. При изменении размера буфера может понадобиться следующий шаг. Проверка labs проверяет не только факт scene.render(), но и наличие цветных пикселей куба после остановки.
