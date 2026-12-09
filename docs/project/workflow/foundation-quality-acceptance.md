---
slug: /project/workflow/foundation-quality-acceptance
---

# F09 — Quality & AI

Срез 243c3ec290b3896ba57416c4c5cfb7bf229be75f. F05 72/72, F06 56/74, F07 24/25, F08 0/10 (все области рассмотрены, новые CI pending). CI №296 завершён: verify/browser/routes success, laboratories failure Camera Navigation, visual skipped. №299 verify in progress, №300 cancelled, №301 pending при проверке. Не запускать публикацию. F10 отложен.

| Область | Статус |
| --- | --- |
| Зависимости и lockfile | Vite and documentation candidates integrated, final security CI pending |
| Уязвимости и исправления | Candidate High/Critical zero; residual Low/Moderate reviewed, final gate pending |
| Архитектурные границы | Проверен текущий срез; новый AST regression gate ожидает CI |
| AGENTS / 12 Skills / канонические стандарты | Reviewed; маршрутизация к единому протоколу доказательств обновлена |
| Критерии выпуска и доказательства | Частично: security gate |
| Активация Codex / Claude Code | Не проверена в клиентах |

## Фактический инвентарь и advisory

Прочитаны три полных lockfile v3 через GitHub fetch_file: documentation blob add7ce2aa0835555d41b3922a7f4e29c39437d53 (1449 package entries), first-scene 455bca13c4f941abab868f253b865fb430f4653a (66), lunar-outpost 5b7f13cf3e1d01bb709d11358b8526274da44244 (66). Все нелокальные записи имеют integrity. Documentation Babylon 9.38.1, Docusaurus 3.10.2, React 19.2.0, Mermaid 11.17.2, webpack 5.113.0; examples Babylon 9.38.1, TS5.9.3, Vite7.2.2 (dev), esbuild0.25.12 (dev). Это инвентарь, не проверка содержимого tarball и не clean audit.

Подтверждена применимость upstream advisory к версии Vite7.2.2: [GHSA-rq7h-c2jc-7f22](https://github.com/vitejs/vite/security/advisories/GHSA-rq7h-c2jc-7f22) Moderate, affected7.0.0–7.3.6, patched7.3.7; [GHSA-p4f5-76q4-ffq7](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7) Critical, affected7.0.0–7.3.7, patched7.3.8, опубликован 10 ноября 2026. Advisory связывает эксплуатацию с открытием Vite dev-server в сеть; не утверждаем уязвимость готового статического сайта. До исправления не открывать dev-server в сеть. Нужен свежий registry audit и обновление минимум до исправленной версии в ветке7, с проверкой последующих advisory. Нельзя утверждать, что именно этот advisory вызвал прежнее сообщение npm ci об одной High: raw audit JSON отсутствовал, ранее видели лишь summary. Inspector не добавлен в production site; его временный lock тоже подлежит проверке. Пакеты и lock не изменялись: в текущей среде не удалось получить воспроизводимое npm-обновление (container transport error), не подменять генерацию lock вручную.

## Security CI

Добавлен security-audit.cjs и четыре unit-теста. Проверяет все три канонических lock и фактический inspector-package-lock.json из documentation-qa, сверяет identity.sha и lockSha256 из inspector.json, exact Inspector version с core. Создаёт временную директорию с копией lock и root dependency manifest, запускает npm audit --package-lock-only --ignore-scripts --json --audit-level=high для полного дерева и отдельно --omit=dev, не устанавливает пакеты и не меняет repo. Строго проверяет npm audit v2 shape, counts, severity entries и exit status, сохраняет восемь raw JSON и общий security.json (при отсутствующем/ошибочном scope сохраняет fail reason). Высокая/критическая уязвимость, недоступность registry, ошибка схемы или отсутствие точного Inspector evidence => fail. Low/moderate не блокируют автоматически по машинному порогу, но требуют manual triage; никакого принятого исключения ещё нет. Security job needs browser, выполняется даже после failed browser (если не cancelled), чтобы сохранить канонические audit results; отсутствие QA artifact не скрывается. Deploy теперь требует security в дополнение к verify/browser/routes/laboratories/visuals. publicationApproved=false unchanged, no publish. Security job ещё не исполнен.

Обновлены канонические зависимости/verification/git-release standards, не дублировать их в skills. Тесты pure interpretation/lock проверены локальной JS-логикой в tool isolate, не реальным npm registry или Node test runner; новое CI ожидается. Следующие работы: фактический audit и remediation, review архитектурных границ, 12 skills и финальная release matrix. Не объявлять F09 или Foundation закрытым.


## Архитектура и AI: текущий срез

Прочитаны все 12 канонических SKILL.md и пять AGENTS.md, документация Architecture 2.0, текущий architecture/index, канонические генераторы и tests. Историческая строка labs разрешала Babylon.js, фактическое принятое решение — pure models; уточнены границы без переноса файлов. Проверены 14 TS models (no import or host token), curriculum core/core declaration/load, шесть TS source files standalone examples (only local and Babylon imports). В дереве Git отсутствуют пять известных generated output roots. Добавлен AST regression test с уже закреплённым TypeScript: static/type-only/dynamic/re-export/require imports, разрешение локального пути, отсутствие escape/cycles, очевидные host identifiers и tracked generated. Это ограниченный статический gate, не полный proof of purity; пять тестов ещё требуют реального Node/TS выполнения. Никаких новых пакетов. Текущие 12 Skills сохраняют независимые сценарии, дополнены конкретными задачами и ссылкой на единый протокол в verification.md; AGENTS маршрутизирует к актуальным журналам, docs/agents описывает различие structure/runtime. Все пять acceptance docs добавлены в project sidebar. Не утверждаем загрузку клиента; Codex/Claude activation и F10 open/deferred соответственно. Security job №302 pending, remediation Vite not done. F09 остаётся открыт.


## F09/F11 — матрица текущей готовности

Срез c0ea28a2b2fc63c473548481510407bd87bf209a. №299: verify, routes, laboratories and four visuals success; browser still in_progress at latest check. №300/301/302 cancelled, №303 pending. Не считать текущий main полностью проверенным.

| Критерий | Доказательство / блокер | Статус |
| --- | --- | --- |
| F05 Curriculum | 72/72, №292 independent Outpost 90/100 | ОК |
| F06 Visual | 74/74, №299 296/296 and all heading states | ОК |
| F07 Laboratories | 25/25, №299 50/50 | ОК |
| F08 UI/UX | 3/10; seven areas remain | Ч |
| F09 Architecture and Skills | Source review complete; AST test and client activation not verified | Ч |
| F09 Dependencies | Vite 7.3.8 integrated in c5ab97f; both isolated builds/audits passed | Ч: final regression |
| F09 Security | Raw audit of canonical and actual Inspector trees required; previous security run cancelled | Блокер |
| Regression | All required jobs for one exact release SHA, including four visual modes and security | Блокер |
| F10 | Explicitly deferred; full release gate still requires separate decision | Отложен |
| F11 / Issue #3 | Actual authorized AI client execution and publication approval not demonstrated | Открыт |
| Publication | publicationApproved=false; no deploy/public verification | Запрещена |

## Vite remediation candidate

Local Node22.16.0/npm10.9.2 command `npm view vite@7.3.8 version --fetch-retries=0 --fetch-timeout=5000` failed with EAI_AGAIN registry.npmjs.org. No manual lockfile editing. Upstream [GHSA-p4f5-76q4-ffq7](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7) confirms fixed 7.3.8 for branch7; [advisory database issue #12192](https://github.com/github/advisory-database/issues/12192) reports the advisory may not be represented in the registry-backed advisory feed. Security gate now checks known affected locked Vite versions separately from npm audit. This does not replace future review.

Added read-only Dependency Candidate workflow independent of documentation CI queue. On push changing its own workflow or manual dispatch, matrix for two standalone examples creates runner-temp copies, generates Vite7.3.8 candidate with npm, verifies no other direct dependency changed, records original/candidate hashes and exact commit, npm ci, build, both full/production npm audit JSON. Artifact retains candidate files and evidence even on failure. No auto-commit, deployment or write permission. Integrate candidate only after actual artifact review and provenance check, then rerun current main full CI. Canonical package/lock files unchanged, security gate remains blocked. Candidate workflow not yet executed.


## Интеграция проверенных Vite candidates — 9 декабря 2026

[Dependency candidate №2](https://github.com/djakuzi/babylon-js-ai/actions/runs/48386286157), source SHA 71b9cc3a6f3d597520837cc421d1eb3b0e99f63b, Node v22.23.5: 2/2 jobs success, npm ci and npm run build successful for both. [first-scene artifact](https://github.com/djakuzi/babylon-js-ai/actions/runs/48386286157/artifacts/16326302935) and [lunar-outpost artifact](https://github.com/djakuzi/babylon-js-ai/actions/runs/48386286157/artifacts/16326887547): downloaded ZIPs, identity, build status, all four raw audit metadata counts zero, both exit codes zero per project; candidate SHA-256 verified for four files. Source manifest/lock Git blob SHA unchanged between candidate source and integration base. Transport reconstruction from existing JSON and artifact values verified by exact Git blob identity before integration (not a manually invented lockfile). Atomic commit [c5ab97f](https://github.com/djakuzi/babylon-js-ai/commit/c5ab97f27c3f877b7b62ba4461f7e5ab4db28133): exactly four changed paths, Vite 7.3.8, esbuild and 25 platform packages 0.28.2, Babylon 9.38.1/TS 5.9.3 unchanged. No publication. Known Vite blocker addressed; canonical documentation/Inspector security scope and exact final SHA full regression still required. CI №308 pending at check. F09/F11 remain open.


## Полный security audit №303: новая блокировка документации

[Security evidence 16325879578](https://github.com/djakuzi/babylon-js-ai/actions/runs/48383177096/artifacts/16325879578), exact SHA c0ea28a2b2fc63c473548481510407bd87bf209a. All eight raw audit JSON inspected: documentation all 34 entries (3 low, 12 moderate, 2 high, 17 critical), production 27 (3 low, 5 moderate, 2 high, 17 critical). Counts include propagated dependency findings, not distinct exploitable issues. first-scene, lunar-outpost, Inspector each one high Vite finding in all scope, zero production; these reports predate c5ab97f. The current Inspector dependency tree must be regenerated and audited, not assumed clean. Documentation lock unchanged since №303.

Root high/critical causes: tinypool 1.1.1 (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr), serialize-javascript 6.0.2 (GHSA-5c6j-r48x-rmvq, GHSA-m5mm-p8h7-m29v and DoS), websocket-driver 0.7.5 (multiple advisories, patched 0.8.3), sockjs 0.3.24 via websocket-driver and uuid 8.3.2 (GHSA-w5hq-g745-h8pq). Low KaTeX/Mermaid and moderate typescript-eslint/minimatch remain to triage. No automatic npm audit fix --force: report suggests Docusaurus downgrade to 3.7.0, which is not an accepted compatibility solution.

Added read-only isolated documentation candidate workflow. Candidate exact overrides: tinypool 2.1.2 under core; serialize-javascript 7.1.3 under copy/css-minimizer plugins; websocket-driver 0.8.3; uuid 11.1.1 under sockjs. These cross existing semver ranges and are provisional, not validated or installed in canonical manifest. npm resolves lock, asserts pinned direct dependencies unchanged, records hashes/identity, runs both raw audits, npm ci and npm run verify, and attempts loopback-only dev startup; artifacts on failure. No write permission or auto-integration. Full browser regression and targeted dev compatibility, explicit review of overrides and faithful manifest reconstruction in canonical audit are required before acceptance. No security threshold relaxation. F09/F11 blocked; F08 4/10. Independent browser №303 also failed practice-relay-architecture due to missing real tab-close pagehide evidence; separately investigate evidence delivery without weakening disposal criteria.


## Follow-up: audit manifest fidelity and real tab-close evidence

Dependency / documentation candidate [№1](https://github.com/djakuzi/babylon-js-ai/actions/runs/48388726209) on 1333d8161b17e192fdc217c22edecf61c10989e0: generation and locked audit steps success at check, install/verify in progress; no integration or claim of build compatibility. CI №309 running on 21c6b6e; №310 cancelled; №311 pending. F08 remains 4/10. The isolated final security audit reconstructs a minimal manifest from lock v3; because root overrides are not retained there, preserve the exact canonical overrides when supplied, with regression cases for absent/malformed policies and mismatched direct dependencies. No severity or integrity gate removed.

Browser №303 failed only the independent practice-relay-architecture case due to absent tab-close beacon. Missing delivery is not proof of disposal failure or success. Add a second independent transport: token-scoped same-origin localStorage snapshot written exclusively by the actual non-persisted pagehide callback after dispose; before real tab close assert no evidence, after tab close assert actual closed, reopen a new tab in the same context and read that token. If both transports arrive they must agree; if neither arrives the test still fails. Require exactly one scene and engine disposal, no active loops, preserved control event count, nondecreasing rendered frames, actual fresh reopen and cleanup, then remove test storage. No synthetic pagehide, test-triggered dispose before close, or relaxed lifecycle assertions. Only QA fixture/checkpoint changed; source lesson unchanged. Node/Chromium rerun pending; cannot certify regression or release readiness.


## Интеграция проверенного кандидата документации — 9 декабря 2026

[Dependency / documentation candidate №1](https://github.com/djakuzi/babylon-js-ai/actions/runs/48388726209), source SHA 1333d8161b17e192fdc217c22edecf61c10989e0, Node v22.23.5, all steps successful. Downloaded [artifact 16327580997](https://github.com/djakuzi/babylon-js-ai/actions/runs/48388726209/artifacts/16327580997), verified candidate SHA-256, identity, raw all/production audit JSON and exit codes 0/0, verify-status and dev-status success, build log confirms client/server compiled, 113 routes verified, project search 405 entries; actual loopback dev HTML and webpack success recorded. Original documentation manifest/lock Git blob SHA match current integration base. Reconstructed transport from exact artifact entries and verified Git blobs before atomic commit [25eceb1](https://github.com/djakuzi/babylon-js-ai/commit/25eceb1205df1900b7db52985fbc0b49019ee0b2): manifest fb9bf8c043c8dc2f4e54bb12a05aea2ea2fb081b, lock 4b6faa754b5b6649af936f4671c9519e15265bf9 (SHA-256 6849769bca9b1455ba1c55ffd5c51e827df79f8357aa7d075432666456421ff3). Exactly two files, no direct dependency change. Five resolved entries updated (tinypool 2.1.2, serialize-javascript 7.1.3, sockjs nested uuid 11.1.1, websocket-driver 0.8.3, websocket-extensions 0.3.0); unused randombytes removed. Five manifest override rules intentionally cross parent semver constraints; isolated verify and dev startup establish initial compatibility, not comprehensive websocket/HMR/browser compatibility. Final audit retains overrides after 781951a. No forced downgrade, no invented integrity hashes, no publishing.

Residual audit triage: all 11 entries (4 low, 7 moderate, zero high/critical), production 4 low (zero moderate/high/critical). The two underlying remaining moderate advisories are minimatch [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) under dev-only TypeScript ESLint. Remaining production Low chain originates in KaTeX [GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7), propagated through Mermaid/layout-elk/theme-mermaid; advisory requires existing prototype pollution for trust bypass. Static authored educational diagrams and repository-controlled lint configuration reduce exposure; no claim of non-exploitability or universal safety. Do not treat machine high-threshold pass as zero findings. Keep untrusted diagram/glob input out of these build/render paths; before final acceptance verify actual consumers and supported patched versions, record disposition of remaining risks and review overrides for removal when upstream supports them. No additional unverified major upgrades in canonical manifest. Final all-scope security audit (including actual Inspector tree), current-SHA full regression and AI client activation still open.

Historical regression №309 on 21c6b6e: verify/routes/laboratories and all four visuals successful; laboratory log 50/50, both Transform reset cases pass. Browser still in progress at check; no claim complete run. Integrated SHA 25eceb1 CI №315 pending. F08 7/10, F09 not accepted.


## Integrated security gate — CI №317 / №318

[№317](https://github.com/djakuzi/babylon-js-ai/actions/runs/48390921280) and [№318](https://github.com/djakuzi/babylon-js-ai/actions/runs/48393720974) security jobs successful, exact integrated SHA e17f2cd and 9815b8b. [№318 security evidence 16332062623](https://github.com/djakuzi/babylon-js-ai/actions/runs/48393720974/artifacts/16332062623): job log shows all eight scopes pass, documentation all 4 low/7 moderate/0 high/0 critical, production 4 low/0 moderate/high/critical; first-scene, lunar-outpost, Inspector each zero findings all/production. Machine threshold high unchanged. Residual risk disposition/compatible upstream upgrades and override review tracked in [Issue #4](https://github.com/djakuzi/babylon-js-ai/issues/4); not a zero-finding claim for documentation. Browser, labs, four visuals and verify passed both runs; routes failed №317 SPA timing, №318 overconstrained exact H1 wait. F09 security gate accepted for these SHAs, final regression and authorized AI client evidence remain open. No publication.


## Сводка F09: проверенные критерии и оставшиеся условия

Базовый подтверждённый срез 0f74004f9d3c184916d33db3caf92928f4ff7dc3, [№319](https://github.com/djakuzi/babylon-js-ai/actions/runs/48399994703) 9/9 jobs; [№321](https://github.com/djakuzi/babylon-js-ai/actions/runs/48406105396) на e1a210c — verify/browser/labs/four visuals/security success, routes 226/226 direct checks but one roadmap focus scenario failed. №322 на 2be03d9 ещё выполняется. Доказательства относятся к указанным SHA, а не к будущему коммиту документации.

| Критерий | Статус | Доказательство / ограничение |
| --- | --- | --- |
| Воспроизводимые зависимости | Подтверждено | Три canonical npm ci / verify / standalone builds; кандидаты Vite и Docusaurus интегрированы по точным lock blobs |
| Security gate | Подтверждено на №319/321 | [№319 artifact](https://github.com/djakuzi/babylon-js-ai/actions/runs/48399994703/artifacts/16334002195), [№321 artifact](https://github.com/djakuzi/babylon-js-ai/actions/runs/48406105396/artifacts/16338482035); 8 scopes, 0 High/Critical, documentation 4 Low/7 Moderate all and 4 Low production, other three trees zero |
| Архитектурные границы | Подтверждено в текущем scope | №319 verify 300/300; AST boundary/purity/acyclic checks, core/Node separation, tracked-generated checks; not proof of all side effects; F10 separate |
| AGENTS / Skills / standards | Source review complete | 12 skills, five AGENTS, shared verification protocol; installation/discovery historical evidence in #3; authorized model execution not demonstrated |
| Независимые учебные проверки | Подтверждено на №319 | [QA artifact](https://github.com/djakuzi/babylon-js-ai/actions/runs/48399994703/artifacts/16333662224), 60 scenarios, 59 typechecked (negative case separately), actual tab-close evidence and Inspector V2; browser success on №321 |
| Остаточные зависимости | Отдельный follow-up | [#4](https://github.com/djakuzi/babylon-js-ai/issues/4#issuecomment-7565788843): retain strict gate and fixed lint paths; no untrusted glob/diagram input; review compatible upstream fixes and five overrides, optional Mermaid removal candidate not integrated. No claim of unreachability or zero findings. |
| Внешняя AI-приёмка | Открыто | [#3](https://github.com/djakuzi/babylon-js-ai/issues/3#issuecomment-7565697298), clean pinned checkout, actual curriculum-review in both authorized clients; deterministic reference 72 nodes/123 edges not a substitute |
| Финальная регрессия | ОК на 2be03d9 | №322 completed success, all nine required jobs. Subsequent documentation update requires its own CI. |

Решение для ограниченного этапа F05–F09: не расширять его неподтверждёнными major upgrades, отдельным HMR overhaul или реализацией Junior. Сохранить #3/#4 открытыми и честно фиксировать их ограничения; техническая часть F09 подтверждена в проверенном объёме, не объявлять всю внешнюю приёмку выполненной. Node20 Actions deprecation warning observed in №321 security log: runner forced Node24; jobs passed, plan compatible action upgrades separately rather than mixing with final focus regression. publicationApproved=false, F10 deferred, F11 open. No full release or TASK_COMPLETED.

№322 Routes success on 2be03d9: 226/226, all 164 UI states, 16/16 focus scenarios and 48/48 selected contrast checks; reviewed 16 focus screenshots. F08 accepted in defined Chromium scope. Complete CI still pending; #3/#4 and F10/F11 limitations unchanged.

Актуальный recursive Git tree 2be03d9: 337 tracked blobs, 103 trees, truncated=false; 12 SKILL.md и пять AGENTS.md, три canonical lockfiles. Фактически прочитан `.ai-core/academy/skills/curriculum-review/SKILL.md`: requires root AGENTS, docs/project/curriculum/index.md, individual F05 evidence, shared verification protocol; instruction to inspect sequence, depth, gaps and duplicates. Это подтверждает путь и контракт для #3, не запуск Skill авторизованным клиентом. См. актуальный инвентарь F01.


## №322 — техническая регрессия завершена

[CI №322](https://github.com/djakuzi/babylon-js-ai/actions/runs/48419995507), exact SHA 2be03d9567a07b8f0834aacdc907ef2e36678125, conclusion=success. All nine required jobs (verify, browser, routes, laboratories, four visuals, security) success; deploy/public-check skipped. Ten artifacts present. Routes log: 226 checks, 0 failures; lab log: 50 checks, 0 failures. F08 10/10 within its defined scope. [QA artifact](https://github.com/djakuzi/babylon-js-ai/actions/runs/48419995507/artifacts/16342483032), [security artifact](https://github.com/djakuzi/babylon-js-ai/actions/runs/48419995507/artifacts/16343084692). Security job 148731119318 log reports exact SHA, threshold high, documentation all 4 low/7 moderate/0 high/0 critical, production 4 low/0 moderate/high/critical; first-scene, lunar-outpost, Inspector each zero in both scopes. All knownUpstream arrays empty. Reported SHA-256 lock hashes: documentation 6849769bca9b1455ba1c55ffd5c51e827df79f8357aa7d075432666456421ff3, first-scene c7ec430b271b5eeb1e869e63936869a04bf3be3e083854fd30a6b1fbb31ac272, lunar-outpost ed3518d2b3ff03b222ddcf25ccfed0fecae85837af8be4b7660a150c0ffca1bd, Inspector 436fae5d0a8350254b56a64c8a9c9039923cb4729b115c8d8b7f91e95a8862d7. Fresh security counts/hashes here are verified from the completed job log, not an independent fresh extraction of all raw JSON. Earlier raw evidence remains separate. Current technical scope F05–F09 accepted on this tested implementation SHA; #3 external AI invocation remains unperformed, #4 residual risk/compatible upgrades remain tracked, F10 deferred, F11 open. This evidence-only commit changes five Markdown documents, not runtime/tests/lockfiles; its own CI must pass before claiming final head regression. No publication approval.
