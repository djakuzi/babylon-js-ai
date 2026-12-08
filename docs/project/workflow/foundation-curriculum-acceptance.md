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

Состояния: НП — не проверено; ОК — подтверждено с доказательством; Д — дефект; Н/П — неприменимо с обоснованием. Статус принятия возможен только при проверке всех применимых критериев, отсутствии существенных дефектов и выполнении порога. Формальное прохождение квиза или лаборатории не подтверждает самостоятельную задачу.

## Матрица уроков

Столбцы П — пример, С — самостоятельная задача, В — визуализации. На старте все три остаются НП. Записывать доказательства в последующих подразделах журнала, ссылаясь на ID урока. Числа и остатки предварительного review остаются в исходном аудите.

| Урок (module/suffix) | Визуальные места | П | С | В | Итог /100 |
| --- | --- | --- | --- | --- | --- |
| introduction/graphics | BEG-V001 | НП | НП | НП | — |
| introduction/frame | BEG-V004 | НП | НП | НП | — |
| introduction/cpu-gpu | BEG-V003 | НП | НП | НП | — |
| introduction/graphics-apis | BEG-V005 | НП | НП | НП | — |
| introduction/babylon | BEG-V002 | НП | НП | НП | — |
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
