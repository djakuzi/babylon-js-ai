---
slug: /project/architecture/foundation-architecture
---

# Architecture 2.0 — целевая структура и миграция

Статус: принято как направление F03, реализация по шагам; не описание фактического дерева. Baseline: 4cf9cabeb0f6bddf8c4678c38ceb16380360748e. Основание: [аудит](../workflow/foundation-repository-audit.md), [Blind research](../workflow/foundation-blind-research.md), [визуальный инвентарь](../workflow/foundation-visual-inventory.md). Работа напрямую в main, опубликованный v1.0.0 сохраняется.

## Границы ответственности

| Область | Источник истины | Зависимости |
| --- | --- | --- |
| curriculum | Шесть уровней, реестры, уроки MDX, ресурсы уроков | Данные не зависят от React или Docusaurus; MDX presentation использует явный интерфейс сайта |
| docs | Проектные знания, стандарты, ADR, правила, история | Markdown; не является хранилищем учебных данных |
| apps/documentation | Docusaurus, навигация, UI, адаптеры MDX, build и browser tests | Читает curriculum/docs, использует учебные модели и лаборатории |
| labs | Канонические чистые TypeScript-модели учебных вычислений и состояний | Без Babylon.js, React, Docusaurus, Node/browser API и импортов приложения; scene factories остаются в apps/documentation, автономные сцены в examples |
| examples | Самостоятельные TypeScript/Vite-проекты | Не зависят от React/Docusaurus; общую логику используют по явному контракту |
| .ai-core | Канонические Skills | Ссылаются на docs и AGENTS, не дублируют правила |

Логические границы labs/examples утверждены; физический вынос выполняется только после проверки реальных импортов и автономной сборки. Не создавать пустые каталоги, npm workspaces, packages, backend или универсальный runtime без потребителя. SceneCanvas остаётся React-адаптером приложения, а sceneContract, renderGate и чистые модели могут быть выделены по факту проверенных потребителей.

## Целевое дерево

```text
curriculum/
  AGENTS.md
  levels.json
  index.md
  beginner/
    registry.json
    introduction/
      beginner-introduction-graphics.mdx
    mathematics/
      beginner-mathematics-axes.mdx
    ... остальные существующие модули
docs/
  index.md
  project/
    architecture/
    code/
    workflow/
    agents/
    quality/
  apps/documentation/
  curriculum/
  labs/
  design/
apps/documentation/
  src/
    config/
    navigation/
    curriculum/       # адаптеры и прогресс, не канонические данные
    components/
    demonstrations/   # React-адаптеры до обоснованного извлечения
    runtime/
    styles/
  scripts/
  tests/
examples/             # M05.1: First Scene и Lunar Outpost
labs/                 # после проверки границ
.ai-core/
.github/
```

Сохранить текущие имена модулей и MDX на первом переносе. Не вводить вложенность lesson-01/lesson.mdx без задачи: она увеличит число изменений и не даст преимущества для существующих материалов. Ресурсы размещать рядом с владельцем, когда они появятся. Будущие уровни пока только в levels.json и roadmap; не создавать фиктивные уроки и пустые реестры.

## Модель учебных данных

levels.json: schemaVersion и упорядоченные descriptors (id, title, description, status=available/planned). Registry уровня сохраняет существующие module/lesson ID, title, prerequisites, outcomes, status. Разделить доступность урока (planned/review/ready), результат независимого аудита Foundation и личный прогресс. Не понижать исторические ready массово ради новой приёмки.

Единый каталог должен строить глобальную карту ID, индекс уровней и модулей, маршруты и порядок. Следующая версия валидатора: уникальность ID во всей академии, соответствие level/module, существование prerequisite, отсутствие зависимости на будущий уровень, DAG и доступность prerequisite. Для ordered curriculum допускается более строгая проверка на forward edges, если это документированное соглашение. Не ослаблять проверку 12/72: оставить её как manifest принятого Beginner, а не универсальный инвариант всех уровней. Требуемые counts для релиза обновляются явно при согласованном изменении программы.

Маршрут урока: `/learn/<level>/<stable-id>/`; существующие /learn/beginner/... сохраняются побайтово как URL. Каталог /beginner/, /roadmap/, /labs/transform/ и baseUrl /babylon-js-ai/ сохраняются. Публичный /docs/ — второй экземпляр docs plugin с отдельным ID, sidebar и поисковой областью; не включать учебные MDX в проектные docs.

Progress: ключ babylon-academy:progress:v1 и значения studied/practiced/applied/mastered остаются совместимыми. Store использует полный набор ready ID всех уровней, а не выбранный уровень; фильтры UI не удаляют чужие записи. Проверить чтение старого сохранения, переключение уровней, неизвестные и недоступные уроки, отказ LocalStorage и отдельный capstone key. Если нужен новый формат, предусмотреть миграцию и тест старых данных.

## Миграция

M06.1 / F04: отдельный экземпляр docs plugin project читает корневой docs/ напрямую, с собственным sidebar и /docs/. Каждый Markdown имеет явный абсолютный slug. Route manifest обнаруживает их рекурсивно, проверяет уникальность и включает в production/browser/public QA; поисковый индекс уроков не меняет формат. История первого релиза отделена в sidebar. Реальные сборка, поиск проектных материалов, source metadata и перенос правил в тематические sections ещё открыты.

M05.2: 13 чистых моделей перенесены в корневой `labs/` без изменения их Git blobs. Сайт копирует их перед dev/build/test/typecheck; unit-тесты импортируют канонические файлы непосредственно. Scene factories остаются в приложении, где разрешается закреплённый Babylon.js; отдельный пакет сцены не вводится до появления независимого потребителя. Исправлен оставшийся импорт frameScene на генерируемую ссылку First Scene. CI ожидается.

M05.1: оба standalone-примера перемещены в корневой `examples/`, канонические world.ts/outpostWorld.ts/outpostModel.ts принадлежат примерам. Сайт генерирует точные копии в `src/generated/reference/` перед dev/build/test/typecheck; это сохраняет локальное разрешение Babylon.js без workspaces и зависимости примеров от сайта. CI отдельно собирает оба проекта. Проверка автономных сборок и браузера ожидается; выделение чистых моделей и общих сцен — M05.2.

M04: `apps/documentation/release/manifest.json` задаёт требования конкретного релиза и отдельный `publicationApproved` (false до F11). `route-manifest.mjs` строит единый список ожидаемых маршрутов из реестров и статических страниц; `check-build-routes.mjs` сравнивает его с production HTML (404 fallback исключён), browser/public проверки используют тот же список. Проверка публичного индекса сверяет точные ID доступных уроков. Store сохраняет прежний ключ и семантику фильтрации ready ID; добавлен тест межуровневых записей и отдельного capstone key. Реальный браузерный тест двух уровней остаётся F10.

M03.1: общий core.mjs и типизированный контракт, Node loader, level-aware каталог/навигация, валидатор и индекс/ссылки. M03.2: сборочный снимок реестров, автоматически подключаемый браузерным адаптером; route plugin и общий LevelCatalogPage для доступных уровней. Генератор запускается перед dev/build/typecheck. Planned не получают маршрут каталога. Синтетическая интеграционная проверка полного production build и браузера ещё открыта.

M01 и M02 внесены в main; результат CI следует проверить на соответствующих SHA. M02 сохраняет исходные blob SHA всех 72 MDX и реестра, меняет только пути и связанные потребители. Старые пути в исторических аудитах описывают их исходный срез.

| Шаг | Изменение | Gate |
| --- | --- | --- |
| M01 | Корневой levels.json, Roadmap использует каталог; Edit main; включить standalone Transform в route/public checks | Unit и CI; 6 уровней, 77 маршрутов × 2 режима в route audit |
| M02 | Перенос docs/learning в curriculum без изменений тела уроков; beginner.json -> curriculum/beginner/registry.json; синхронизация конфигурации, скриптов, тестов, AGENTS, ссылок, Skills | Атомарный коммит, 72 неизменных MDX blobs либо обоснованные правки ссылок, 12 модулей, старые URL, CI |
| M03 | Общая модель реестра, resolver маршрутов/файлов, проверка prerequisites, единый manifest доступности | Тест синтетического второго уровня и межуровневых зависимостей; сохранение Beginner |
| M04 | Полнота публичных маршрутов и разделение release manifest от учебного реестра, безопасный store | Тесты URL, старого прогресса и сохранения межуровневых записей |
| M05 | Проверить независимость standalone и scene factories, извлечь только подтверждённые общие модули | Обе Vite-сборки, browser/labs, отсутствие циклов и обратных зависимостей |
| M06 | Публичный /docs/, отдельный sidebar, репозиторные ссылки и документация в стиле Blind (F04) | Production build и проверка всех docs/learn routes, поиска и edit/source links |

Перед M02 инвентаризировать все пути и ссылки по фактическим исходникам; GitHub code-search может быть неполным. Проверить относительные ссылки в MDX и Markdown, импорты JSON, тестовые фикстуры, workflow, Skills и README. Исторические аудиты сохраняют старые пути как свидетельство исходного SHA, не переписывать историю. Использовать один Git tree commit для взаимозависимых изменений. Не удалять старые данные до подтверждения корректности нового дерева; rollback — revert коммита, не force push.

## Решения и ограничения

Выбран минимальный перенос без смены фреймворка, нового менеджера пакетов или обязательного монорепо. M01 вводит только метаданные уровней, не полноценный каталог всех уроков. F01 остаётся открытым для дочерних визуализаций, детальной педагогической и браузерной приёмки; F03 не закрывать до успешной реализации и проверок. Точный механизм второго docs plugin и поискового индекса требуется проверить на закреплённых версиях. Локальный Git checkout недоступен в текущем окружении (DNS GitHub), поэтому изменения проверяются через Git tree, статические проверки и CI; не объявлять CI пройденным до результата.


## Уточнение фактических границ F09

На срезе fedb643f1a77772900c6bc8c842c59e4ab0d014e проверены 14 чистых моделей в labs, ядро curriculum/core.mjs и core.d.mts, отдельный Node loader curriculum/load.mjs, шесть TS-файлов двух standalone examples. У моделей нет импортов и токенов browser globals; core не имеет импортов, loader использует node:fs и core; examples импортируют только собственные файлы и @babylonjs/core. Git tree не содержит tracked generated в известных output roots. Это текущий фактический срез, а не утверждение о завершении F03/F10 или полном доказательстве отсутствия side effects. Новый architecture-boundaries.test.mjs проверяет статические module edges, запрет очевидных host identifiers для pure modules, разрешение локальных путей и циклы, отсутствие tracked generated. Не переносить scene factories в labs на основании старого целевого описания; выделение дополнительного пакета требует самостоятельного потребителя и решения. F10 отложен.


## Сверка реализованной архитектуры после №319

На 0f74004f9d3c184916d33db3caf92928f4ff7dc3 [№319](https://github.com/djakuzi/babylon-js-ai/actions/runs/48399994703) подтвердил 300/300 unit tests, 113 production routes, обе standalone-сборки, browser, routes, labs, четыре visual modes и security. Проверены pure/acyclic lab models, отдельные core/Node loader, отсутствие tracked generated outputs, synthetic second-level prerequisites и запрет future-level/cycle, сохранение legacy Beginner progress при изменениях другого уровня, разделение project/lesson routes and search. Срез 2be03d9: catalog.ts делегирует core, config использует отдельный docs plugin, release manifest требует 12/72 Beginner и сохраняет publicationApproved=false. Реализация M01–M06.5 подтверждена в Beginner scope; не объявлять F10 масштабирование (~572 урока), физический touch, публичный deployment или F11 выполненными. Первоначальные наблюдения сверены в [F01](../workflow/foundation-repository-audit.md). №322 подтвердил 9/9 jobs на 2be03d9; не добавлять новые пакеты или переносы ради закрытия статусов.
