# Component selection, fusion & custom-theme contract (version 1)

The authoritative policy is `.office-factory/quality/component-source-policy.md`. `docs/COMPONENT-SELECTIONS.json` tracks component selections, multi-component fusion recipes, per-project custom theme integration, and rendered QA evidence. Empty scaffolds intentionally fail validation until populated. Validate with `python3 .office-factory/scripts/validate-project-component-usage.py --phase plan|frontend-review|implementation|release`.

## 1. Per-Project Unique Theme (`theme`)

- `palette_source`: `"user-provided"` (or `"custom-project-palette"`) once the user's unique color palette for the website/app is written into `docs/design/THEME.css`. Use `"approved-fallback"` only if the user explicitly opts to use the factory fallback stylesheet. Leaving `"user-provided-required"` blocks implementation and release gates.
- `palette_summary`: Concise description of the user-provided color palette, mood, and contrast system codified in `docs/design/THEME.css`.
- `implementation_path` & `application_entry`: Frontend copy of `docs/design/THEME.css` (must match `docs/design/THEME.css` byte-for-byte and define semantic CSS color tokens) and the frontend entry file that imports it.
- `qa_status`: Set to `"passed"` after Playwright and multimodal screenshot verification confirm cohesive palette rendering across all regions.

## 2. Screens & Region Coverage (`region_classification`, `screens`, `regions`)

- Classify all 26 `region_type` entries as `"used"` or `"not-applicable"` (with `reason`). Every `"used"` type needs at least one active (non-rejected) region.
- Each `screen` declares `screen_id`, `required_states` (including `"default"`, plus relevant `"loading"`, `"empty"`, `"error"`, `"interactive"`, or animated states), and `evidence` (`[{path, viewport, state}]` under `docs/qa/screenshots/`). Release requires desktop default, mobile, and all required states.
- Each `region` declares `region_id`, `region_type`, `screen`, `purpose`, `experience_role` (`visual-signature`, `supporting-visual`, `structural`, `functional-enhancement`, `functional`), `component_id`, `library`, `readiness`, `canonical_source` (`.office-factory/<source_path>`), `selection_reason`, `searched_categories`, and `candidates` (`[{component_id, reason, comparison?}]`).

## 3. Multi-Component Fusion (`fused_components`)

To create unique, unconventional designs by combining multiple `Design_components` mechanics inside one cohesive region, add `fused_components` (array) alongside the region's primary `component_id`:

```json
"fused_components": [
  {
    "component_id": "rb-masked-heading",
    "library": "react-bits",
    "readiness": "adaptable",
    "canonical_source": ".office-factory/design-system/react-bits/components/masked-heading/source/MaskedHeading/MaskedHeading.tsx",
    "role_in_fusion": "Kinetic typographic reveal synchronized with the primary spatial fluid canvas",
    "implementation_path": "frontend/src/components/hero/FusedKineticTitle.tsx",
    "port_status": "completed",
    "theme_status": "adapted"
  }
]
```

Every fused component is verified against `registry.json`: it must be approved, non-duplicate, adapted to the project's unique `docs/design/THEME.css` (`theme_status: "adapted"`), and ported to TypeScript (`port_status: "completed"`) when `readiness == "port-on-use"`.

## 4. Statuses, Porting & Visual Ambition

- `implementation_status`: `planned` -> `implemented` -> `verified` (or `rejected` / justified `fallback`). Staged `vendor-reference/` files never count as implemented.
- `reference-only` entries require `integration_mode: "reconstructed"`, `port_status: "reconstructed"`, `visual_director_approved: true`, and `reconstruction_justification`. `sync-required` cannot be selected.
- Top-level `visual_ambition` defaults to `"premium"` (`utility`, `polished`, `premium`, `showcase`); non-premium values require `visual_ambition_resolution.source == "user-request"`.
- For `premium` and `showcase`, complete `docs/PREMIUM-EXPERIENCE.md` and `docs/PREMIUM-REVIEW.json` (supporting cross-library `signature_candidates` + `fusion_recipes` as well as `animmaster_candidates`, plus measurable `motion_storyboard` scenes).
