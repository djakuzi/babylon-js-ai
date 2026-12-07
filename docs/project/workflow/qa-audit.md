# QA первого релиза — журнал

## Подтверждённое состояние

- Полный CI 69 уроков: run 47893994257, commit 6cb84f7. Production build, standalone first-scene, Chromium успешны.
- Все 72 MDX-файла прочитаны по commit 4b1e637; у каждого найдены slug, LessonPrerequisites, LessonProgress, KnowledgeCheck и упоминание практики/задания.
- Поиск по содержимому, исправление fallback прогресса и обработка ошибок update/reset: commit 4b1e637. Нужен CI этого изменения.
- Bootstrap lock: run 47896049977, commit 25fed1c. Все три lock-файла записаны. Строгий npm ci должен пройти в следующем полном CI.
- Все уроки review. Релиз не опубликован.

## Ручная проверка после структурного скрининга

Это признаки для ручной проверки, не автоматически подтверждённые нарушения. Подсказка/ориентир может содержать полноценные критерии. Теоретический или аттестационный урок может не нуждаться в отдельном примере кода.

| Признак | Кандидаты |
| --- | --- |
| Явный маркер критериев | introduction-frame, introduction-babylon, getting-started-first-scene, mathematics-axes, geometry-vertices, geometry-primitives, cameras-clipping, final-project-brief, final-project-build |
| Визуализация не распознана простым шаблоном | introduction-cpu-gpu, getting-started-setup, getting-started-first-mesh, engine-scene-scene, engine-scene-dispose |
| Нет отдельного TS/JS/bash-блока | practice-reproduce, final-project-brief, final-project-review |
| Нет внешней или внутренней ссылки | final-project-review |

## Техническая приёмка

Browser verification сохраняет реальные day/night изображения Outpost и отчёт routes.json с HTTP, темой, overflow, ленивой инициализацией и исключениями. Проверяются все 72 урока плюс главная, каталог, roadmap, learning, в desktop-dark и mobile-light (152 проверки). Скриншоты 12 представительных уроков в двух режимах — артефакт для визуального просмотра; автоматическая проверка не заменяет визуальную оценку.

В эталоне Lunar Outpost исправлена декоративная дверь на фасаде жилого модуля: стены теперь формируют реальный проём. Интерьер не оборудован, физика и столкновения не входят в Beginner.

Остаются: ручной аудит технического содержания и UI, проверка всех интерактивных режимов и прогресса после ready, проверка источников, Skills, публикация и проверка публичного URL.

## Ошибка первой полной сборки

Run 47895254686: unit-тесты, ESLint и TypeScript завершились до ошибки production build. MDX-компилятор сообщил end-tag-mismatch в beginner-final-project-build.mdx, строка 66: открывающие details и summary были на одной строке, а блок содержал несколько абзацев и code fence. Теги разнесены по отдельным строкам; требуется повторная сборка. Standalone Lunar Outpost в этом запуске не проверен, browser job пропущен.
