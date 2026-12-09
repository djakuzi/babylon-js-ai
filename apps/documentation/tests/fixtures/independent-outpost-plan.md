# Lunar Outpost — independent pre-implementation plan

Base revision: 656e597cdac9b879421f037fac1fa77dfaa61b44. Source: Beginner Final Project Brief/Build/Review. This plan is an independent engineering proposal, not the canonical example and not proof of a working Babylon scene.

## Scope and coordinates

One Engine / Scene / render callback. X horizontal, Y up, facade toward -Z. Deck Y=0…0.4, X=-9…9, Z=-6…6. Habitat outer envelope X=-5…-1 and lab X=0…4; their roof overhangs are .2. Connector spans the one-unit gap. The platform serves as the floor of the hollow habitat.

Top view (schematic, not to scale):

```text
                 +Z
       +-------------------------------+
       |                         mast  |
       |   [ habitat ]-[lab]           |
       |       door                    |
       | [solar]            [rover]    |
       +-------------------------------+
                 -Z (facade)
```

Front view (schematic, not to scale):

```text
Y
4.9                               beacon
4.4                                 |
3.3       roof       roof           |
3.0     |      |   |      |         |
2.2     | door |---| lab  |         |
0.4 ====================================
0.0 ____________________________________
```

## Planned part envelopes

Coordinates in X/Y/Z order. For cylindrical/spherical parts, the dimensions below are world AABB extents, not box geometry. Wheel cylinders rotate so their axis is along Z. The complete plan is machine-readable in independent-outpost-plan.json.

| Part | Center X; Y; Z | World X / Y / Z intervals | Material |
| --- | --- | --- | --- |
| platform | 0; 0.2; 0 | -9…9 / 0…0.4 / -6…6 | deck |
| habitat-left | -4.9; 1.7; 0 | -5…-4.8 / 0.4…3 / -1.3…1.3 | shell |
| habitat-right | -1.1; 1.7; 0 | -1.2…-1 / 0.4…3 / -1.3…1.3 | shell |
| habitat-back | -3; 1.7; 1.4 | -5…-1 / 0.4…3 / 1.3…1.5 | shell |
| facade-left | -4.225; 1.7; -1.4 | -5…-3.45 / 0.4…3 / -1.5…-1.3 | shell |
| facade-right | -1.775; 1.7; -1.4 | -2.55…-1 / 0.4…3 / -1.5…-1.3 | shell |
| facade-lintel | -3; 2.6; -1.4 | -3.45…-2.55 / 2.2…3 / -1.5…-1.3 | shell |
| habitat-roof | -3; 3.15; 0 | -5.2…-0.8 / 3…3.3 / -1.7…1.7 | roof |
| lab | 2; 1.7; 0 | 0…4 / 0.4…3 / -1.5…1.5 | shell |
| lab-roof | 2; 3.15; 0 | -0.2…4.2 / 3…3.3 / -1.7…1.7 | roof |
| lab-window | 2; 1.9; -1.52 | 1.2…2.8 / 1.475…2.325 / -1.56…-1.48 | window |
| connection | -0.5; 1.35; 0 | -1…0 / 0.4…2.3 / -0.8…0.8 | connector |
| door | -3; 1.3; -1.56 | -3.45…-2.55 / 0.4…2.2 / -1.62…-1.5 | door |
| mast | 6; 2.4; 3 | 5.7…6.3 / 0.4…4.4 / 2.7…3.3 | metal |
| antenna-bar | 6; 4.35; 3 | 5.1…6.9 / 4.3…4.4 / 2.94…3.06 | metal |
| beacon | 6; 4.65; 3 | 5.75…6.25 / 4.4…4.9 / 2.75…3.25 | beacon |
| solar-support | -5; 1; -3.7 | -5.175…-4.825 / 0.4…1.6 / -3.875…-3.525 | metal |
| solar-panel | -5; 1.7; -3.7 | -7…-3 / 1.6…1.8 / -4.7…-2.7 | solar |
| rover-body | 3.5; 1.175; -3.7 | 2.3…4.7 / 0.85…1.5 / -4.325…-3.075 | accent |
| wheel-0-0 | 2.7; 0.725; -4.4 | 2.375…3.025 / 0.4…1.05 / -4.52…-4.28 | wheel |
| wheel-0-1 | 2.7; 0.725; -3 | 2.375…3.025 / 0.4…1.05 / -3.12…-2.88 | wheel |
| wheel-1-0 | 4.3; 0.725; -4.4 | 3.975…4.625 / 0.4…1.05 / -4.52…-4.28 | wheel |
| wheel-1-1 | 4.3; 0.725; -3 | 3.975…4.625 / 0.4…1.05 / -3.12…-2.88 | wheel |

## Door, contacts and deliberately allowed intersections

The front is three wall pieces, with a real aperture X=-3.45…-2.55, Y=.4…2.2. No solid box behind the opening. Door center (-3,1.3,-1.56), local pivot (-.45,0,0), world hinge (-3.45,1.3,-1.56). Positive Y rotation opens outward toward -Z. Full 0–90° sweep is conservatively enclosed by X=-3.51…-2.548, Z=-2.462…-1.5. Minimum conservative separation to solar panel in Z is 0.238. Planned AABBs are collision checks for this axis-aligned proposal, not physics or GPU evidence. Intentional overlaps: lab/window, mast/crossbar, body/wheels. The lab window is a decorative alpha panel. The connector is an exterior link, not a navigable interior. The antenna is upright with a horizontal crossbar. The solar panel is horizontal.

## Interaction contract

Three ArcRotateCamera presets with target (0,1.5,0), vertical FOV .8; overview (-65°,57°,34), facade (-90°,88°,32), above (-65°,30°,38); orbit limits radius 18…55, beta 15…88°. Framing and readability must be verified on actual renders. Day key/fill/spot 1/.55/0; night .08/.16/2. Spot position (-3,3.7,-4.8), aimed at (-3,1.2,-1.5), not an extra mesh. Materials are independent by role; two shell walls share shell; window alpha .5; beacon emissive and enabled state are independent of wireframe and day/night. Construction wireframe does not include the door, window or beacon. Three types of light must actually exist.

## Build and review traceability

| Requirement | Planned evidence (not executed yet) |
| --- | --- |
| Geometry and supports | Actual world bounds of every mesh, 2 views, compare plan with tolerance 1e-5 |
| Door and aperture | Actual pivot/hinge at 0/45/90°, outside/top images, verify no wall blocking opening |
| Camera | Three presets, real drag and restore for each; CSS/buffer and matrices |
| Lighting and materials | Day/night actual light intensities and spot direction, alpha/emissive, independent controls |
| Lifecycle | Five full cycles with identity checks, two canvas sizes, double dispose, reopen, no Console errors |
| Diagnosis | Intentional wrong pivot or misplaced geometry; symptom, measurement, correction, retest |
| Reproduction | Fresh npm ci, dev, build, preview, SHA/versions, source and screenshots |
| Rubric | Separate evidence per criterion, numerical threshold AND all mandatory technical gates |

Plan calculations are checked by independent-outpost-plan.test.mjs. No reference model imports. Review actual BEG-V072 images before confirming visual understanding. Reference exploration is not a substitute for independent implementation.
