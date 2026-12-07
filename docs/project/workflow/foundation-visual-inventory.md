---
slug: /project/workflow/foundation-visual-inventory
---

# F01 — Инвентарь визуализаций Beginner

Первичный срез исходников: 744ff0d1a0584b455082c2fc0d9d7961f4679bd0. Инвентарь пополняется при чтении уроков. Статус «найдено» не означает «визуально принято». Баллы до просмотра фактического рендера не выставляются.

## Модель учёта

Различать реализацию (компонент или inline-диаграмму), конкретное место использования в уроке и режим/состояние. Один компонент может показывать несколько визуальных объектов, а один режим — использоваться в разных педагогических контекстах. Не считать screenshot одного экземпляра приёмкой всех остальных.

Для каждого места фиксировать стабильный ID, урок, исходник, режим, ожидаемую концепцию, состояния для съёмки, ссылки на кадры и числовые доказательства, оценку по рубрике Foundation, дефекты и повторную приёмку. Строки ниже фиксируют только найденные места; при детальном аудите уточнять дочерние визуальные объекты, состояния и геометрию. Номера строк относятся к SHA среза.

## Охват первичного поиска

| Модуль | MDX просмотрено на визуальные конструкции | Всего уроков | Найдено мест |
| --- | ---: | ---: | ---: |
| Introduction | 5 | 5 | 5 |
| Getting Started | 4 | 4 | 3 |
| Mathematics | 8 | 8 | 8 |
| Engine & Scene | 6 | 6 | 5 |
| Geometry | 6 | 6 | 6 |
| Transformations | 7 | 7 | 7 |
| Cameras | 9 | 9 | 10 |
| Lighting | 7 | 7 | 7 |
| Materials | 8 | 8 | 9 |
| Debugging | 5 | 5 | 6 |
| Practice | 4 | 4 | 5 |
| Final Project | 3 | 3 | 3 |
| Всего | 72 | 72 | 74 |

Поиск по исходникам MDX включает импорты демонстраций, JSX, Mermaid, Markdown images. Canvas в fenced HTML-примере first-scene не является отдельным визуальным объектом опубликованного урока. Компоненты, вызываемые косвенно, страницы сайта, CSS и вложенные SVG требуют отдельной проверки. 74 места — нижняя граница инвентаря, не окончательное число изображений.

## Найденные места

Пути: `docs/learning/beginner/<module>/beginner-<module>-<suffix>.mdx`. Компоненты — `apps/documentation/src/demonstrations/<area>/`, если не указано иное.

| ID | Урок (module/suffix) | Строка | Реализация / режим | Что проверить |
| --- | --- | ---: | --- | --- |
| BEG-V001 | introduction/graphics | 34 | RasterLab | Два SVG, одна исходная геометрия, pixel-center coverage, сетка, outline on/off, минимальное/максимальное разрешение |
| BEG-V002 | introduction/babylon | 31 | Mermaid | Отношения объектов, Engine/Scene/Mesh и направление связей |
| BEG-V003 | introduction/cpu-gpu | 51 | Mermaid | Поток данных и команд, не смешивать CPU и GPU ответственность |
| BEG-V004 | introduction/frame | 22 | FrameExplorer | Четыре этапа одной формы, согласованность проекции и растеризации, шаги назад/вперёд |
| BEG-V005 | introduction/graphics-apis | 20 | Mermaid | Уровни API и движка, корректные отношения |
| BEG-V006 | getting-started/first-scene | 68 | FirstSceneLab | Запуск, управление, соответствие коду, реальный кадр |
| BEG-V007 | getting-started/minimal-app | 22 | Mermaid | Файлы и точка входа |
| BEG-V008 | getting-started/setup | 37 | Mermaid | Инструменты и их ответственность |
| BEG-V009 | mathematics/space | 26 | VectorLab: point | Положение точки, базис, камера и координатная сетка |
| BEG-V010 | mathematics/axes | 43 | VectorLab: point | Метки осей, положительные/отрицательные направления, проекции |
| BEG-V011 | mathematics/handedness | 34 | HandednessLab | Одна физическая точка, смена базиса LH/RH, Z=0 и ненулевые знаки |
| BEG-V012 | mathematics/vector3 | 56 | VectorLab: point | Связь компонентов Vector3 с положением и кодом |
| BEG-V013 | mathematics/position-direction | 38 | VectorLab: difference | Точки A/B, направленный B−A, совпадение |
| BEG-V014 | mathematics/vector-add | 22 | VectorLab: sum | Направление смещения, A+B, нулевой вектор |
| BEG-V015 | mathematics/distance | 43 | VectorLab: distance | Длина AB, инвариант при общем переносе, нулевое расстояние |
| BEG-V016 | mathematics/angles | 43 | AngleLab | Знаки, направление дуги, 0/±90/±180/±360°, единичная окружность |
| BEG-V017 | engine-scene/engine | 20 | Mermaid | Engine, canvas и ответственность |
| BEG-V018 | engine-scene/lifecycle | 20 | Mermaid | Последовательность создания и освобождения |
| BEG-V019 | engine-scene/lifecycle | 49 | LifecycleLab | Переходы жизненного цикла |
| BEG-V020 | engine-scene/render-loop | 37 | FrameLoopLab | Ручной кадр, пауза, счётчик |
| BEG-V021 | engine-scene/resize | 32 | ResizeLab | CSS-размер и буфер, пропорции |
| BEG-V022 | geometry/mesh | 43 | GeometryExplorer | Mesh, геометрия и данные |
| BEG-V023 | geometry/meshbuilder | 39 | GeometryExplorer | Параметры создания и код |
| BEG-V024 | geometry/normals | 24 | GeometryExplorer | Вершинные нормали, направление и длина |
| BEG-V025 | geometry/primitives | 31 | GeometryExplorer | Примитивы и детализация |
| BEG-V026 | geometry/triangles | 22 | IndexLab | Порядок обхода, индексы, обратная ориентация |
| BEG-V027 | geometry/vertices | 22 | GeometryExplorer | Вершинные записи, индексы и счётчики |
| BEG-V028 | transformations/composition | 27 | CompositionLab | Порядок scale/rotate и вычисленные вершины |
| BEG-V029 | transformations/nonuniform | 30 | TransformLab | Неравномерный масштаб и оси |
| BEG-V030 | transformations/pivot | 32 | SpacePivotLab: pivot | Pivot, центр, траектория вращения |
| BEG-V031 | transformations/position | 38 | TransformLab | Перемещение по заданным осям |
| BEG-V032 | transformations/rotation | 35 | TransformLab | Ось и знак вращения |
| BEG-V033 | transformations/scaling | 33 | TransformLab | Масштаб и размер |
| BEG-V034 | transformations/spaces | 31 | SpacePivotLab: space | Локальный и мировой базисы |
| BEG-V035 | cameras/arcrotate | 38 | NavigationLab | Орбитальная камера и target |
| BEG-V036 | cameras/camera-controls | 40 | NavigationLab | Ввод, управление, reset |
| BEG-V037 | cameras/camera | 41 | CameraSimulator | Роль камеры, направление взгляда |
| BEG-V038 | cameras/clipping | 29 | CameraSimulator | Near/Far и фактическая видимость |
| BEG-V039 | cameras/fov | 37 | CameraSimulator | FOV, фиксированная глубина |
| BEG-V040 | cameras/orthographic | 39 | CameraSimulator | Ортографическая высота и размер объектов |
| BEG-V041 | cameras/perspective | 31 | Inline SVG | Согласованность H/2H, d/2d и угла |
| BEG-V042 | cameras/perspective | 50 | CameraSimulator | Отношение видимых размеров и глубина |
| BEG-V043 | cameras/target | 31 | CameraSimulator | Target и изменение направления взгляда |
| BEG-V044 | cameras/universal | 32 | NavigationLab | Свободная камера и движение |
| BEG-V045 | lighting/directional | 31 | LightStudio: directional | Параллельные направления |
| BEG-V046 | lighting/hemispheric | 32 | LightStudio: hemispheric | Верхняя и нижняя полусферы |
| BEG-V047 | lighting/light-color | 36 | LightStudio: directional | Цвет и интенсивность |
| BEG-V048 | lighting/light-combination | 35 | LightStudio: directional, combine=true | Вклад источников света |
| BEG-V049 | lighting/light | 37 | LightStudio: directional | Роль света в сцене |
| BEG-V050 | lighting/point | 33 | LightStudio: point | Положение и расстояние |
| BEG-V051 | lighting/spot | 33 | LightStudio: spot | Конус и направление |
| BEG-V052 | materials/alpha | 23 | AlphaLab | Порядок смешивания, alpha=0/1 |
| BEG-V053 | materials/alpha | 36 | MaterialStudio: alpha | Прозрачность, перекрытие |
| BEG-V054 | materials/color | 38 | MaterialStudio: color | Компоненты цвета |
| BEG-V055 | materials/diffuse | 31 | MaterialStudio: diffuse | Диффузный вклад |
| BEG-V056 | materials/emissive | 35 | MaterialStudio: emissive | Самосвечение против освещения сцены |
| BEG-V057 | materials/material | 30 | MaterialStudio: material | Связь Mesh и Material |
| BEG-V058 | materials/specular | 31 | MaterialStudio: specular | Блик, камера и свет |
| BEG-V059 | materials/standard | 43 | MaterialStudio: standard | Параметры StandardMaterial |
| BEG-V060 | materials/wireframe | 29 | MaterialStudio: wireframe | Рёбра треугольников |
| BEG-V061 | debugging/basic-metrics | 43 | MetricsLab | Реальные счётчики, условия измерения |
| BEG-V062 | debugging/debug-transforms | 43 | BrokenScene | Диагностика transform |
| BEG-V063 | debugging/inspect-objects | 40 | BrokenScene: inspect=true | Свойства объекта и наблюдаемая сцена |
| BEG-V064 | debugging/inspector | 22 | Mermaid | Порядок диагностики Inspector |
| BEG-V065 | debugging/invisible-scene | 20 | Mermaid | Дерево причин невидимости |
| BEG-V066 | debugging/invisible-scene | 46 | BrokenScene | Неисправности, восстановление, наблюдаемые значения |
| BEG-V067 | practice/architecture-scene | 22 | RelayWorkshop: architecture | Границы ответственности сцены |
| BEG-V068 | practice/architecture-scene | 28 | Mermaid | Зависимости и порядок сборки |
| BEG-V069 | practice/camera-light-practice | 22 | RelayWorkshop: presentation | Камера, свет, читаемость композиции |
| BEG-V070 | practice/geometry-composition | 35 | RelayWorkshop: composition | Примитивы, положение и композиция |
| BEG-V071 | practice/reproduce | 22 | RelayWorkshop: reproduce | Воспроизведение эталона и критерии |
| BEG-V072 | final-project/brief | 18 | OutpostLab | Эталон, композиция и day/night |
| BEG-V073 | final-project/build | 83 | OutpostLab | Соответствие этапам сборки и эталону |
| BEG-V074 | final-project/review | 35 | ProjectRubric | Понятность критериев, состояния и локальный черновик |

В трёх уроках (getting-started/first-mesh, engine-scene/dispose, engine-scene/scene) при первичном поиске не найдено отдельного встроенного визуального компонента или диаграммы. Проверить педагогическую необходимость иллюстрации и текстовые ссылки при F05.

По обнаруженным местам: 10 Mermaid, 63 включения React-демонстраций/рубрики (24 разных компонента), 1 inline SVG. VectorLab используется шесть раз в четырёх режимах; CameraSimulator — в шести уроках; GeometryExplorer — в пяти; LightStudio — в семи; MaterialStudio — в восьми. 25 опорных лабораторных сценариев CI включают два режима SpacePivotLab. RasterLab содержит два SVG; FrameExplorer — четыре последовательных состояния SVG. Это ещё не инвентаризация всех дочерних объектов.

## Первые наблюдения по исходникам

| ID | Место | Наблюдение | Проверка и направление исправления |
| --- | --- | --- | --- |
| VIS-001 | BEG-V011 | HandednessLab показывает знак Z и текст координат, но не рисует физическую точку P. | Добавить математически согласованную пространственную схему; проверить инвариант положения и знаки. |
| VIS-002 | BEG-V009/010/012–015 | VectorLab имеет внешнюю текстовую легенду, но vectorScene не рисует метки осей; линии смещения не имеют наконечников. | Проверить реальные ракурсы; добавить метки +X/+Y/+Z и O, направленные стрелки там, где изображён вектор, и не полагаться только на цвет. |
| VIS-003 | BEG-V004 | FrameExplorer использует отдельные вручную заданные полигоны для сцены и проекции, а растр — независимую формулу заполнения ячеек. Общий геометрический источник отсутствует. | Построить все этапы из одной модели треугольника, проекции и coverage; сравнить координаты и снимки. Уточнить границы упрощения. |
| VIS-004 | BEG-V016 | AngleLab вычисляет дугу через sin/cos (хорошо), но её направление не маркируется: ±360° дают одинаковый контур и радиус; различие остаётся в тексте. | Проверить крайние углы и фактическую читаемость. Добавить направление обхода и явно показать полный оборот, сохранить математическую модель. |

VIS-003/004 — новые наблюдения по коду, не окончательные визуальные оценки. VIS-001/002 уточняют первичный аудит. RasterLab, напротив, уже использует общий triangleAt/coverage для непрерывной формы и дискретной сетки: этот подход стоит сохранить, после проверки точности и рендера.

### Дополнительные наблюдения (источники, не визуальные оценки)

- VIS-005 / BEG-V026 (geometry/triangles, IndexLab.tsx): подпись порядка обхода выводится как текст `1→`, `2→`, `3→` в фиксированном горизонтальном направлении независимо от направления ребра. Смена порядка индексов меняет положение подписей, но не направление стрелок. Требуется вычислять ориентированные стрелки по фактическим рёбрам, проверить оба треугольника, исходный и обратный порядок. Проверить фактический рендер перед утверждением исправления.
- BEG-V041 (cameras/perspective, inline SVG): по исходным координатам расстояния от камеры 180 и 360, высоты сечений 90 и 180. Пропорция H/2H верна. Схема не является масштабным рисунком FOV=60° из примера (геометрически угол около 28,1°); важно явно маркировать схематичность либо рассчитывать координаты из FOV. Проверить читаемость и подписи.
- GeometryExplorer и CameraSimulator имеют общий интерфейс без lesson-specific mode. Это не автоматически дефект; необходимо проверять, достаточно ли подсвечена конкретная учебная задача в каждом из 5 и 6 уроков соответственно.
- CompositionLab уже рассчитывает координаты преобразованных вершин из transformPoint. Сохранить принцип единой математической модели и проверить крайние значения/ориентацию осей.

## Матрица будущей съёмки

Для каждого места: desktop-light, desktop-dark, mobile-light, mobile-dark; начальное состояние и существенные режимы/границы. Не умножать бессмысленно идентичные снимки, но проверять контекст повторного использования. Для пространственных сцен — опорный ракурс, альтернативный ракурс, значения параметров, числовое доказательство геометрии, состояние до/после изменения. Для статической схемы — читаемость, математические связи, соответствие тексту и отсутствие обрезки.

Оценки: 0/74 мест принято; все места ожидают просмотр кадров. Количество оценённых уроков по педагогической рубрике остаётся 0/72. Не заменять полную инвентаризацию поиском по ограниченному набору регулярных выражений.

## F05/F06 — первая итерация исправлений

| ID | Изменение | Доказательство и статус |
| --- | --- | --- |
| VIS-001 / BEG-V011 | P, O, подписанные оси и пунктир компонентов из handednessPoint/handednessDiagram; инвариант положения при смене системы | Добавлен unit-тест всех целых Z от −3 до 3 и отражения оси; фактический рендер не принят |
| VIS-003 / BEG-V004 | Один frameVertices, явная перспективная проекция, coverage на сетке 12 × 12, постоянный цвет | Добавлен unit-тест проекции и покрытия; фактический рендер не принят |
| VIS-004 / BEG-V016 | Вычисляемый наконечник дуги по касательной, отдельное направление и полный оборот, кнопка −360° | Добавлен unit-тест совпадения конечного направления и противоположности наконечников; фактический рендер не принят |

VIS-002 и VIS-005: реализованы вычисляемые наконечники в 3D и на фактических рёбрах индексированных граней; добавлены billboard-подписи +X/+Y/+Z и O/A/B/C. Расстояние оставлено ненаправленным отрезком. Добавлены числовые тесты направления каждого ребра и наконечников в 3D, включая вертикальный и нулевой вектор. Все пять исправлений ожидают CI и визуальной приёмки; баллы без кадров не выставлены.
