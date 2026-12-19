# Premium review contract (version 1)

For Premium/Showcase the Visual Director owns docs/PREMIUM-EXPERIENCE.md and the
planning record in docs/PREMIUM-REVIEW.json. QA supplies authentic evidence; the
final reviewer independently owns the release record. Generated records are
pending and cannot pass. Utility/Polished retain all baseline release requirements.

## Fields

- `version`: 1.
- `exploration`: `libraries` lists react-bits, vengeance-ui, bklit-ui, animmaster, uiverse;
  `readiness` includes ready, adaptable, port-on-use, reference-only.
  `metadata_inspection` describes inspected metadata/source and findings;
  `visual_index_decision` records previews inspected or missing previews. A claim of
  exploration is checked by the reviewer against COMPONENT-COVERAGE, not assumed true.
- `chosen_direction`: chosen name. `alternatives`: at least one different name,
  brief `composition`, `typography`, `navigation`, `motion`, `visual_signatures`
  comparisons and `rejection_reason`. This documents outcomes, not private reasoning.
- `signatures`: navigation, typography, composition, motion, state, background,
  transition. Each contains `decision` selected/rejected, `treatment`, `region_ids`
  linked to active COMPONENT-SELECTIONS regions, and `rejection_reason` when rejected.
  Composition, motion and state must be selected. Navigation/typography may be
  rejected only with a concrete justification preserving intentional visual identity.
  Background/transition consideration is mandatory; WebGL is optional.
- Every rejected candidate, signature, direction or rejected region has `comparison`
  with substantive `visual_suitability`, `design_value`, `implementation_effort`,
  `performance`, `usability`, `alternative_surface_or_mitigation` strings. Cost alone
  never suffices. Review the actual comparison: generic filler does not pass.
- `original_concepts`: optional objects with `region_id`, `description`,
  `library_comparison`, `visual_director_approved: true`. Use to document equivalent
  original composition/typography/motion concepts, including orchestration of
  functional components. This does not waive the personal-library-first custom
  fallback/reconstruction approval contract. Unknown metadata cannot be relabeled
  to pretend it proves a signature.
- `plan` and `release`: `reviewer` (identity), `status` pending/passed/failed,
  `assessment` (evidence-based conclusion), `criteria` map. Each criterion contains
  `status`, `reason`, `evidence` (nonempty array of project-relative file paths under
  docs). Plan evidence references completed design/coverage/artifacts. Release also
  references actual registered docs/qa/screenshots evidence for every answer, and
  QA-REPORT/trace for observed motion. Include mobile evidence for mobile judgment.

## Criteria and pass interpretation

| Key | Required answer |
| --- | --- |
| identity | Recognizable visual identity? |
| non_generic | Could it be mistaken for a generic admin template? Pass means **no**. |
| memorable_composition | A memorable visual moment beyond uniform card grids? |
| navigation | Intentionally designed navigation? |
| typography | Typography contributes to identity? |
| motion | Choreographed rather than incidental motion? |
| charts | Charts integrated into composition? Explain absence if no charts. |
| states | Loading/empty/success states intentionally designed? |
| cohesion | One coherent visual system? |
| mobile | Mobile preserves premium quality? |
| effect_placement | Expressive effects in suitable regions? |
| operational_core | Operational core remains easy to use? |

All answers must pass with evidence. A reviewer may explain why a criterion such as
charts is inapplicable and evaluate the equivalent composition, rather than add
unneeded features. Mere keywords cannot prove design quality. "Generic dashboard",
"clean but forgettable" or "cohesive restrained operations interface" alone are
not Premium approval; fix the design and recapture evidence. Never change ambition
without an explicit user request. The existing release checklist, screenshot
authenticity review, motion assertions, reduced-motion, lifecycle, responsiveness,
accessibility and functional validation still apply in full.

## Required creative_direction contract

For Premium/Showcase, follow `quality/creative-direction-policy.md` (project-local source:
`.office-factory/quality/creative-direction-policy.md`). These fields are mandatory
within the version-1 review contract for newly generated projects.

- `product_connection`: concise explanation of how the creative motif expresses this
  product, audience and workflow. Existing `chosen_direction` and `alternatives` must
  describe two distinct visual directions, not just different palettes.
- `animmaster_candidates`: at least two distinct registered AnimMaster candidates with
  different `creative_use` descriptions. Each includes `component_id`, actual canonical
  `inspected_source_files` paths relative to `.office-factory`, `source_findings`,
  `adaptation_plan`, and `decision` (`selected` or `rejected`). Source paths must belong
  to the entry's source tree and identify implementation files, not catalog metadata.
- A selected candidate includes `region_id` linked to an active visual-signature region
  with the same component ID and usable animated readiness. A rejected candidate includes
  `rejection_reason` and the existing six-field contextual `comparison`.
- `animmaster_exception`: null when a suitable signature is selected. Otherwise requires
  `reason`, named Visual Director `approved_by`, six-field `comparison`, and
  `equivalent_region_ids` linked to active equivalent visual-signature regions. Original
  reconstructions also retain existing `original_concepts` approval and role checks.
- `motion_storyboard`: unique active `region_id` entries covering every active animated AnimMaster
  region and all motion-signature regions. Each contains `purpose`, `trigger`,
  `choreography`, measurable `timing`, `feedback`, `mobile`, `reduced_motion`, `cleanup`,
  and `performance`. Specify durations/staggers/easing or spring parameters, not “smooth”.
- At release, every scene includes `observed_result` and `evidence` linking QA-REPORT
  and registered screenshots from that region's `visual_evidence`. QA must actually
  observe choreography, feedback, mobile/touch, reduced motion, cleanup and deviations;
  the reviewer assesses those observations against the intended source concept.

Document concise creative decisions and observable outcomes; private reasoning is not
requested. The gate validates traceability and blocks incomplete records. It cannot
prove that sources were thoughtfully inspected or that the rendered design is beautiful.
The final reviewer must reject superficial comparisons, fabricated evidence and generic
results even when every field is populated.
