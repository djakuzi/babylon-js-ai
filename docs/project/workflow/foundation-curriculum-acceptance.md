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
| getting-started/setup | BEG-V008 | Ч | Ч | НП | — |
| getting-started/first-scene | BEG-V006 | Ч | НП | НП | — |
| getting-started/first-mesh | Не найдено при инвентаризации | Ч | Ч | НП | — |
| getting-started/minimal-app | BEG-V007 | Ч | НП | НП | — |
| engine-scene/engine | BEG-V017 | НП | НП | НП | — |
| engine-scene/scene | Не найдено при инвентаризации | Ч | Ч | НП | — |
| engine-scene/render-loop | BEG-V020 | НП | НП | НП | — |
| engine-scene/lifecycle | BEG-V018, BEG-V019 | Ч | ОК | НП | — |
| engine-scene/resize | BEG-V021 | Ч | Ч | НП | — |
| engine-scene/dispose | Не найдено при инвентаризации | Ч | Ч | НП | — |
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


## Getting Started и Engine & Scene — проверка сборки, API и моделей

Срез проверенной сборки: bd2119e6bd65bb1f5b432ac3d1b34e4e73850ab4. [CI 48123812811](https://github.com/djakuzi/babylon-js-ai/actions/runs/48123812811), job verify 147682082943: success; из фактического журнала 235/235 тестов, 0 fail/skipped; валидация 72 уроков, lint, typecheck, production build сайта и обе автономные сборки пройдены. First Scene Vite build 56,01 с, Lunar Outpost 56,53 с (время CI, не производительность приложения). Артефакт documentation-preview, ID 16197636373, существует и не просрочен. CUR-034 закрыт на этом SHA. Browser, routes, laboratories и четыре visual jobs in_progress на момент проверки; визуальные оценки не выставлялись. Последующий коммит 9c6d7c1 изменил только журнал; доказательства сборки относятся к проверенному SHA, не к произвольному head.

### Getting Started

- setup — П Ч, С Ч. В CI выполнены npm ci и npm run build автономного examples/first-scene. Проверены scripts.dev=vite, scripts.build=tsc --noEmit && vite build, scripts.preview=vite preview; закреплены Babylon.js 9.38.1, TypeScript 5.9.3, Vite 7.2.2. Независимый разбор: npm восстанавливает зависимости, tsc проверяет типы, Vite формирует JS/CSS/HTML, браузер исполняет JS, Engine управляет графическим backend. В index.html title не является частью сцены и изменение его не должно менять геометрию. Остаток: запуск dev/preview, изменение title, Console и видимый куб, фактическое исследование dist, BEG-V008.
- first-scene — П Ч, С НП. Успешная сборка полной фабрики подтверждает совместимость использованных API, но не выполнение сокращённого каркаса из MDX. CI тест 84 проверил генератор фрагмента с отключением Mesh/Light, масштабом и светлым фоном. Это не фактический рендер пустой сцены. Остаток: заменить main.ts учебным каркасом, проверить 0 Mesh, активную camera, clearColor, CSS и Console, BEG-V006.
- first-mesh — П Ч, С Ч. CI NullEngine тест 22 из babylon-geometry.test.mjs действительно создал кубы, проверил локальную сторону 1,5, мировую 3, сторону малого 0,75 и зазор 0,125. В отдельной части того же теста созданы кубы 1 и 2, позиции −2 и 2, масштаб малого 2, обе мировые стороны 2, зазор 2. Сравнение мировых габаритов успешно; тесты 82/83 подтвердили преобразование sizeScale. Это исполнение числовой части, не независимая визуальная работа. Остаток: материалы разных цветов, видимый результат, восстановление учебного main.ts. Отдельное визуальное место отсутствует в инвентаре, требуется решение по иллюстрации.
- minimal-app — П Ч, С НП. Сборка автономного приложения подтверждена. Проверка исходника main.ts (blob ab6aba355f79133c4174148a607f7fa02cfd9f8a) и world.ts (73ee2856aed43650429d827a0d0390b353e0889d): фабрика не запускает цикл; единственный render callback принадлежит main.ts; исключение фабрики приводит к освобождению Engine, исключение создания мира — Scene; очистка снимает pagehide и resize. Пять намеренно внесённых дефектов и добавление второго Mesh в самостоятельном приложении не исполнены. Остаток: эти эксперименты и BEG-V007.

### Engine & Scene

- engine — П НП, С НП. Сборка не подтверждает создание графического контекста и фактический antialiasing. Остаток: запуски true/false, измерения buffer и webGLVersion, два изображения края, BEG-V017.
- scene — П Ч, С Ч. CI тесты 36, 37, 43 с NullEngine подтвердили сохранение зарегистрированных Mesh при отключении, независимость isVisible/visibility и удаление из коллекции при dispose; тест 43 проверил переход 2 Mesh/48 вершин/72 индекса → те же суммы при выключении → 1 Mesh/24 вершины/36 индексов после удаления. Остаток: отдельное приложение с кнопкой включения второго куба, фактические кадры и снятие подписки. Отдельная визуализация не инвентаризирована.
- render-loop — П НП, С НП. Нельзя считать тест чистой модели жизненного цикла проверкой счётчика настоящих scene.render(). Остаток: Pause/Resume и замеры в видимой вкладке; BEG-V020.
- lifecycle — П Ч, С ОК (концептуальная задача). Независимое решение для модального окна: UI владеет DOM canvas, экземпляр просмотрщика владеет собственными Engine, Scene, callback render и внешней resize-подпиской. Открытие создаёт ровно один набор, закрытие сначала отменяет callback и подписку, затем освобождает Scene и Engine; второе открытие создаёт новые ссылки. При общем Engine модальное окно освобождает только свою Scene и подписки, Engine остаётся у внешнего владельца. Для проверки выполнена точная каноническая lifecycleModel.ts (blob d18699d662e7935112c62e7f9640af77d6361951) локально в Node 22.16.0 с type stripping; hash-object совпал. Два независимых цикла без reset, в каждом engine → scene → start → stop → start → stop → dispose-scene → dispose-engine. Все 16 переходов проверены по четырём счётчикам, четыре попытки dispose-scene при running отклонены, после каждого цикла 0/0/0/0. В CI тесты 77–80 прошли. Пример subscribeResize с реальным DOM/Engine не исполнен; остаток также BEG-V018/019 и фактический UI.
- resize — П Ч, С Ч. Точная resizeMath.ts (blob 27e78460f40562cddc0b9d154280888aba1f0f70) исполнена локально; hash-object совпал. Подтверждены 921600 и 3686400 байт при CSS 640×360, DPR 1/2, scale 1. В дополнительном расчёте для контейнера 640×360, CSS 70/100%, DPR 1, scale=1/hardwareScaling получены следующие значения.

| CSS | Hardware scaling | Расчётный буфер | Пиксели | RGBA8 байт |
| --- | ---: | --- | ---: | ---: |
| 448×360 | 1 | 448×360 | 161280 | 645120 |
| 448×360 | 2 | 224×180 | 40320 | 161280 |
| 640×360 | 1 | 640×360 | 230400 | 921600 |
| 640×360 | 2 | 320×180 | 57600 | 230400 |

Дополнительно проверено сохранение пропорций resolutionDiagram для обоих размеров и DPR 1/2/3 (6 комбинаций). CI тест 81 прошёл. Это расчёт, не четыре измерения Babylon.js. Остаток: настоящий ResizeObserver, размеры canvas/буфера, очистка подписки, проекция, BEG-V021.
- dispose — П Ч, С Ч. Контрольный поток исходного учебного dispose выполнен в Node с инструментированными заменителями window, Engine и Scene; не с Babylon.js. В двух сценариях (нормальное завершение и намеренное исключение scene.dispose) двойной вызов дал ровно один порядок unsubscribe → stop → scene.dispose → engine.dispose; во втором сценарии assert.throws подтвердил исключение, finally выполнен. CI тесты 111/112 подтверждают независимую общую модель cleanup при отказе и повторном запуске, а не отсутствие утечек GPU. Остаток: кнопка, реальный DOM, цикл, фактическое освобождение ресурсов и решение о визуальном материале.

### Воспроизведение независимых вычислений

Из корня репозитория, Node 22, ESM с --experimental-strip-types:

```js
import assert from 'node:assert/strict';
import {initial, transition, resources} from './labs/engine-scene/lifecycleModel.ts';
import {idealBuffer, resolutionDiagram} from './labs/engine-scene/resizeMath.ts';
let state=initial();
const actions=['engine','scene','start','stop','start','stop','dispose-scene','dispose-engine'];
const expected=[[1,0,0,0],[1,1,0,1],[1,1,1,1],[1,1,0,1],[1,1,1,1],[1,1,0,1],[1,0,0,0],[0,0,0,0]];
for(let cycle=0;cycle<2;cycle++){
  for(const [i,action] of actions.entries()){
    state=transition(state,action);
    assert.deepEqual(Object.values(resources(state.phase)),expected[i]);
    if(state.phase==='running')assert.equal(transition(state,'dispose-scene').phase,'running');
  }
  assert.equal(state.completed,true);
}
for(const width of [448,640])for(const scaling of [1,2])
  console.log(idealBuffer(width,360,1,1/scaling));
for(const width of [448,640])for(const dpr of [1,2,3]){
  const d=resolutionDiagram(width,360,dpr,1);
  assert.ok(Math.abs(d.width/d.height-width/360)<1e-9);
}
```

Итог на данный момент: П ОК 3, Ч 8; С ОК 3, Ч 8; В ОК 0. Окончательная приёмка 0/72. Никаких изменений production-кода, зависимостей или программы на этом шаге. Локальный checkout по-прежнему недоступен (DNS github.com); браузерные проверки не заменены предположениями.
