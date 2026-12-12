# Learning Core

Общая модель учебной программы, не связанная с конкретным 3D-движком или приложением.

- `core.mjs` / `core.d.mts` — валидация, локальные ID, prerequisites, порядок и каталог.
- `load.mjs` — Node.js адаптер чтения учебной программы из явно переданного file URL каталога.
- `search.mjs` / `search.d.mts` — чистые функции извлечения текста MDX, нормализации, поиска по метаданным и содержимому, проверки индекса v1. Получают данные явно; загрузка файла и fetch остаются у потребителя. Индекс v1 использует локальные lessonId одного курса; межкурсовый формат ещё не введён.

Модель не содержит React, Babylon.js, browser storage или выбранного по умолчанию курса. Публичные course-scoped routes формирует course registry layer; `lessonRoute` сохранён как legacy contract. Корневые compatibility modules удалены. Общие потребители передают file URL в loadCurriculum; course-aware потребители используют loadRegisteredCourse(id).
