---
slug: /project/workflow/foundation-visual-acceptance
---

# F06 — сводная индивидуальная приёмка

Срез ceb0e7035e4907bfbf69c5cd8d9e895d2feb1c03. Актуальный сводный статус: 74/74 размещений ОК; 74/74 имеют индивидуальную оценку и 4/4 viewport modes после №299. F06 завершён; regression на SHA релиза остаётся отдельным gate. Это не число уникальных компонентов и не число PNG. Сохраняются предыдущие содержательные оценки и их provenance; не приравнивать 296 capture passes к 74 окончательным оценкам. При принятии используются предыдущие ручные reviews в [инвентаре](foundation-visual-inventory.md), [F05](foundation-curriculum-acceptance.md) и [F07](foundation-laboratory-acceptance.md), а не автоматическое присвоение баллов. Материалы, которые не получили отдельной оценки, остаются Ч, даже если lesson accepted. Принятые строки требуют повторного подтверждения после изменения визуального поведения; текущая полная сборка ещё не проверена.

## Фактический повторный срез

[CI №282](https://github.com/djakuzi/babylon-js-ai/actions/runs/48344293854), SHA 830d6c945ff41df0bd5d6779a94d9328068e8378: четыре реально прочитанных visuals.json (artifacts 16306555915,16306362220,16304763203,16305511497), 74×4=296, zero failed/overflow, 3590 referenced image files, 1108 canvas viewport entries, 1120 heading entries. Desktop per mode 888 files,277 canvas,271 heading; mobile per mode907,277,289. Missing desktop heading coverage 18 IDs; 14 lack it in both mobile modes. No claim every image viewed in this turn. Compare API №282→ceb0e7035e4907bfbf69c5cd8d9e895d2feb1c03 lists 13 changed curriculum/runtime/example sources: Inspector MDX and 12 runtime/contract files (audit instrumentation); no changed shared CSS or visual JSX. SceneCanvas changed audit-only observation, new factory snapshots are opt-in. This supports reuse of prior observations, not proof of latest build. №292 seven jobs success including four visuals, browser independent exercise step still in_progress; №296 pending.

## Рубрика и матрица

Math30, geometry25, pedagogy20, readability10, composition10, responsive5. Для схем ответственности и моделей состояний без геометрии math/geometry Н/П; normalize applicable total (45) to 100. Threshold >=90. ОК = individual prior review/score and all four modes heading evidence in №282, not necessarily every changed full section manually re-reviewed at native resolution. For V074 mathematical weighted scoring applies (30), geometric criterion N/P (25), applicable maximum75. Ч = missing individual score and/or coverage. Score provenance: V001–021 from F05 and inventory; V022–059 previous rubric tables; V060 F05 CUR-053 recheck; V069/071/072 F05; V064/065/068 current static review. V041 score retained from previous camera rubric. No score inferred from lesson score. Note: early V021 previous explicit visual score96; V019 43/45. 

| ID | Lesson | Score | Normalized /100 | Viewport modes | F06 | Note |
| --- | --- | --- | ---: | --- | --- | --- |
| BEG-V001 | introduction/graphics | 97/100 | 97.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Mobile heading confirmed; desktop capture missing |
| BEG-V002 | introduction/babylon | 42/45 | 93.33 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V003 | introduction/cpu-gpu | 43/45 | 95.56 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V004 | introduction/frame | 96/100 | 96.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Mobile heading confirmed; desktop capture missing |
| BEG-V005 | introduction/graphics-apis | 43/45 | 95.56 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V006 | getting-started/first-scene | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V007 | getting-started/minimal-app | 43/45 | 95.56 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V008 | getting-started/setup | 43/45 | 95.56 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V009 | mathematics/space | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V010 | mathematics/axes | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V011 | mathematics/handedness | 97/100 | 97.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Mobile heading confirmed; desktop capture missing |
| BEG-V012 | mathematics/vector3 | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V013 | mathematics/position-direction | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V014 | mathematics/vector-add | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V015 | mathematics/distance | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V016 | mathematics/angles | 98/100 | 98.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V017 | engine-scene/engine | 43/45 | 95.56 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V018 | engine-scene/lifecycle | 43/45 | 95.56 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V019 | engine-scene/lifecycle | 43/45 | 95.56 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V020 | engine-scene/render-loop | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V021 | engine-scene/resize | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V022 | geometry/mesh | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V023 | geometry/meshbuilder | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V024 | geometry/normals | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V025 | geometry/primitives | 95/100 | 95.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V026 | geometry/triangles | 98/100 | 98.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V027 | geometry/vertices | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V028 | transformations/composition | 98/100 | 98.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V029 | transformations/nonuniform | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V030 | transformations/pivot | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V031 | transformations/position | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V032 | transformations/rotation | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V033 | transformations/scaling | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V034 | transformations/spaces | 95/100 | 95.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V035 | cameras/arcrotate | 94/100 | 94.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Initial canvas, no separate heading capture |
| BEG-V036 | cameras/camera-controls | 94/100 | 94.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: CUR-051 closed; heading capture missing |
| BEG-V037 | cameras/camera | 95/100 | 95.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Heading capture missing |
| BEG-V038 | cameras/clipping | 97/100 | 97.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Heading capture missing |
| BEG-V039 | cameras/fov | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V040 | cameras/orthographic | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V041 | cameras/perspective | 98/100 | 98.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Exact 60° section, H/2H; diagram viewport missing |
| BEG-V042 | cameras/perspective | 95/100 | 95.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Heading capture missing |
| BEG-V043 | cameras/target | 95/100 | 95.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Heading capture missing |
| BEG-V044 | cameras/universal | 95/100 | 95.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: CUR-051 closed; heading capture missing |
| BEG-V045 | lighting/directional | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V046 | lighting/hemispheric | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V047 | lighting/light-color | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V048 | lighting/light-combination | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V049 | lighting/light | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V050 | lighting/point | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V051 | lighting/spot | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V052 | materials/alpha | 98/100 | 98.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V053 | materials/alpha | 98/100 | 98.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V054 | materials/color | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V055 | materials/diffuse | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V056 | materials/emissive | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V057 | materials/material | 97/100 | 97.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V058 | materials/specular | 98/100 | 98.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V059 | materials/standard | 96/100 | 96.00 | 4/4 | ОК | Ранее оценено, №282 повторный автоматический gate |
| BEG-V060 | materials/wireframe | 96/100 | 96.00 | 4/4 | ОК | CUR-053 closed on №273; repeated wireframe gate |
| BEG-V061 | debugging/basic-metrics | 96/100 | 96.00 | 4/4 | ОК | Actual workload contrast; journal scroll and CPU/FPS caveat |
| BEG-V062 | debugging/debug-transforms | 97/100 | 97.00 | 4/4 | ОК | Actual broken/repaired transform; simple dim diagnostic view |
| BEG-V063 | debugging/inspect-objects | 97/100 | 97.00 | 4/4 | ОК | Registered but disabled and restored; numeric inspection panel |
| BEG-V064 | debugging/inspector | 43/45 | 95.56 | 4/4 | ОК | Current static review; Inspector runtime separate |
| BEG-V065 | debugging/invisible-scene | 42/45 | 93.33 | 4/4 | ОК | Current static review; long branching diagram |
| BEG-V066 | debugging/invisible-scene | 97/100 | 97.00 | 4/4 | ОК | Actual absence and repair, depth and visibility distinct |
| BEG-V067 | practice/architecture-scene | 97/100 | 97.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Roof contact/gap visible with numeric controls; heading pending |
| BEG-V068 | practice/architecture-scene | 43/45 | 95.56 | 4/4 | ОК | Current static review; dependency graph, not render order |
| BEG-V069 | practice/camera-light-practice | 96/100 | 96.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Heading capture missing |
| BEG-V070 | practice/geometry-composition | 97/100 | 97.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Support and height change, numeric margins; heading pending |
| BEG-V071 | practice/reproduce | 96/100 | 96.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Heading capture missing |
| BEG-V072 | final-project/brief | 95/100 | 95.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Small door detail; heading capture missing |
| BEG-V073 | final-project/build | 95/100 | 95.00 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Full station small door/occlusion; heading pending |
| BEG-V074 | final-project/review | 70/75 | 93.33 | 4/4 | ОК | №299 viewport confirmed; prior score retained. №282: Correct weighted model, long mobile form; desktop heading pending |

## Повторная проверка 11 SVG

Actually viewed 44 initial PNGs from №282, in 3 contact sheets. Ten fixed diagrams all have minEffectiveFontPx21 desktop and15.662 mobile, except V065 19.5/14.5436, zero layout overflow; V041 is geometric SVG rather than node-based diagram, no diagramMetrics field, exact coordinates with half-angle30° and distances75/150, heights86.6026/173.205; visual angle and H/2H consistent, no new numeric score. V002 six nodes and five connections, V003 six nodes, V005 five, V007 six, V008 seven, V017 five, V018 eight, V064 five, V065 22 text labels, V068 five. Text and arrows readable in both themes; V018 and V065 tall (mobile 684/767 px) so a viewport may require scroll. V064 rubric applicable 19/10/9/5=43/45: exact diagnostic sequence, simple linear graph; V065 20/9/8/5=42/45: full diagnostic branching with longer vertical layout and narrower labels; V068 19/10/9/5=43/45: dependency branches legible and purpose contextualized. V041 has no real viewport evidence, keep partial. Other static scores from earlier review preserved.

## Capture correction

Previously an ID allowlist and mobile-only conditions selected viewport/section evidence. Now all 74 placements use the same capture method. For mathematical inline SVG without a node group (V041), the SVG itself is the visibility anchor; no requirement that it have an artificial h2. For all captures require actual heading/anchor hit below visible navbar, document-origin full section screenshot, and exact file references in report. Retain all existing separate canvas checks. New invariant ensures every successful row has viewport evidence and every recorded state has both section and viewport PNG paths. No change to production CSS or hidden navbar. CJS syntax checked only; new 296 placement run pending. Full-section screenshots at origin may show paused canvas, so inspect live canvas separately. At that historical capture change 22 placements required scores and/or fresh coverage review. See current update below. No F06 closure yet.


## Remaining eight individual scores

Re-reviewed 96 actual PNG selections from four №282 ZIPs (48 Debugging, 48 Practice/Final Project; initial, representative changed and final states). Prior detailed F05/F07 manual reviews and numerical reports remain supporting evidence, not claiming new manual review of all state images. Debugging V061 journal CUR-054 and V062/063/066 depth wrapping CUR-055 confirmed in earlier review; actual workload rows and diagnostic state changes visible; minimal dark scene and small object intentional. V067 floating roof and repaired contact distinguishable with numeric support, V070 initial unsupported mast, solved/height change; small differences and dense grid noted. V073 full station fits and reference state returns, but door small/partly occluded; V074 critical-gap and restored draft, long mobile form and code scroll. V074 weighted numeric logic assessed, no geometric criterion. Score rows below independent of learner project score90.

| ID | Math /30 | Geometry /25 | Pedagogy /20 | Readability /10 | Composition /10 | Responsive /5 | Score |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| BEG-V061 | 30 | 25 | 20 | 8 | 8 | 5 | 96/100 |
| BEG-V062 | 30 | 25 | 20 | 8 | 9 | 5 | 97/100 |
| BEG-V063 | 30 | 25 | 20 | 8 | 9 | 5 | 97/100 |
| BEG-V066 | 30 | 25 | 20 | 8 | 9 | 5 | 97/100 |
| BEG-V067 | 30 | 25 | 20 | 8 | 9 | 5 | 97/100 |
| BEG-V070 | 30 | 25 | 20 | 8 | 9 | 5 | 97/100 |
| BEG-V073 | 30 | 25 | 19 | 7 | 9 | 5 | 95/100 |
| BEG-V074 | 30 | Н/П | 19 | 8 | 8 | 5 | 70/75 |

All 74 now scored, 56 accepted. 18 still require unified viewport evidence (№297 pending at check), not new mathematical corrections. CI №292 all eight verification jobs success at exact earlier SHA; no new latest-sha pass implied. F05 closes independently; F07 17/25 unchanged.


## F06 — окончательная приёмка по №299

[CI №299](https://github.com/djakuzi/babylon-js-ai/actions/runs/48379307322), SHA 21238f053c304f6c64fe498646c9a8a024b2698e. All four visual jobs success; downloaded actual artifacts desktop-dark 16325145814, desktop-light 16323569549, mobile-dark 16324075925, mobile-light 16322114607. Read all four visuals.json. Each has 74 unique IDs and matching SHA, no failed/overflow; 340 heading entries and 277 canvas viewport entries each. Desktop 957 files per mode, mobile 958; all 3830 referenced files present. For every heading state independently checked headingHit, headingTop >= navBottom-1, headingBottom <= viewportHeight+1, full section and viewport PNG paths. All 18 previously partial IDs have 4/4 coverage. Viewed 120 selected viewport PNGs (first and last states or single active state, 30 per mode) in twelve contact sheets. Heading below navbar, controls/canvas readable where visible, V041 geometric SVG complete at narrow viewport. Long mobile controls require scroll; scroll-to-top button occasionally overlaps peripheral region, not heading; some camera states intentionally clip objects and low-light practice starts dark. Door detail small as previously documented. No claim every one of 3830 files was individually viewed. Prior scores and substantive state reviews retained; all normalized scores >=90. F06 74/74 accepted on accumulated evidence. Later quiz/fullscreen/rubric/focus/sidebar changes require regression on exact candidate SHA; no current main full CI pass or publication claimed.
