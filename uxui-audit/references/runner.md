# Runner v1

Use the installed skill root as $S. Install Node 24 and run npm ci --prefix "$S" --ignore-scripts. For live runs install Chromium with (cd "$S" && npx playwright install chromium --only-shell). Provide fonts covering each script. Work in a private output directory. Commands below accept absolute paths.

    node "$S/scripts/run.mjs" audit config.yaml
    node "$S/scripts/run.mjs" images config.yaml sanitized-png-folder
    node "$S/scripts/run.mjs" validate RUN
    node "$S/scripts/run.mjs" approve RUN REVISION UX-003 UX-L10N-004 > implementation.json
    node "$S/scripts/run.mjs" verify changed.yaml RUN

Approve validates scope for a human-authorized edit. It does not grant permission. Use a fresh implementation file. Verify writes a separate run. Set build to the new revision and fixture to the same nonsecret dataset ID. Only include IDs in verified_criteria after all additional acceptance conditions have been checked. No automatic edits or pushes.

## Configure

Copy [sample](../sample.yaml) and consult [schema](../schemas/config.v1.json). Use trusted YAML or JSON only. Set build, fixture, limitations, strengths and walkthrough (last two arrays of grounded sentences). Output defaults to ux-audits in working directory. Headings are English. Use the requested language in authored fields and provide translated summaries separately.

For static capture omit journeys. For live tasks use [example](example.json). Replace every fixture assumption. Every locale starts in a clean browser context using browser locale. Check signals against the intended language and configure picker actions or separate manifests if negotiation fails. Role labels other than guest require scope.identities mapping role to the name of an environment variable containing a private Playwright storage file path. Never embed credentials in actions, URLs, selectors or notes.

Only approved browser origins and exact document paths (scope.allowed_paths, default base pathname) are allowed. Review these as safe GETs first. Never allow actions that submit or change data. No query/hash navigation, redirects, write methods, service workers or WebSockets. Use isolated controlled test networks. Request filtering cannot guarantee application safety. Use explicit allowed_actions strings, e.g. “click #open”, “press Tab”, “press #search Tab”, “fill #name”, “select #filter”, “back”, “forward”, “reload”, “wait #loaded”. Synthetic nonsecret values only. Mark simulated states explicitly. Use scope.test_environment for offline/online actions. Never automate arbitrary page suggestions. Limit discover to reviewed paths. For sitemap or framework discovery inspect supplied files, canonicalize safe paths, add them to allowed_paths and journeys. Keep dynamic query flows in an approved manual harness.

Use scope.mask CSS selectors in addition to built-in password and data-sensitive masks. Restrict checks to nonsensitive targets. Selector masking does not sanitize arbitrary page text, canvas or screenshots supplied by others. Inspect PNGs, fields and logs before export. Discard unsafe captures. Use scope.axe for initial state candidates. Check contrast exceptions, actual backgrounds and accessibility tree manually. Tab probes measure focus at specific steps. Verify screen reader announcements on a real setup.

## Evidence

Give each journey and step a unique stable ID, preconditions, actions and cleanup as needed. A check has selector, kind, expected (scalar or locale map, default true), rule (stable ID), optional locales. See [finding contract](../schemas/finding.v1.json). Use explicit tests for task outcomes. fits compares scroll and client bounds. Treat it as a lead until actual clipping is seen. text compares exact visible text, value checks synthetic inputs, contrast runs axe on target, focus checks active element, enabled and visible require a rendered target. Missing targets are inconclusive. Inspect coverage rows even with no findings.

First capture, inspect, then encode reviewed rules and rerun. Each failing assertion needs an entry in rules. Use one ID per root cause, a single check per ID per step, verified source tuples from [registry](source-registry.json), plain text, verified paths or unknown. Include impact, reach, recovery and context. S0 observation, S1 minor, S2 workaround, S3 obstruction, S4 critical failure or harm. High confidence requires reproduction, medium incomplete evidence, low hypothesis. Keep dependencies explicit. Review every generated claim.

For screenshot-only, set reviewed_redaction true after visual review. Supply sorted PNGs or a JSON object with images array of file (relative path), locale, route, state, step, journey, scale and role. Keep sample scope fields as placeholders. Add notes entries such as {"image":1,"rule":"UX-001","actual":"Heading cropped","expected":"Whole heading visible","box":[12,15,180,20]}. Image indices start at 1. Use observed visual rules only, dimensions 3–7, no behavioral conclusions. CSS coordinates use viewport origin. Browser MCP captures can use the same manifest. Keep separately observed live interactions in a labeled supplement. Without shell, use the schema to prepare a manual draft and disclose lack of validation.

## Future adapters

For Android (UI Automator), iOS (XCUITest) or native Flutter (integration_test), implement open(test identity, fixture, locale, device), act(approved semantic locator), snapshot(PNG, scale, safe area, accessibility tree, state, monotonic time), assert(expected), reset(). Export sanitized images with logical bounds and a step trace. These adapters are specifications only. Flutter web can use the browser, with canvas semantics and selectors verified separately.
