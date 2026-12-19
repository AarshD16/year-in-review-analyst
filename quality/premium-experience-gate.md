# Premium Experience Gate

Follow component-source-policy.md and visual-ambition-policy.md. This is additional
to Component Coverage Gate, Visual Design Gate and all existing release checks.
Run after Visual Director, PREMIUM-EXPERIENCE, coverage and selections; before
architecture/implementation. Utility/Polished skip premium-only criteria only with
an explicitly recorded user request. Showcase meets at least the premium bar.

Run `python .office-factory/scripts/validate-premium-experience.py --phase plan`.
The project component validator also invokes this gate at every phase. At release
use `--phase release` and perform independent rendered visual review. A generated
artifact is pending, not approved. Missing or invalid contracts fail closed.

## Fail planning or release for any of the following

- No clear visual identity, expressive shell or memorable composition moment.
- Essentially a generic dashboard/admin template; all screens are rectangular card
  grids or composition is mainly identical rounded boxes.
- Only functional enhancements; no signature or equivalent original concept
  considered and selected. Quantity, charts and running micro-animations cannot pass.
- Generic navigation or completely conventional typography without justification.
- Generic loading/empty/success states; motion consists only of hover/fade effects.
- All port-on-use visual components rejected simply because they require work, or
  AnimMaster rejected solely because the application is operational.
- Missing PREMIUM-EXPERIENCE.md or required signature decisions, exploration across
  all approved libraries/readiness classes, alternative direction comparison or review record.
- Premium declared while DESIGN describes the whole interface primarily as
  restrained/minimal/basic. Restraint scoped to the operational core is appropriate.
- Atmosphere or transition never considered. WebGL itself is never mandatory.
- Mobile or reduced motion loses the identity, expression obscures workflows, or
  operational readability/accessibility/performance fails.

The reviewer answers every question in PREMIUM-REVIEW-CONTRACT.md with concrete
design references at plan time and registered screenshots plus QA motion evidence
at release. Reject "generic dashboard", "generic admin template", "functional but
visually ordinary", "clean but forgettable", "mostly rectangular cards", "library
components only add micro-animation", "no strong visual identity", "no signature
moment". A polished/cohesive label cannot waive these failures.

The script validates declarations, traceability and evidence references. The reviewer
must judge whether those declarations are true, whether directions differ, whether
rejections are substantive and whether DESIGN and rendered screens are ambitious
enough. Static checks do not establish aesthetic quality or evidence authenticity.
On failure return to Visual Director; never silently lower ambition to pass release.

## Creative direction enforcement

Follow `creative-direction-policy.md`. Premium/Showcase planning requires product-specific concept development, two AnimMaster source-backed candidates, a selected animated signature or named justified equivalent, and the complete motion storyboard in PREMIUM-REVIEW.json. The premium validator enforces traceability at plan/implementation/release; final review additionally judges actual creativity, visual identity, source fidelity and choreography. Missing decisions or observed release evidence block the gate.
