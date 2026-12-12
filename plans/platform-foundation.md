# Platform Foundation — v4.0.0

Рабочий план миграции, не публичная техническая документация. Согласован владельцем 12 декабря 2026 года. Название: 3D Academy, репозиторий djakuzi/3d-academy, ветка main. Целевой релиз — v4.0.0. Learn Engine не переносится в этом этапе; его репозиторий сохраняется как источник будущей миграции. Не расширять Beginner или Junior–Boss в рамках миграции.

## Baseline (PF01, 12.12.2026)

- Исходный HEAD и стабильный выпуск: [v3.1.1](https://github.com/djakuzi/3d-academy/releases/tag/v3.1.1), SHA 92d2c808b45728599f51c498af36e963b0f5db60. [CI](https://github.com/djakuzi/3d-academy/actions/runs/48966395392): ранее 17 успешных jobs, включая deploy, public-check и release. Это доказательство старого релиза, не новой сборки или адреса.
- Git tree 301525893f1d6d922123674a8b23341fd2e42530: 398 blobs, включая 221 в apps, 79 в curriculum, 26 в docs, 19 в examples, 15 в labs, 15 в .ai-core, 10 в scripts, 4 в .github. Рекурсивное дерево не усечено. Полный текст каждого файла ещё не проверен.
- Academy: Docusaurus 3.10.2, React 19.2.0, Babylon.js 9.39.0, TypeScript 5.9.3. 12 модулей, 72 урока, 25 лабораторий, First Scene и Lunar Outpost. Documentation остаётся независимой сборкой. Node.js 22.
- Curriculum: curriculum/levels.json, beginner/registry.json, core.mjs и load.mjs; lessonRoute привязан к /learn/, curriculum-routes регистрирует levelId без courseId, sidebars использует один generated snapshot. Сохранить ID, prerequisites, milestone-модель и исходные тексты.
- Storage: apps/academy/src/curriculum/progress.ts — babylon-academy:progress:v1; progressStore сохраняет отображение lessonId -> studied/practiced/applied/mastered и fallback в памяти. Проверить также resume, настройки, PWA dismissal, проектные рубрики и прочие ключи.
- Runtime: apps/academy/src/runtime/sceneContract.ts зависит от Babylon Engine/Scene; SceneCanvas, демонстрации и чистые модели labs/ требуют классификации по зависимостям. Не создавать общий графический движок; извлекать только нейтральные контракты.
- PWA: plugins/academy-pwa.cjs, academy-worker.js, Root и InstallApplication; manifest id зависит от baseUrl, inventory исключает docs. Нужна проверка перехода между scope/cache names и обновления старой установки.
- Docs и skills: два независимых Docusaurus config; 12 skills в .ai-core/academy/skills. skills.test.mjs фиксирует набор и пути обоих plugin manifests; при реструктуризации обновлять оба клиента и тесты. В docs/apps/documentation/sections/setup.md есть устаревшая ссылка на v2.1.1.
- CI: documentation-verify.yml, foundation-scalability.yml, technical-documentation-verify.yml; release-publication.mjs содержит hard-coded старые repo и public URL. Сохранить независимые build artifacts, exact SHA, security, F10 и public-check.

## Риск переименования (приоритет перед PF02–PF04)

Переименование репозитория подтверждено; main не изменён относительно стабильного SHA. Новый ожидаемый Pages base: /3d-academy/, Documentation: /3d-academy/docs/. Фактическая доступность обоих публичных адресов не подтверждена. GitHub не гарантирует редиректы для project site URL при rename: https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository. Старый репозиторий не создавать повторно без отдельного согласования: это может нарушить GitHub redirects.

Инвентаризировать активные URL, baseUrl, repo guards, CI env, тестовые fixtures, исходники ссылок, поиск, examples и PWA; не заменять исторические ссылки, прежние ключи или fixtures миграции без основания. Вывести текущие параметры из единого источника, где возможно; сохранить строгую проверку владельца, exact SHA и явный release intent. Сначала подготовить проверяемый build для нового base, отдельно согласовать публикацию. Старые пути внутри нового base получают статические redirects с query/hash; совместимость прежнего /babylon-js-ai/ зависит от отдельно доступного hosting и не может быть обещана только средствами новой сборки. localStorage одного HTTPS origin доступен независимо от path; migration сохранить все milestone values, idempotency, fallback и исходные данные. Старые PWA scope/id — отдельный риск, не гарантировать автоматический перенос установок; проверить upgrade/rollback, не чистить чужие caches. 

## Целевые решения (согласованы как направление; реализацию уточнять ADR)

- Одна Academy, один Documentation, одна PWA. Docusaurus + React + MDX, без backend, accounts, microfrontends или смены стека.
- Корень — каталог; /courses/babylon/ — обзор курса, /courses/babylon/{level}/ — уровень, /courses/babylon/learn/{level}/{lessonId}/ — урок; labs/projects/roadmap/versions принадлежат курсу. Доступны только проверенные материалы; будущие уровни planned.
- Course registry и manifest, courseId + lessonId для глобальной идентичности. Одна каноническая модель данных; build-generated snapshots не редактировать. Course-neutral core не импортирует Babylon/Three. Engine runtime подключается лениво; не абстрагировать API самих движков.
- Шесть уровней на курс; различная педагогическая цель. Общий прогресс, поиск с фильтрами, нейтральный UI, лабораторная оболочка и PWA; учебный контент, сцены, модели и версии принадлежат курсу. Shared packages выделять только при реальной границе, не создавать пустые пакеты.
- docs/platform и docs/courses/babylon, AI skills общие и специфичные; сохранять канонические источники и совместимость стабильных ссылок. Рабочий план вне docs, не индексировать и не публиковать.
- Общие релизные требования не ослаблять. publicationApproved=false в процессе; новый релиз требует отдельного разрешения.

## Этапы

| ID | Результат | Статус |
|---|---|---|
| PF01 | Baseline, полный аудит зависимостей и URL, карта shared/course ownership | В работе: дерево и ключевые контракты проверены; полная инвентаризация впереди |
| PF02 | ADR: границы, модель course identity, migration и compatibility | planned |
| PF03 | Course Registry, manifest и валидаторы; один источник metadata | planned |
| PF04 | Новый base и course-aware routes, legacy route mapping, navigation | planned |
| PF05 | Миграция канонических Babylon curriculum/labs/examples/runtime/assets с сохранением ID | planned |
| PF06 | Shared Core, нейтральные контракты UI/lab/search/content | planned |
| PF07 | Progress: миграция v1, milestones, scope, fallback, resume | planned |
| PF08 | Landing, catalog, course overview, context switcher | planned |
| PF09 | Design system, typography, mobile/desktop, themes, accessibility | planned |
| PF10 | Platform PWA: install, cache scope, offline, update | planned |
| PF11 | Documentation: platform/course knowledge, ссылки и актуализация | planned |
| PF12 | AI Core: общие и course skills, AGENTS, manifests, tests | planned |
| PF13 | CI/CD: multi-course validation, compose, security, release gates | planned |
| PF14 | Изолированный второй synthetic course + F10, без попадания fixture в deploy | planned |
| PF15 | Регрессия 72 уроков, 25 labs, 2 examples, 4 visual modes, search, progress, PWA, docs | planned |
| PF16 | Branding, финальная независимая приёмка, явное разрешение, v4.0.0 и public smoke | planned |

Порядок допускает предварительные согласованные изменения base/CI перед PF02–PF04 для устранения риска rename, но не публикацию промежуточного состояния. Каждый шаг фиксирует SHA, фактическое evidence и открытые блокеры. Никаких planned материалов в опубликованном build. После завершения перенести постоянные решения в канонические docs; рабочий план убрать после проверки ссылок, сохранить историю SHA.

## Definition of Done

- Новый каталог и Babylon как самостоятельный курс; существующее содержание и все 72 урока/25 лабораторий/2 проекта сохранены.
- Второй синтетический курс регистрируется без изменений общего ядра, его runtime не загружается в Babylon/landing и не публикуется.
- Стабильные ID, prerequisites, маршруты и прогресс; legacy path redirects в пределах текущего base; внешние старые Pages URLs и PWA migration проверены либо ограничения явно приняты владельцем.
- Независимая Documentation и AI Core разделены по ответственности; ссылки и manifests проверены.
- PWA единая; browser tests, 4 visual modes, accessibility, security, scalability, exact composed artifact, public smoke на SHA v4.0.0.
- Никаких P0/P1. Новый тег не создаётся до выполнения release gate и отдельного разрешения публикации.
