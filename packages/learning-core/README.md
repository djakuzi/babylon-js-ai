# Learning Core

Общая модель учебной программы, не связанная с конкретным 3D-движком или приложением.

- `core.mjs` / `core.d.mts` — валидация, локальные ID, prerequisites, порядок и каталог.
- `load.mjs` — Node.js адаптер чтения учебной программы из явно переданного file URL каталога.
- `search.mjs` / `search.d.mts` — чистые функции извлечения текста MDX, нормализации, поиска по метаданным и содержимому, проверки индекса v1. Получают данные явно; загрузка файла и fetch остаются у потребителя. Индекс v2 содержит courseId и локальные lessonId; reader проверяет ожидаемый курс и отклоняет v1 или чужой scope. courseSearchPath определяет путь отдельного индекса. V1 остаётся только производным compatibility artifact Babylon.

- `assessment.mjs` / `assessment.d.mts` — тип вопроса, стабильное перемешивание вариантов, проверка заполненности и подсчёт результата самопроверки. Индексы вариантов относятся к исходному массиву; результат не записывает учебный прогресс.

- `navigation.mjs` / `navigation.d.mts` — контекст урока, позиции в программе, prerequisites и соседние доступные уроки. Каталог и политика URL передаются явно; нет выбранного по умолчанию курса.

- `snapshot.mjs` / `snapshot.d.mts` — создание и чтение course-scoped curriculum snapshot; проверка schemaVersion и courseId до построения каталога. Генератор и IO принадлежат Academy.

Модель не содержит React, Babylon.js, browser storage или выбранного по умолчанию курса. Публичные course-scoped routes формирует course registry layer; `lessonRoute` сохранён как legacy contract. Корневые compatibility modules удалены. Общие потребители передают file URL в loadCurriculum; course-aware потребители используют loadRegisteredCourse(id).
