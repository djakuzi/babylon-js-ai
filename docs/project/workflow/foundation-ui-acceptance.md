---
slug: /project/workflow/foundation-ui-acceptance
---

# F08 — аудит UI/UX

Срез 590bd6d6256603990d5fe7dae0a425e8d23538bd; initial inventory, not acceptance. 0/10 areas accepted. F05 72/72, F06 56/74, F07 17/25. CI №292 (413c79e) routes/browser/visuals success, but those smoke runs do not establish complete UI/UX or accessibility. No new UI tests run here.

| Area | Actual source / route | Acceptance evidence needed | Status |
| --- | --- | --- | --- |
| Landing and roadmap | src/pages/index.tsx, roadmap.tsx | Hierarchy, primary CTA, roadmap state, both themes and narrow widths | НП |
| Catalog | src/components/education/LevelCatalogPage.tsx | Six level navigation, Beginner modules, filters/progress, empty states | НП |
| Search | src/pages/docs/search.tsx, search.module.css | Relevant Russian/English queries, no results, keyboard and route navigation | НП |
| Lesson reading | curriculum/beginner MDX, theme/DocItem/Footer/index.js | Readable typography, code scroll, headings, sticky navigation, mobile | НП |
| Lesson navigation | LessonNavigation.tsx, LessonPrerequisites.tsx | Previous/next, prerequisites, valid links, focus after navigation | НП |
| Knowledge checks | KnowledgeCheck.tsx | Correct/incorrect/retry, accessible input and status, persistence contract | НП |
| Progress | LessonProgress.tsx | Actual save/reload and unavailable/corrupt storage, clear indication | НП |
| Laboratory shell | SceneCanvas.tsx and shared demonstration UI | Keyboard, controls, start/stop, focus, error/recovery, copy/fullscreen | НП |
| Project rubric | ProjectRubric.tsx | Clipboard success/failure, corrupted/unavailable storage, labels, focus | НП |
| Cross-cutting accessibility | generated routes, shared CSS, browser.cjs, route-audit.cjs | Actual keyboard navigation, contrast sample, focus visibility, reflow, no unintended overflow; Chromium desktop/mobile both themes | НП |

The table is a review plan derived from actual tree paths. It does not assert features that have not yet been checked in source/runtime. Next read existing browser/route assertions and source, reuse evidence and identify gaps before changing production. Physical touch, screen reader and other browser coverage must be distinguished from Playwright mouse/keyboard in a mobile viewport. Do not equate automated checks with full WCAG compliance. Security issue from npm ci in F05 belongs to F09, not UI score.
