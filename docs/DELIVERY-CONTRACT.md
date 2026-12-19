# Delivery contract (version 1)

`docs/DELIVERY.json` tracks delivery mode, actual user decisions and runtime proof.
Use `.office-factory/quality/delivery-workflow-policy.md` and `validate-delivery.py`.
The generated contract is pending. Profiles and CLI options never fabricate manual approval.

- `mode`: `local` or `production`; generator requires explicit `--delivery` selection.
- `intake`: `status: confirmed`, `actor: user`, actual `response`, and `decision_reference`
  to a nonempty record under `docs/approvals/`. Record the actual message/quote and reference.
- `frontend_preview`: production `status: ready`, working `url`, real `qa_report` and
  `evidence` entries `{path, viewport}` for desktop/mobile under docs/qa/screenshots.
- `frontend_approval`: production `status: approved`, `actor: user`, actual
  `decision_reference`, concrete `reviewed_artifacts`, and `frontend_fingerprint`.
  Obtain the hash with `validate-delivery.py --frontend-fingerprint`. This command never
  grants approval. backend-start checks that current source still matches the reviewed revision.
- `local_portability`: local `status: verified`, supported platforms/runtime requirements,
  actual dependency files/launchers, clean relocated setup evidence, `relative_paths` and
  `persistence: passed`, passed migrations/backend-tests/frontend-build/critical-flow checks,
  and completed LOCAL-RUN. Record actual tested environments separately from intended support.
- `docker_validation`: production `status: passed`, immutable `image_ref`, equal
  `tested_image_ref`, verified equal `platform`/`target_platform`, real Dockerfile/local and
  production Compose files, runtime evidence and passed image-build/health/critical-flows/
  migrations/backend-tests/frontend-build/restart/persistence checks. Image references may
  use registry `repository@sha256:...` or offline `sha256:...` identity.
- `production_handoff`: `status: ready`, completed DEPLOYMENT and `documented` checks for
  host prerequisites, architecture, image transfer, secrets, persistence, migration plan,
  network/TLS, health verification, backup/restore and rollback.
- `application_approval`: production `status: approved`, `actor: user`, actual
  `decision_reference`, and `tested_image_ref` matching the Docker-validated artifact.
  Required by deploy, after technical release and completed runbook. An image change
  invalidates final approval; revalidate and obtain approval for the new artifact.

Intake is integrated into component-plan validation; implementation and release include
the corresponding delivery checks. Run frontend-review and backend-start explicitly on
the production path. Technical release is readiness for complete-app user review; deploy
is a separate gate requiring final manual approval. Local mode rejects deploy.

These checks establish traceability. They cannot authenticate a chat message, prove that
Docker ran, or identify material visual changes after API integration automatically. Roles
must inspect real decisions/results and return material visual changes for user approval.
Never write a success/approval record on behalf of the user or invent runtime evidence.

The component validator also has a `frontend-review` phase: it performs release-strength component/premium rendered checks with frontend-only delivery validation, so a production preview can be reviewed before any backend code exists. Re-review against integrated application evidence at final release.
