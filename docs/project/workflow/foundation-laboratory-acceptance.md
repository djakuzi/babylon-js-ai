---
slug: /project/workflow/foundation-laboratory-acceptance
---

# F07 — журнал индивидуальной приёмки лабораторий

Текущая окончательная приёмка F07: 6/25. Не смешивать с F05 (уроки), F06 (визуальные места) или общим smoke test. Изменения статуса только после доказательств.

## Метод и границы

Проверять учебную цель, предсказание/эксперимент, соответствие модели/сцены и UI, фактическое изменение параметров и результата, reset, размеры/адаптивность, ошибки, повторный запуск и освобождение ресурсов. Для pure SVG/React моделей GPU, Engine/Scene/render loop и WebGL context recovery неприменимы: это не движок. Проверяются DOM/математика, состояния, reset и отсутствие canvas. Для GPU-лабораторий unmount DOM сам по себе не доказывает освобождение ресурсов. Для рубрики reset не должен уничтожать сохраняемый черновик. Отдельно проверять все значимые modes у переиспользуемого компонента; один representative route не заменяет review всех режимов. Доказательства должны иметь SHA и наблюдаемый результат. Статус ОК — индивидуально принято; Ч — часть доказательств открыта; НП — индивидуальный обзор не начат.

## Базовые доказательства

CI [№282](https://github.com/djakuzi/babylon-js-ai/actions/runs/48344293854), SHA 830d6c945ff41df0bd5d6779a94d9328068e8378: реально прочитан [documentation-lab-audit 16304403606](https://github.com/djakuzi/babylon-js-ai/actions/runs/48344293854/artifacts/16304403606), labs.json 50 rows, 0 failed/errors, overflow=false, 25 лабораторий × desktop-dark/mobile-light. 30 GPU rows rendered/unmounted/restarted, 20 pure rows без Canvas, resetChecked=true у 46; Frame Controller и Project Rubric намеренно исключены из общего reset. Первую сцену дополнительно проверили по изменению CSS, пикселям и WEBGL_lose_context. В исходном labs.json нет собственного SHA; привязка к SHA через metadata запуска/артефакта. В новом runner добавлен labs-identity.json с SHA, версиями браузера/Node и режимами; старые отчёты не переписываются. Четыре visual ZIP этого же запуска: 16306555915 desktop-dark, 16306362220 desktop-light, 16304763203 mobile-dark, 16305511497 mobile-light; все visuals.json содержат SHA. Базовые отчёты не являются окончательной приёмкой F07. Проверены только Chromium и его программный рендер, не реальные мобильные устройства/другие браузеры.

## Матрица (ID из lab-audit.cjs)

| ID | Компонент / визуальные места | Тип | Smoke ×2 | F07 |
| --- | --- | --- | --- | --- |
| raster | RasterLab / V001 | модель | ОК | ОК |
| frame-explorer | FrameExplorer / V004 | модель | ОК | ОК |
| first-scene | Scene Builder / V006 | GPU | ОК | Ч |
| frame-controller | Frame Controller / V020 | GPU | ОК | Ч |
| resize | ResizeLab / V021 | модель | ОК | Ч |
| lifecycle | LifecycleLab / V019 | модель | ОК | ОК |
| vector | Vector Laboratory | GPU | ОК | Ч |
| handedness | Handedness Explorer | модель | ОК | ОК |
| angles | Angle Lab | модель | ОК | ОК |
| geometry | Geometry Explorer | GPU | ОК | Ч |
| indices | Index Lab | модель | ОК | ОК |
| transform | Transform Studio | GPU | ОК | Ч |
| space | Space Explorer | GPU | ОК | НП |
| pivot | Pivot Lab | GPU | ОК | НП |
| composition | Composition Lab | модель | ОК | НП |
| camera-projection | Camera Simulator | GPU | ОК | НП |
| camera-navigation | Camera Navigation Lab | GPU | ОК | НП |
| light | Light Studio | GPU | ОК | НП |
| material | Material Studio | GPU | ОК | НП |
| alpha | Alpha Blend Lab | модель | ОК | НП |
| broken-scene | Broken Scene | GPU | ОК | НП |
| metrics | Metrics Lab | GPU | ОК | НП |
| relay | Relay Workshop | GPU | ОК | НП |
| outpost | Lunar Outpost Reference | GPU | ОК | НП |
| rubric | ProjectRubric | модель | ОК | НП |

## Индивидуальный обзор — Introduction и две Engine & Scene модели

Срез 3e27c59ee57f95992e8e8b2be8f00a68a59ada66; четыре компонента и четыре pure-модели совпадают по blob SHA с №282. Реально просмотрены 64 state full-section PNG: V001 4×4, V004 4×4, V019 5×4, V021 3×4; отдельно 8 lab baseline PNG в двух режимах. Контактные листы получены из оригинальных ZIP без генерации новых изображений; уменьшение для обзора не заменяет точные размеры из исходных отчётов. Для каждого места overflow=false. В lab smoke full section capture иногда содержит sticky navbar из-за механизма захвата, не доказательство реального перекрытия. В visual-state full sections этого обзора заголовки читаемы.

### Raster Lab — принято

Исходники RasterLab.tsx 079fef79e1636cd2c935dd737f6f287a3dd4dadb; rasterMath.ts 672e8873dedadc7417eb6608451ef09d70430283. Задача предсказать изменение числа центров ячеек при увеличении разрешения и смещении формы. Реальный SVG показывает исходный треугольник и дискретную сетку, одна и та же triangleAt, coverage по центрам ячеек; форма не меняется от слайдера resolution. В исходных изображениях 12²=144 и 28 покрытых, 6²=36 и 6 покрытых, 36²=1296 и 240 покрытых при offset0. На 6×6 реальные DOM индексы при offset 0/.01: 7,8,14,15,20,26; .02/.03 добавляют 21. UI изменяет контур checkbox, reset восстанавливает 12,0,true и 28/144. Это не симулятор MSAA, depth/edge sharing/shaders; ограничение видно в интерфейсе. В обеих темах бирюзовая заливка/золотая граница различимы; на mobile два SVG друг под другом удлиняют секцию, зато сохраняют детализацию сетки. Клавиатурные Home/End/ArrowRight выполнены; touch физического устройства не проверен. Не создаёт WebGL; состояние React локально, нет подписок/таймеров; GPU resize/dispose Н/П. Педагогика, результаты, reset и визуальная часть подтверждены, существенных дефектов нет.

### Frame Explorer — принято

FrameExplorer.tsx 1c01eeb597aa5a16794ecd95268f3ff81f4621a3, frameModel.ts cf939c9932337282f9c2c798d24d95676b417bc5; использует ту же coverage. Один набор 3D вершин, pinhole +Z, u=.5+x/z, v=.5-y/z; 23/144 в состояниях Rasterization/Image. Четыре фактических состояния: сцена с лучами камеры и ABC, нормализованная проекция, сетка с контуром и покрытыми центрами, итог без контура/границ ячеек. В режиме Image слабые швы между некоторыми соседними SVG прямоугольниками возможны из-за рендеринга SVG; не выдавать за GPU. Два этапа используют один и тот же pixels array, поэтому покрытие не меняется при переходе. Следующий/Назад, disabled на границах, reset подтверждены четырьмя visual runs и двумя smoke. Прямые stage buttons используют тот же setStep, но отдельный путь click по каждой вкладке в №282 не проверялся; основные состояния/переходы подтверждены. Явно отмечено, что depth/clipping/shaders не моделируются; рисунок мира условный, не точная 3D-проекция. На узком экране подписи ABC мелкие, но различимы; заголовки и пояснения читаемы. Нет внешних ресурсов или подписок; GPU lifecycle Н/П. Принято в пределах модели.

### Lifecycle Simulator — принято

LifecycleLab.tsx 2814d3cc10f7d688adbcb8974b58b0f732e6e9c4, lifecycleModel.ts d18699d662e7935112c62e7f9640af77d6361951. Цель: понять строгий контракт одного владельца; симулятор не утверждает, что Babylon требует именно такой порядок API. Фактические UI значения Engine/Scene/loop/listener: 0/0/0/0 → 1/0/0/0 → 1/1/0/1 → 1/1/1/1; попытка удалить Scene при работающем цикле отклонена, все четыре счётчика сохранены; stop → 1/1/0/1, dispose-scene → 1/0/0/0, dispose-engine → 0/0/0/0. Два цикла в каждом из четырёх визуальных режимов, 8 завершений. Generic reset возвращает исходный status после создания Engine в обоих smoke modes. Ошибочные кнопки оставлены активными намеренно: студент видит причину отказа, не просто disabled. В dark/light текст отказа и успешного завершения виден; четыре карточки на mobile идут вертикально, на desktop 3+1, длинная секция, но все данные доступны. Нет реального Engine, Scene или DOM-подписок; cleanup модели не доказывает cleanup Babylon. GPU resize/dispose Н/П. Принято как state-machine exercise.

### Canvas Resolution Lab — частично

ResizeLab.tsx 9c72a96af34b0d09bc907fb39ae055cea9cd9557, resizeMath.ts 27e78460f40562cddc0b9d154280888aba1f0f70. Обзор V021: initial 640×360 CSS/buffer, 230400 px, .88 MiB; narrow 320×360, 115200 px, .44 MiB; wide DPR3 1280×360 CSS→3840×1080 buffer, 4147200 px, 15.82 MiB. SVG сохраняет aspect и круг, плотность сетки меняется; на mobile крайние значения и подписи помещаются, а при wide остаётся вертикальное пустое место в фиксированном viewBox. Явно обозначена условная сетка и только один RGBA8 buffer, а не полное GPU memory. Generic reset фактически меняет первый slider, но №282 не доказывает педагогический эксперимент удвоения DPR при фиксированном CSS и последующего уменьшения scale. Добавлен отдельный auditResolution в lab-audit.cjs: шесть реальных UI состояний initial, DPR2, DPR2×.25, DPR2×.5, maximum и reset; ожидаемые значения 640×360,1280×720,320×180,640×360,3840×1080,640×360; проверка label, pixels, bytes, формы SVG, равномерного шага сетки, отсутствия canvas/page overflow и отдельные PNG. Равенство количества пикселей DPR2×.5 и baseline; DPR2 при scale1 даёт ×4. Это написанные проверки, не результаты выполнения. F07 Ч до фактического CI. CJS синтаксис нового runner проверен Function; Playwright здесь не запускался.

## Остаток

F05 по действующему журналу 68/72, Inspector async teardown и lifecycle checkpoints ожидают CI №284/287. F07 3/25 (22 остаются), F06/F08/F09 не закрыты. Следующие индивидуальные GPU лаборатории требуют доказательств не только mount/unmount, но и фактического владения ресурсами; не присваивать им статус на основании общего smoke. CI №282 Labs подтверждён, новые изменения требуют следующего запуска; публикация не выполнена.


## Scene Builder и Frame Controller — индивидуальный обзор, ресурсные доказательства

На 13c49d774a4caf811d30fb7285f568e9b5767c1f CI №284/287 ещё без опубликованных jobs. Проверены четыре полных lab PNG из №282 artifact 16304403606 и реальные labs.json rows обеих тем/viewport. Scene Builder: 454×341 desktop и 330×248 mobile, foreground 300/297 в начальной сцене, 0 при отключении Mesh, 0 после смены фона на [184,199,217], 300/297 после reset и возврата [14,23,33]. Реальный resize буфера 340×341/247×248, восстановление исходного размера, два mount/unmount, WEBGL_lose_context + restore success. Педагогически цель отделить Scene/Camera/Light/Mesh, код показывает enabled/scaling/clearColor, GPU only after opt-in. Frame Controller: начальный ручной кадр1, retained visible cube, count и paused в фактических изображениях, два запуска. Пояснение о frame-dependent rotation, coalescing быстрых запросов и manual resize/recovery корректно ограничивает модель. Mobile длинные панели, sticky navbar на full-section capture не доказательство реального перекрытия. Ни один старый row не доказывает actual dispose order; оба Ч.

Добавлен opt-in read-only runtime audit в SceneCanvas: реальные Scene/Engine disposal observable counters, snapshots loops/scenes, unique effect ID, events resize/context/loop/frame/ready/released, errors из cleanupScope. lab-resource-audit.cjs и lab-audit.cjs проверяют два releases у 30 GPU rows (60 release snapshots), 1/1 counters, Scene→Engine, loops/scenes0, отсутствие последующих событий после resize, fresh ID; First Scene actual context event order; Frame Controller 3 manual steps, continuous/pause, no extra frame on resize, manual next frame after resize and restore, restart count1. QA-лог содержит числовые данные и не удерживает Engine/Scene. Приёмка 3/25 не изменена: новые CJS scripts синтаксически проверены, TypeScript, Playwright и реальный WebGL пока не исполнены. Возможны platform-dependent lifecycle/resize timing issues, проверять фактический отчёт, не ослаблять gates. Не утверждаем полную проверку heap/GPU memory или всех подписок; дальнейшие индивидуальные проверки сохраняются. F05 68/72, F06/F08/F09 open.


## 3D Mathematics — Handedness, Angle, Vector

CI №282, SHA 830d6c945ff41df0bd5d6779a94d9328068e8378: реально просмотрены 20 full-section V011 PNG, 32 V016 PNG, 76 canvas V012–V015 PNG и дополнительные 32 canvas V009/V010 PNG (160 суммарно), из четырёх прежних ZIP. Все соответствующие placements overflow=false, без failures. lab-282.json (labs.json в ZIP 16304403606) содержит шесть успешных rows для vector/handedness/angles, два viewport/theme, resetChecked=true; vector rendered/unmounted/restarted, buffer454×341 и330×248. Исходники до текущего изменения совпадают с №282: HandednessLab.tsx 7e0c770707bc316e1626ab6a3d311e9d606f55fa, AngleLab.tsx b2e76cc925e081bc6e82fd366fda7cf295484432, VectorLab.tsx ffa3e1f7c3f0aaea682a5f50ebe87945fa4123b5, vectorScene.ts e86bbcc4a137bbd70b82c82f2c3fd99a26bdadce, vectorMath.ts 9dd5fc9c28cc0f28eace691008ba2349100b2a74.

### Handedness Explorer — принято

Предсказание: при смене описания LH/RH физическая точка остаётся, меняются координата Z и стрелка +Z. Фактический DOM marker invariant при Z=-2,0,2 во всех четырёх режимах, opposite coordinate и изменение положения подписи оси, reset LH/Z2. Скриншоты Z3→RH -3 сохраняют P в одной позиции, при физическом перемещении Z=-3 точка уходит к началу; RH zero на плоскости XY. Красная X, зелёная Y, синяя Z и жёлтая P различимы, хотя при Z=-3 маркер близок к оси и подпись +Z на mobile мелкая. Схема прямо обозначена условной, не изменяет Scene.useRightHandedSystem; нет ложного заявления о повороте реального мира. Pure model React, GPU resize/disposal Н/П; клавиатурное управление и responsive проверены, физический touch не проверен. P/S/V F07 OK.

### Angle Lab — принято

0, ±90/180/360, +45; 90° initial, 0° no arrow, -90° endpoint (120,176), 45° endpoint (120+76/√2,100-76/√2), ±360° same endpoint (196,100), but direction/arc sign differs; actual DOM endpoint, arrow presence and radian text tested in all four modes. 7 states plus initial, reset90. Arc length uses absolute radians, positive mathematical 2D counterclockwise, explicit caveat about 3D axis/engine convention. At full-turn start/end overlap and small arrow is subtle on mobile, text sign and direction distinguish, endpoint is intentionally invariant. No false GPU claim. Pure model local state, no canvas or resources, keyboard and reset confirmed, GPU lifecycle Н/П. P/S/V F07 OK.

### Vector Laboratory — частично

All four modes confirmed at existing UI level: V009/V010/V012 point X/Z sign changes and component path, V013 (-2,1,3)→(1,1,-1) gives (3,0,-4), translation invariant/reversal(-3,0,4)/zero; V014 (-1,1,0)+(2,0,1)=(1,1,1), zero offset one marker; V015 length3 for (2,1,2) and (0,3,0), common translation invariant, coincident0. Actual screenshots show labeled positive axes, markers, distinct arrow/undirected distance and reset. Grid and small markers can be dense at mobile and point-label/axis overlap near origin; camera orbit/zoom and exact numeric UI available. No claim all vector states visually inspected at native full resolution (contact sheets). Existing common lifecycle only representative sum route. New optional LabScene.auditSnapshot is read-only and used only when SceneCanvas audit opt-in; VectorScene records original Mesh/Geometry/Material identity and exposes actual Babylon marker positions, enabled states and vertex buffer data of the line geometry, not derived pure-model answers. Added vector-lab-audit.cjs for point/difference/sum/distance routes in two modes: actual controls, independent arithmetic assertions, real buffer positions and arrow tips, zero states, reset, CSS resize and restored buffer, two mount/stop cycles each. Adds 8 mode rows nested within existing representative vector smoke row (16 additional release snapshots, not 8 additional laboratories). Source snapshots may run on each UI update only when auditing; no network or object references in event. Does not prove all GPU memory released. Existing shared resource audit gates retained. CJS syntax checked by Function; no TypeScript/browser verification yet. F07 remains Ч for vector until actual execution and review. 

F07 5/25, 20 remaining. F05 68/72, CI №284/287 no jobs returned at check, №289 pending. No new release or F05 closure.


## Geometry and Transformations — Index Lab, Geometry Explorer, Transform Studio

Срез CI №282, SHA 830d6c945ff41df0bd5d6779a94d9328068e8378, четыре ранее скачанных visual ZIP, lab artifact 16304403606. Прочитаны все соответствующие report rows (V022–V027, V029/V031/V032/V033); overflow=false, failure absent. Реально просмотрены 152 canvas PNG Geometry Explorer (5 placements ×4 с разным числом states), 20 full-section Index Lab и 80 canvas Transform Studio: 252 PNG в уменьшенных контактных листах, не native-resolution review каждой детали. В lab report по обоим режимам geometry/indices/transform success/resetChecked, GPU render/unmount/restart; geometry buffer454×341 и330×248, transform652×489 и330×248. Проверены blob SHA до текущего изменения: GeometryExplorer c28b0e9a96fd4da8dc81bb06a37c0e9c911397d0, IndexLab d1674211bf19c5678046534d5347637214a13455, geometryScene ae7101f9b9763f8a0db648bc696183fb257c866b, geometryModel ce55424b9ea49811a5010c7f8cde6e25980b2752, TransformLab 6b18bb96503becaedac30ad1258dbab116736071, transform scene b9cad5eebaf21f68699c19d635f605de3c185fbd, parameters 88e32b5353715d3485bb286c6bb986e53f988e8b — совпадают с №282.

### Index Lab — принято

Исходный quad 4 positions, indices [0,1,2,0,2,3], 2 triangles; reverse [0,2,1,0,3,2], single reverse [0,2,1], single [0,1,2], reset. V026 в каждом из четырёх режимов проверяет 4 SVG circle, число заполненных polygon, число arrows равно числу indices, dot product arrow/edge positive и cross product ~0; code/status соответствуют exact indices. В фактических PNG видны обе стрелки вдоль общей диагонали, reversal меняет направления без изменения силуэта, при single vertex3 остаётся, но второй polygon исчезает. Mobile код требует горизонтальной прокрутки, диаграмма небольшая, но различима; no page overflow. Визуализация прямо обозначена XY-схемой, не утверждает универсальное правило culling вне handedness/material. Чистая модель, no Canvas, React local state; GPU resize/lifecycle Н/П. P/S/V F07 OK.

### Geometry Explorer — частично

Реальные V022/V027 box24/36, solid/wire unchanged, sphere detail8=231/1200→4=91/432. V024 нормали box→sphere and low detail, counts stable on toggle. V025 all four shapes, cylinder detail8=38/96, plane4/6, wireframe two triangles, reset. V023 sphere detail4/16/32=91/432,703/3888,2415/13872; cylinder4/16/32=22/48,70/192,134/384; size1→3 at detail16 unchanged counts, visible size change. Rendered contrast in solid/wireframe readable in all modes; plane solid darker, sphere at size1 small, dense wireframe and arrows overlap on small screens; stated sample limit and number counts resolve ambiguity. Source explicitly explains rebuilding on size change and unlit guide wireframe, not universal property. Existing evidence does not prove actual Mesh/Geometry replacement or release of replaced normal helper.

New opt-in auditSnapshot returns actual IDs, counts, index range, local bounds, normal shaft/arrow tip data sampled from actual uploaded vertex arrays, build/dispose observable counters for Mesh and sampled LinesMesh; material shared across rebuilds. geometry-transform-lab-audit.cjs uses representative parameter focus and 13 semantic UI states: solid/wire/normal toggles retain IDs; detail/size/shape rebuild changes IDs and requires balanced disposal counters; expected counts from confirmed pinned engine, bounds, index validity, fixed visual normal length .24 and arrow tips, stats synchronization, reset and resize/restored buffer. Other four pedagogical focus routes covered by existing visual tests; no claim separate resource teardown for every focus yet. Shared generic 2 mount/release gates remain mandatory. New runtime instrumentation/Playwright not yet executed, F07 Ч.

### Transform Studio — частично

V029 nonuniform (2,.5,1) local3.2/.6/.9, yaw90 changes direction not local size; V031 positions (2,1,-1)/(2,0,-1)/(-2,1,2), center on grid distinct from base; V032 yaw90/180 and two pitch+yaw orders, visual marker distinguishes rotation, code uses radians; V033 scale2→.5→1, dimensions3.2/2.4/1.8→.8/.6/.45→1.6/1.2/.9. All four mode rows validate actual UI values and generated code. Screenshots show small but distinct marker and world axes/grid; half-size object especially small mobile, camera zoom available. UI explicitly distinguishes local lengths and world AABB, marker excluded from dimensions. Combined representative /labs/transform/ old smoke reset passed. Added actual world snapshot of main Mesh and child marker, source identity references, world/local bounds, rotation, scale, wireframe, axes. Nine-state combined-route audit validates independent Y rotation and marker parent transform, world AABB for nonuniform scaling followed by yaw, exact local geometry 24/36 and unchanged references, local UI dimensions, solved target, toggles, reset and resize. Pitch+yaw states previously checked visually, not newly measured by runtime assertions; clipboard/fullscreen separate F08 review. Other focus routes reuse same factory; not claiming every route lifecycle verified. Shared generic release evidence still required.

Vector snapshot additionally narrows scene.meshes to Mesh via instanceof before accessing geometry and requires all scene meshes accounted for, to avoid assuming AbstractMesh API. CJS syntax checked using Function; TypeScript, actual new browser checks and disposal counters pending. CI №284/287/289 no jobs returned, №290 pending at check. F07 6/25, 19 remaining; F05 68/72 unchanged, F06/F08/F09 open. No new release.
