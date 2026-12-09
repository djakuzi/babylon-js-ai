---
slug: /project/workflow/foundation-ui-acceptance
---

# F08 — аудит UI/UX

Срез 590bd6d6256603990d5fe7dae0a425e8d23538bd; initial inventory, not acceptance. 0/10 areas accepted. F05 72/72, F06 56/74, F07 17/25. CI №292 (413c79e) routes/browser/visuals success, but those smoke runs do not establish complete UI/UX or accessibility. No new UI tests run here.

| Area | Actual source / route | Acceptance evidence needed | Status |
| --- | --- | --- | --- |
| Landing and roadmap | src/pages/index.tsx, roadmap.tsx | Hierarchy, primary CTA, roadmap state, both themes and narrow widths | Ч |
| Catalog | src/components/education/LevelCatalogPage.tsx | Six level navigation, Beginner modules, filters/progress, empty states | Ч |
| Search | src/pages/docs/search.tsx, search.module.css | Relevant Russian/English queries, no results, keyboard and route navigation | Ч |
| Lesson reading | curriculum/beginner MDX, theme/DocItem/Footer/index.js | Readable typography, code scroll, headings, sticky navigation, mobile | НП |
| Lesson navigation | LessonNavigation.tsx, LessonPrerequisites.tsx | Previous/next, prerequisites, valid links, focus after navigation | НП |
| Knowledge checks | KnowledgeCheck.tsx | Correct/incorrect/retry, accessible input and status, persistence contract | НП |
| Progress | LessonProgress.tsx | Actual save/reload and unavailable/corrupt storage, clear indication | НП |
| Laboratory shell | SceneCanvas.tsx and shared demonstration UI | Keyboard, controls, start/stop, focus, error/recovery, copy/fullscreen | НП |
| Project rubric | ProjectRubric.tsx | Clipboard success/failure, corrupted/unavailable storage, labels, focus | НП |
| Cross-cutting accessibility | generated routes, shared CSS, browser.cjs, route-audit.cjs | Actual keyboard navigation, contrast sample, focus visibility, reflow, no unintended overflow; Chromium desktop/mobile both themes | НП |

The table is a review plan derived from actual tree paths. It does not assert features that have not yet been checked in source/runtime. Next read existing browser/route assertions and source, reuse evidence and identify gaps before changing production. Physical touch, screen reader and other browser coverage must be distinguished from Playwright mouse/keyboard in a mobile viewport. Do not equate automated checks with full WCAG compliance. Security issue from npm ci in F05 belongs to F09, not UI score.


## Landing, catalog, search — source audit and reproducible browser gates

Source slice 13df48f94cb5e89bf192df7fd395658c9e1437d3: index.tsx/roadmap.tsx/LevelCatalogPage.tsx/search.tsx/search.module.css, custom.css, projectSearch.ts, useProgress.ts, browser.cjs and route-audit.cjs reviewed. Actual prior CI №292 and №296 routes passed; previous browser.cjs tests include Vector3 filtering, full text getAbsolutePivotPoint, no results, project search Russian/English/heading anchor and catalog width320/390. Those are not complete four-mode UI acceptance and do not capture all four pages. Actual sources: home hero primary Beginner CTA and secondary roadmap, separate lab/capstone links; six levels from levels.json, only Beginner available, five planned (correctly not clickable); catalog semantic labels/checkboxes, status/progress, search metadata fallback after failed text index, no-results state. Project search validates index, disables field before ready, retry button, status, mark highlights and heading anchors; project and lesson indexes separated. Existing global :focus-visible style and responsive grid. Potential usability limitations: catalog retry requires toggling full-text checkbox; project retry button disappears during loading so focus may be lost. Need actual interaction evidence before acceptance or production behavior changes.

Downloaded [production preview 16323110677](https://github.com/djakuzi/babylon-js-ai/actions/runs/48374646480/artifacts/16323110677), extracted release-info.json SHA ceb0e7035e4907bfbf69c5cd8d9e895d2feb1c03. Local Chromium144.0.7559.96 attempted four modes; local loopback navigation blocked by environment ERR_BLOCKED_BY_ADMINISTRATOR before first page render, no local visual/interaction results. Did not bypass environment restriction. New ui-navigation-audit.cjs integrated after existing routes job, 14 states ×4 viewport/theme combinations, identity and actual screenshot/report files, source-based CTA/link checks and keyboard Enter, 6 levels, 12 modules/72 lessons, real Tab order and focus-visible outline, Vector3/empty/full-text/320, HTTP503 both indexes and recovery, English/Russian/highlight/no results, actual heading-anchor navigation. Route job writes ui-navigation.json and screenshots to existing artifact. No fabricated results; CJS syntax and static state count checked, CI execution pending. Landing/catalog/search partial; F08 0/10. New test does not prove physical touch, screen-reader support, complete keyboard traversal, contrast or WCAG compliance. No production UI edits in this batch.
