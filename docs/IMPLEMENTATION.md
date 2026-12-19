# Implementation Plan

## Milestones and acceptance criteria
## Architecture / backend / API tasks
## Approved component selections and frontend tasks

Read COMPONENT-SELECTIONS.json and coverage before implementation. Track real implementation paths separately from staged references. Complete selected ports and dependencies, theme integration, responsive states and accessibility. Reapprove substitutions with reasons.

## Validation and release

- [ ] Plan validator, premium experience gate (Premium/Showcase) and visual design gate passed
- [ ] Django migrations/tests and frontend build passed
- [ ] Ports integrated; implementation validator passed
- [ ] Functional Playwright QA passed
- [ ] Visual/motion/reduced-motion QA and authentic evidence complete
- [ ] Release validator and rendered-component review passed
- [ ] Premium rendered visual review (Premium/Showcase) and final reviewer approved

## Risks and blockers

- [ ] Creative direction/source-backed AnimMaster comparison and motion storyboard approved
- [ ] Selected source visual mechanisms preserved with real application content
- [ ] Storyboard scenes observed; mobile/reduced-motion/cleanup results recorded

## Delivery Mode / Ordered Workflow

production

Read DELIVERY.json and `.office-factory/quality/delivery-workflow-policy.md`. Confirm the actual user intake answer before planning. Local mode requires reproducible portable setup and LOCAL-RUN. Production requires working frontend-only preview with mocks, user visual approval before Django implementation, integrated local Docker validation, completed DEPLOYMENT, and final user approval of the tested immutable image before deployment handoff. Architecture/API contract planning may precede frontend approval; backend application code may not.
