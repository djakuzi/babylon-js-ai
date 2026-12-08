---
slug: /project/workflow/foundation-curriculum-acceptance
---

# F05 — журнал окончательной приёмки

Базовый SHA индивидуального повторного review: 4e94f973b50d979262bd91ac3c907d94d88804ca. Журнал связывает каждый урок с заключением в [содержательном аудите](foundation-curriculum-audit.md) и местами визуализаций из [инвентаря](foundation-visual-inventory.md). Предварительные баллы хранятся только в содержательном аудите. Этот журнал не является доказательством выполнения задач.

## Общие доказательства

- CI [48122539843](https://github.com/djakuzi/babylon-js-ai/actions/runs/48122539843), SHA dd7c4e6c1c08c619d4585e283e3c1ae04c8c728f: 72 урока валидированы; 232 теста, 232 pass, 0 fail, 0 skipped; lint и typecheck пройдены (сборка началась). Production build завершился ошибкой MDX в camera-light-practice, строка 32: Expected a closing tag for details before the end of paragraph. Browser/routes/laboratories пропущены. Это доказательство только для указанного SHA.
- CUR-034 (P0): многострочный details с fenced TS был открыт в строке с summary. Разделены открывающий тег и summary по образцу final-project/build. Повторная сборка ещё не подтверждена.
- CI [48123138871](https://github.com/djakuzi/babylon-js-ai/actions/runs/48123138871), SHA 4e94f973b50d979262bd91ac3c907d94d88804ca: валидация curriculum без зависимостей success, установка зависимостей in_progress на момент проверки. Сборка и браузерные результаты неизвестны.
- Локальный checkout в среде аудитора невозможен: git ls-remote не смог разрешить github.com. Нет локального подтверждения сборки или WebGL. Использовать CI и его артефакты, а не выдавать аналитический расчёт за запуск.
- Следующий CI должен включать visual audit во всех четырёх режимах без публикации. Проверять release-info.json и SHA отчётов. Снимки являются входными данными для оценки, а не оценкой сами по себе.

## Правила заполнения

Для каждого урока: подтвердить пример (или явно обосновать отсутствие исполняемого примера), выполнить самостоятельную задачу независимо от подсказки, проверить все применимые визуализации и их состояния, зафиксировать SHA, метод, наблюдение и ссылку на артефакт. При проверке открытой задачи приложить собственное решение и разбор ошибок. Условные баллы не повышать только из-за общего CI. После полного доказательства выставить итог из 100 с обоснованием по восьми критериям. Если иллюстрации отсутствуют, оценить потребность в них; не считать автоматически неприменимыми. Неприменимость обосновывать согласно мастер-плану.

Состояния: НП — не проверено; Ч — проверена часть критерия, остаток открыт; ОК — подтверждено с доказательством; Д — дефект; Н/П — неприменимо с обоснованием. Статус принятия возможен только при проверке всех применимых критериев, отсутствии существенных дефектов и выполнении порога. Формальное прохождение квиза или лаборатории не подтверждает самостоятельную задачу.

## Матрица уроков

Столбцы П — пример, С — самостоятельная задача, В — визуализации. Матрица обновляется только по фактическим результатам; ОК в одном столбце не означает приёмку всего урока. Записывать доказательства в последующих подразделах журнала, ссылаясь на ID урока. Числа и остатки предварительного review остаются в исходном аудите.

| Урок (module/suffix) | Визуальные места | П | С | В | Итог /100 |
| --- | --- | --- | --- | --- | --- |
| introduction/graphics | BEG-V001 | ОК | Ч | НП | — |
| introduction/frame | BEG-V004 | ОК | ОК | НП | — |
| introduction/cpu-gpu | BEG-V003 | ОК | ОК | НП | — |
| introduction/graphics-apis | BEG-V005 | НП | Ч | НП | — |
| introduction/babylon | BEG-V002 | НП | Ч | НП | — |
| getting-started/setup | BEG-V008 | НП | НП | НП | — |
| getting-started/first-scene | BEG-V006 | НП | НП | НП | — |
| getting-started/first-mesh | Не найдено при инвентаризации | НП | НП | НП | — |
| getting-started/minimal-app | BEG-V007 | НП | НП | НП | — |
| engine-scene/engine | BEG-V017 | НП | НП | НП | — |
| engine-scene/scene | Не найдено при инвентаризации | НП | НП | НП | — |
| engine-scene/render-loop | BEG-V020 | НП | НП | НП | — |
| engine-scene/lifecycle | BEG-V018, BEG-V019 | НП | НП | НП | — |
| engine-scene/resize | BEG-V021 | НП | НП | НП | — |
| engine-scene/dispose | Не найдено при инвентаризации | НП | НП | НП | — |
| mathematics/space | BEG-V009 | НП | НП | НП | — |
| mathematics/axes | BEG-V010 | НП | НП | НП | — |
| mathematics/handedness | BEG-V011 | НП | НП | НП | — |
| mathematics/vector3 | BEG-V012 | НП | НП | НП | — |
| mathematics/position-direction | BEG-V013 | НП | НП | НП | — |
| mathematics/vector-add | BEG-V014 | НП | НП | НП | — |
| mathematics/distance | BEG-V015 | НП | НП | НП | — |
| mathematics/angles | BEG-V016 | НП | НП | НП | — |
| geometry/mesh | BEG-V022 | НП | НП | НП | — |
| geometry/vertices | BEG-V027 | НП | НП | НП | — |
| geometry/triangles | BEG-V026 | НП | НП | НП | — |
| geometry/normals | BEG-V024 | НП | НП | НП | — |
| geometry/primitives | BEG-V025 | НП | НП | НП | — |
| geometry/meshbuilder | BEG-V023 | НП | НП | НП | — |
| transformations/position | BEG-V031 | НП | НП | НП | — |
| transformations/rotation | BEG-V032 | НП | НП | НП | — |
| transformations/scaling | BEG-V033 | НП | НП | НП | — |
| transformations/nonuniform | BEG-V029 | НП | НП | НП | — |
| transformations/spaces | BEG-V034 | НП | НП | НП | — |
| transformations/pivot | BEG-V030 | НП | НП | НП | — |
| transformations/composition | BEG-V028 | НП | НП | НП | — |
| cameras/camera | BEG-V037 | НП | НП | НП | — |
| cameras/target | BEG-V043 | НП | НП | НП | — |
| cameras/arcrotate | BEG-V035 | НП | НП | НП | — |
| cameras/universal | BEG-V044 | НП | НП | НП | — |
| cameras/perspective | BEG-V041, BEG-V042 | НП | НП | НП | — |
| cameras/orthographic | BEG-V040 | НП | НП | НП | — |
| cameras/fov | BEG-V039 | НП | НП | НП | — |
| cameras/clipping | BEG-V038 | НП | НП | НП | — |
| cameras/camera-controls | BEG-V036 | НП | НП | НП | — |
| lighting/light | BEG-V049 | НП | НП | НП | — |
| lighting/hemispheric | BEG-V046 | НП | НП | НП | — |
| lighting/directional | BEG-V045 | НП | НП | НП | — |
| lighting/point | BEG-V050 | НП | НП | НП | — |
| lighting/spot | BEG-V051 | НП | НП | НП | — |
| lighting/light-color | BEG-V047 | НП | НП | НП | — |
| lighting/light-combination | BEG-V048 | НП | НП | НП | — |
| materials/material | BEG-V057 | НП | НП | НП | — |
| materials/standard | BEG-V059 | НП | НП | НП | — |
| materials/color | BEG-V054 | НП | НП | НП | — |
| materials/diffuse | BEG-V055 | НП | НП | НП | — |
| materials/specular | BEG-V058 | НП | НП | НП | — |
| materials/emissive | BEG-V056 | НП | НП | НП | — |
| materials/alpha | BEG-V052, BEG-V053 | НП | НП | НП | — |
| materials/wireframe | BEG-V060 | НП | НП | НП | — |
| debugging/inspector | BEG-V064 | НП | НП | НП | — |
| debugging/inspect-objects | BEG-V063 | НП | НП | НП | — |
| debugging/invisible-scene | BEG-V065, BEG-V066 | НП | НП | НП | — |
| debugging/debug-transforms | BEG-V062 | НП | НП | НП | — |
| debugging/basic-metrics | BEG-V061 | НП | НП | НП | — |
| practice/geometry-composition | BEG-V070 | НП | НП | НП | — |
| practice/architecture-scene | BEG-V067, BEG-V068 | НП | НП | НП | — |
| practice/camera-light-practice | BEG-V069 | НП | НП | НП | — |
| practice/reproduce | BEG-V071 | НП | НП | НП | — |
| final-project/brief | BEG-V072 | НП | НП | НП | — |
| final-project/build | BEG-V073 | НП | НП | НП | — |
| final-project/review | BEG-V074 | НП | НП | НП | — |

Покрытие: 72 урока, 74 визуальных мест. Без зарегистрированных визуальных мест: getting-started/first-mesh, engine-scene/scene, engine-scene/dispose. Это не заключение об отсутствии необходимости иллюстраций.

Окончательная приёмка: 0/72. F05 остаётся в работе. F06–F09 не закрываются этим журналом, F10 отложен.


## Introduction — проверка примеров и самостоятельных заданий

Срез исходников: bd2119e6bd65bb1f5b432ac3d1b34e4e73850ab4. Среда: Node.js v22.16.0, локальный запуск с --experimental-strip-types; сеть для checkout недоступна. Канонические файлы rasterMath.ts и frameModel.ts получены через GitHub и перенесены в локальную среду без изменения: git hash-object вернул соответственно 672e8873dedadc7417eb6608451ef09d70430283 и cf939c9932337282f9c2c798d24d95676b417bc5, совпадающие с blob SHA репозитория. Примеры TS перенесены из MDX и исполнены с дополнительными assert. Type stripping не является проверкой типов tsc.

### introduction/graphics — П ОК, С Ч

Пример данных Vertex: выполнен исходный фрагмент, получены три записи [[0,0,0],[1,0,0],[0,1,0]]. Никакой рендер не обещан. Для самостоятельного задания перебраны смещения 0…0,20 с шагом 0,01 в канонической coverage(triangleAt(offset),6), без использования отрицательных смещений подсказки. Индексы ячеек нулевые, в порядке строк.

| Смещение | Индексы покрытых ячеек | Число |
| --- | --- | --- |
| 0,00 | 7, 8, 14, 15, 20, 26 | 6 |
| 0,01 | 7, 8, 14, 15, 20, 26 | 6 |
| 0,02 | 7, 8, 14, 15, 20, 21, 26 | 7 |
| 0,03 | 7, 8, 14, 15, 20, 21, 26 | 7 |

Переходы 0→0,01 и 0,02→0,03 сохраняют весь рисунок; 0,01→0,02 добавляет ячейку 21 (строка 3, столбец 3 при нулевой нумерации). Причина — изменение положения границы относительно фиксированных центров. При фиксированном смещении 0,1 на сетках 6 и 36 покрыты 7 и 236 центров. Отношение 33,71, не ровно 36. Остаток: выполнение через реальные контролы, сравнение SVG и визуальная оценка BEG-V001.

### introduction/frame — П ОК, С ОК (концептуальная задача)

Исполнен исходный пример FrameTasks/frame с наблюдаемым журналом: update, затем render. Дополнительно каноническая frameProjection вернула A=(0,25;0,25), B=(0,8;0,325), C=(0,38333333333333336;0,8333333333333333). coverage на 12×12 вернула 23 покрытых центра: 39,40,41,42,51,52,53,54,55,56,64,65,66,67,76,77,78,88,89,90,100,101,112. Проверены независимые диагностические переменные position, lastDrawn, frames: первый вызов frame записал позицию 2 и отрисованный модельный результат 2, счётчик 1; изменение position на 3 без frame сохранило lastDrawn=2 и frames=1; следующий frame сохранил position=3, записал lastDrawn=3 и frames=2. Это самостоятельная реализация абстрактного диагностического алгоритма, не GPU. Остаток: фактические четыре состояния FrameExplorer и BEG-V004.

### introduction/cpu-gpu — П ОК, С ОК

Исполнен исходный пример: 1920×1080×60 = 124416000. Независимый расчёт задания: 1280×720×60 = 55296000, 2560×1440×60 = 221184000, assert отношения = 4 прошёл. Вывод: если работа ограничена заполнением, рост числа образцов может увеличить время кадра, но при ограничении CPU/командами или иной сложности проходов масштабирование FPS неизвестно. Не выдавать за измерение производительности. Остаток: визуальная оценка BEG-V003.

### introduction/graphics-apis — П НП, С Ч

Самостоятельное инженерное решение: для плана квартиры Babylon.js, так как нужны камера, сетка, объекты и управление; для исследования записи команд — прямой WebGPU или WebGL, чтобы контролировать буферы и графические команды без абстракции сцены; для просмотра товара — движок с загрузчиком модели, камерой и материалами. Цена прямого API: собственные управление ресурсами, математика камеры, загрузка, шейдеры, цикл. Бизнес-состояние остаётся у приложения во всех случаях. Браузерный фрагмент getContext('webgl2') попытались выполнить в отдельном HTML через headless Chromium. Первый запуск с ANGLE SwiftShader завершился по timeout с ошибками EGL_NOT_INITIALIZED и xcb_connect; второй с disable-gpu также завершился по timeout. Значение true/false не получено; не считать это false. Остаток: браузерный пример, BEG-V005.

### introduction/babylon — П НП, С Ч

Самостоятельное проектирование просмотрщика лампы: один Engine управляет графическим backend, Scene содержит модель и наблюдателя, Mesh описывает основание/стойку/плафон, Camera обеспечивает осмотр, Material задаёт отделку плафона, Light освещает поверхности. Два действия: перетаскивание меняет ракурс, выбор отделки меняет материал. Цена, SKU, корзина, сохранение выбора и серверные запросы остаются в приложении. Гипотеза Transform Studio: остановка размонтирует SceneCanvas, но состояние parameters принадлежит TransformLab и сохраняется; после запуска текущие параметры снова передаются дочернему компоненту. Подтверждено только чтением React-кода, не браузером. Пример new Scene(engine) не исполнен локально (Babylon.js не установлен). Остаток: исполнение примера, запуск/остановка Transform Studio и BEG-V002.

### Воспроизведение числовой части

Из корня репозитория на Node.js 22 выполнить следующий ESM-фрагмент с флагами --input-type=module --experimental-strip-types (например, передав его в stdin команды node). Это независимые вызовы точных моделей, не замена UI.

```js
import assert from 'node:assert/strict';
import { coverage, triangleAt } from './labs/introduction/rasterMath.ts';
import { frameProjection, frameResolution } from './labs/introduction/frameModel.ts';
const indices = a => a.flatMap((on, i) => on ? [i] : []);
const samples = [0, .01, .02, .03].map(x => indices(coverage(triangleAt(x), 6)));
assert.deepEqual(samples[0], samples[1]);
assert.notDeepEqual(samples[1], samples[2]);
assert.deepEqual(samples[2], samples[3]);
assert.equal(samples[2].length, 7);
assert.equal(indices(coverage(frameProjection(), frameResolution)).length, 23);
assert.equal(1920 * 1080 * 60, 124416000);
assert.equal((2560 * 1440 * 60) / (1280 * 720 * 60), 4);
console.log(samples, frameProjection());
```

### Обновление CI

- CI [48123138871](https://github.com/djakuzi/babylon-js-ai/actions/runs/48123138871) на 4e94f973b50d979262bd91ac3c907d94d88804ca завершился failure в Verify: 235/235 тестов, 0 fail/skipped; lint/typecheck пройдены, сборка снова упала на CUR-034 (MDX details в camera-light-practice); downstream skipped.
- CI [48123812811](https://github.com/djakuzi/babylon-js-ai/actions/runs/48123812811) на bd2119e6bd65bb1f5b432ac3d1b34e4e73850ab4, содержащем исправление CUR-034 и запрос visual audit: validate curriculum и npm ci success; Verify in_progress на момент проверки. Не считать исправление принятым до результата.
- Локальная числовая часть не зависит от CI, но не закрывает визуальную проверку. П: 3 ОК; С: 2 ОК, 3 Ч; В: 0 ОК. Окончательная приёмка 0/72. Новые production-изменения не вносились; F05 в работе.
