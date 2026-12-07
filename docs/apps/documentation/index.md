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

## Лаборатории

/labs/transform/ — предварительная лаборатория. GPU инициализируется только по кнопке, через динамический импорт в клиентском effect. SceneCanvas управляет Engine, Scene, IntersectionObserver, ResizeObserver и visibilitychange. При остановке или размонтировании отключаются наблюдатели и render loop, освобождаются Scene и Engine. Сцена получает параметры через типизированный контракт; преобразование градусов и генерация фрагмента кода используют одну функцию. При WebGL-ошибке остаются доступны параметры и пример. Тесты pure functions не заменяют реальный браузерный тест и проверку WebGL.

## Самостоятельные примеры

apps/documentation/examples/first-scene — отдельный Vite + TypeScript проект. Его createWorld используется лабораторией Scene Builder, чтобы код создания сцены не расходился с примером. CI отдельно устанавливает и собирает пример. Учебная оболочка изменяет существующие mesh и light; самостоятельное приложение не зависит от React или Docusaurus.

## Engine & Scene labs

SceneCanvas поддерживает continuous (по умолчанию true), stepRequest и onFrame. В ручном режиме запрос запускает один кадр через Engine.runRenderLoop и останавливает callback после scene.render(). Запросы могут объединяться, если кадр ещё не выполнен; невидимая сцена не рисуется. Frame Controller считает вызовы сцены, не измеряет GPU. Canvas Resolution и Lifecycle Simulator — явно обозначенные учебные модели без GPU.

## 3D Mathematics labs

Vector Laboratory использует SceneCanvas и единую pure-модель vectorMath. point показывает координаты и покомпонентный путь O→A; difference — смещение B−A; sum — точку A+B; distance — длину отрезка. Линии обновляются через updatable/instance без создания новых Mesh при изменении слайдеров. Handedness Explorer и Angle Lab — явно обозначенные схемы без GPU.

## Geometry labs

Geometry Explorer создаёт Box, Sphere, Cylinder и Plane через MeshBuilder. При изменении параметров построения освобождаются старый Mesh и линии нормалей, сохраняется общий материал. Изменение wireframe и видимости нормалей не пересоздаёт геометрию. Счётчики читаются из фактического Mesh, вспомогательные линии исключены. Нормали показаны выборкой до 180 записей. Index Lab — схема индексов в XY без WebGL.

## Transformations labs

Transform Studio используется для Position, Rotation, Scaling и Non-uniform Scaling. SpacePivotLab переиспользует одну фабрику для сравнения LOCAL/WORLD через translate и pivot через setPivotPoint/getAbsolutePivotPoint. Параметры применяются от исходного состояния. Composition Lab моделирует 2D-композицию относительно фиксированных осей и не меняет порядок TRS Babylon.js.

## Cameras labs

Camera Simulator использует UniversalCamera без ввода для точных сравнений. Ортографические bounds пересчитываются по aspect буфера; FOV фиксирован по вертикали. Navigation Lab использует две камеры, отключает обе при изменении режима, подключает только активную, возвращает исходный ракурс. Столкновения не включены. Обе лаборатории используют SceneCanvas.

## Lighting lab

Light Studio создаёт четыре основных источника и один заполняющий, включает только выбранный основной и опциональный fill. Изменения применяются к существующим объектам; линии направления обновляются через instance. Используется нейтральный StandardMaterial без зеркального вклада, без теней. Радиус конуса — учебная геометрическая оценка, не измерение фактической яркости. Сцена и UI разделены через SceneCanvas.

## Materials labs

Material Studio переиспользует одну сцену для восьми учебных режимов. Сфера использует редактируемый StandardMaterial, куб — отдельный или общий материал. Основной PointLight и неизменяемый полосатый фон помогают отделить световые вклады от прозрачности. useSpecularOverAlpha отключён; ореол и физическое стекло не моделируются. Alpha Blend Lab — расчёт поканального смешивания поверх непрозрачного фона, без цветовых преобразований. Изменения свойств не пересоздают Mesh или Engine.
