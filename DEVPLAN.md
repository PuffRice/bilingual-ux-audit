# Development log

- [x] Cloned GuidanceStudio/uxui-audit-skill at 997ce6e1b288b4d556ed67b6cf9bb34f78f37087 into an empty project subdirectory. Clean checkout. MIT Guidance Studio 2026 retained. Archived original plan and README. Node 24.21.0, npm 11.19.0. No package manifest or tests. Baseline node --check and --help on uxui-audit/scripts/capture.mjs passed. Verified dimensions.md has 13 dimensions and 0–4 scale. Optional Playwright routes, storage state, screenshot fallback, accessibility and guard guidance. No bounded bilingual replay, validated evidence or approval workflow.
- [x] P0 capture, evidence and reports
- [x] P1 scoped fixture remediation and replay
- [ ] P2 extensions

## Implemented and exercised

- [x] Agent Skills folders using the [specification](https://agentskills.io/specification), [ChatGPT guidance](https://learn.chatgpt.com/docs/build-skills), [evaluation guidance](https://developers.openai.com/blog/eval-skills), [Playwright docs](https://playwright.dev/docs/intro) and [axe-core](https://github.com/dequelabs/axe-core). Used the Codex skill-creator workflow. No model-specific runtime or paid service. Development environment identified itself as Codex. The requested Astra 6.3 identity could not be established.
- [x] Retained MIT notice, original dimensions, screenshot helper and guard docs. Kept severity 0–4 and clarified S2 as difficulty with a workaround, S3 as obstruction and S4 as critical failure. No composite score. New runner separates safe task replay from legacy capture.
- [x] Read-only browser capture, paired English and Bangla starting locales, keyboard focus and contrast checks, locale signals, bounded discovery, redacted originals, independent annotations, hash validation, Markdown and responsive HTML, implementation and after evidence. Fixture tests use 360×800 and 1280×900, one synthetic guest role and nine steps in each combination. Browser is Chromium headless 160.0.8195.19 via Playwright 1.66.0 on Linux. Host distribution not officially supported by Playwright. Fallback browser binary ran successfully.
- [x] Four successful scripted before/after cycles with seven stable IDs, 36 original captures per cycle, 22 affected instances per run, two approved synthetic fixes (UX-003 and UX-L10N-004), five deliberately unresolved findings. See example/ for the selected run. Early experiments exposed a timestamp shadowing bug, an empty-value schema rejection and repeated-action uniqueness failure. Fixed and reran. CSP initially blocked the report test's inline axe injection. Switched the local test to an initialization script while retaining the report policy.
- [x] 7/7 Node checks passed. All three packaged folders passed quick_validate.py and clean npm ci. Installed under ~/.codex/skills. The installed fix runner validated the sample audit. Report decoded all annotated images and showed no horizontal overflow or axe violations at both widths. This scope is limited to the generated report.
- [x] Independent Codex screenshot exercise using a single 360px Bangla PNG produced a validated report, plan and annotated image identifying unreadable heading text. No model-wide quality inference. Scripted IDs match author labels and assertions by design. Independent blind precision, recall and trigger evaluations remain unexecuted.

## Commands

From the suite root, use the following commands to reproduce the checks. The optional authoring validator requires the local skill-creator package and PyYAML (6.0.4 tested).

    node --check uxui-audit/scripts/capture.mjs
    node uxui-audit/scripts/capture.mjs --help
    bash scripts/ci.sh
    node tests/report.mjs example/202*
    node uxui-audit/scripts/run.mjs validate example/*43019c37
    for d in dist/uxui-*/; do /tmp/ux-validation/bin/python ~/.codex/skills/.system/skill-creator/scripts/quick_validate.py "$d"; done

## Attribution and limits

Checked package-lock licenses. Playwright and core use Apache-2.0, axe-core MPL-2.0, yaml ISC, fast-uri BSD-3-Clause, Ajv, pngjs and remaining runtime dependencies MIT. These are installed by npm with their own notices. Browser and fonts are external prerequisites. Registry notes are original. External documents remain under their respective owners' terms. No book, font or third-party document is bundled. Consult only verified sections, including publisher overviews where specified. Bangla Academy terminology, local user research, several books, platform specifics and original motor/choice studies remain pending. Domain examples and glossary are hypotheses.

- [ ] Manual steps include product discovery, sitemap and source route extraction, code mapping, semantic interpretation, native-speaker review, auth preparation, redaction inspection, fixture simulation, reading order, assistive technology, IME and permission testing. No production account was used. The agent selects and authors rules. Test fixtures do not demonstrate autonomous discovery of all defects.
- [ ] Automatic browser scope excludes redirects, queries, hash navigation, write requests and cross-origin dependencies outside allowlists. Strict CSP can block page axe. Discovery samples up to 100 anchors per state. Browser locale requests can differ from rendered locale. Check signals, manually reconcile localized routes and mark nonapplicable cells in a supplement. Automated replay assumes stable selectors and logical paths. Safety relies on reviewed origins, actions, synthetic data and isolated environments.
- [ ] English report headings only. Localized prose is author supplied. Visual-only PNG input requires reviewed redaction. Browser MCP and mobile interfaces are documented contracts. Native Android, iOS and Flutter implementations, automated history, personas, reviewer import and hosted CI remain pending. A local CI script is included.

Final clean-install run of bash scripts/ci.sh exited 0. All four npm installs succeeded, 7 checks passed, approved fixture changes replayed and report tests passed at both widths. Standalone ZIPs in dist/packages passed archive integrity checks. Install dependencies after extraction.
