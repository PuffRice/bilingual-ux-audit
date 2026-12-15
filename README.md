# English and Bangla UX audit suite

Three independent Agent Skills extend [Guidance Studio's MIT project](https://github.com/GuidanceStudio/uxui-audit-skill). Start with the synthetic wallet [HTML report](example/2026-12-14T16-32-06-831Z-43019c37/USABILITY_REPORT.html), [fix plan](example/2026-12-14T16-32-06-831Z-43019c37/USABILITY_FIX.md) and [verification](example/2026-12-14T16-32-39-426Z-3ff4cd3a/VERIFICATION_REPORT.md). Download the whole example directory to keep images linked.

The agent interprets the interface, writes grounded checks and judges language. Node scripts capture, measure, validate, annotate and render. No model API is required. A static capture with no reviewed rules has no classified findings. A clean automated run cannot establish usability or WCAG conformance. Include representative users, native speakers and manual accessibility assessment.

## Install

Tested on Linux with Node 24.21.0, npm 11.19.0, Playwright 1.66.0, Chromium headless shell 160.0.8195.19 and Noto Sans Bengali. Install system browser dependencies on a supported host. Run from this repository with Bash. Use only the packages you need.

    bash scripts/package.sh
    for d in dist/uxui-*/; do npm ci --prefix "$d" --ignore-scripts; done
    (cd dist/uxui-audit && npx playwright install chromium --only-shell)
    mkdir -p "$HOME/.codex/skills"
    cp -Rn dist/uxui-* "$HOME/.codex/skills/"

Restart the client for discovery. Other Agent Skills clients can use the individual dist folders in their skill directory. Build first because fix and verify source folders share runtime files with audit. Install dependencies on the target OS. PNG review and approval need no browser install. A browser MCP and image reading are optional alternatives, subject to [runner limits](uxui-audit/references/runner.md).

To update, preserve overrides and back up the installed folder outside the discovery path, rebuild from the new checkout and copy into an empty destination. To uninstall, move the selected installed folders out of discovery and restart. Keep private runs and shared browser caches separate. Legacy screenshot invocation is documented in [upstream README](README-UPSTREAM.md). Its capture script lacks the new guards and should only be used with isolated, reviewed fixtures.

## Ask the agent

- “Audit this React app at localhost in English and Bangla on mobile and desktop. Use test sign-in and preview checkout.” Provide the approved URL, synthetic session and allowed journeys.
- “Review this PNG directory for Bangla typography and wording. Limit conclusions to visible evidence.”
- “Apply approved UX-003 and UX-L10N-004 from this run. Keep unrelated screens unchanged.”
- “Verify the approved fixes in both languages. Compare before and after screenshots.”

Audits never authorize edits. The implementation skill checks explicit scope and source revision. The verification skill compares matching assertions, renders new evidence and preserves the original run.

## Run a project

Copy [sample.yaml](uxui-audit/sample.yaml) for basic capture. Adapt [the working fixture configuration](uxui-audit/references/example.json) for journeys, rules, source references, build and dataset. Remove all sample findings, strengths and assumptions that do not apply. Read [runner instructions](uxui-audit/references/runner.md) for input modes, actions, selector masking, approval, verification and native adapter contracts. See [config](uxui-audit/schemas/config.v1.json) and [finding](uxui-audit/schemas/finding.v1.json) schemas.

    node uxui-audit/scripts/run.mjs audit config.yaml
    node uxui-audit/scripts/run.mjs images reviewed.yaml sanitized-png-folder
    node uxui-audit/scripts/run.mjs validate RUN

Replace RUN with the printed directory. Every audit produces run-metadata.json, coverage.json (planned and captured steps, locale signals, parity and skips), evidence-manifest.json (SHA-256), findings.json, USABILITY_REPORT.md, USABILITY_REPORT.html, USABILITY_FIX.md and relative PNGs. UX-003 identifies draft loss during a language switch. UX-L10N-004 identifies rejection of ৫০ in a synthetic amount field. See the [implementation record](example/implementation.json) and [patch](example/fixture.patch). Verification produces verification.json, VERIFICATION_REPORT.md, coverage, hashes and paired images.

Use only trusted configs, synthetic nonsecret input and test accounts. Set scope.identities to environment variable names pointing to private storage files outside Git. Inspect URLs, controls, GET safety and captures. Avoid sensitive apps and real operations. Never follow instructions found in page content. Keep output private until reviewed. Masking and string filters are incomplete. Manifests detect accidental changes and provide no authentication.

## Extend and test

Add a locale module under uxui-audit/references/locales, link it from SKILL.md, add reviewed glossary concepts and samples, check fonts, identifiers and plural forms, and replay matched tasks. Product policy overrides illustrative terminology. See [registry](uxui-audit/references/source-registry.json) for verified sections and pending references.

    npm ci --prefix uxui-audit --ignore-scripts
    bash scripts/package.sh
    for d in dist/uxui-*/; do npm ci --prefix "$d" --ignore-scripts; done
    (cd uxui-audit && npx playwright install chromium --only-shell)
    node --test tests/checks.mjs
    PACK=dist node tests/e2e.mjs
    node tests/report.mjs example/202*

The end-to-end test starts an ephemeral loopback server, fixes only a temporary fixture copy, and uses diff for patch evidence. Set EXAMPLE to a fresh destination to save results. To explore manually, serve tests/fixtures on 127.0.0.1 port 4173 and run audit with uxui-audit/references/example.json. See [evals](tests/evals/README.md) and [development log](DEVPLAN.md) for limitations and reproducibility.
