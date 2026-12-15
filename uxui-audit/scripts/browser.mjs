import { chromium } from "playwright";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { guard, redact, localeSignals, now, hash } from "./core.mjs";
const require = createRequire(import.meta.url);
export const versions = {
  node: process.version,
  playwright: require("playwright/package.json").version,
  axe: require("axe-core/package.json").version,
};
const risky =
  /delete|logout|signout|destroy|purchase|confirm|submit|send|pay\b|remove|transfer-now|মুছুন|পাঠান/i;
export function routeKey(raw, s) {
  const u = new URL(raw, s.base_url);
  guard(
    ["http:", "https:"].includes(u.protocol) &&
      s.allowed_origins.includes(u.origin) &&
      !u.username &&
      !u.password &&
      !risky.test(decodeURIComponent(u.pathname)),
    "Unsafe route",
  );
  return u.origin + u.pathname.replace(/\/+$/, "") + "/";
}
function safe(raw, s, doc = false) {
  try {
    const u = new URL(raw, s.base_url);
    routeKey(raw, s);
    return (
      !doc ||
      (!u.search &&
        !u.hash &&
        (s.allowed_paths || [new URL(s.base_url).pathname]).includes(
          u.pathname,
        ))
    );
  } catch {
    return false;
  }
}
export function authorize(a, s) {
  const key = [a.op, a.selector, a.op === "press" ? a.value : null]
    .filter(Boolean)
    .join(" ");
  guard(s.allowed_actions?.includes(key) && !risky.test(key), "Action denied");
  return key;
}
async function act(p, a, s) {
  authorize(a, s);
  const l = a.selector ? p.locator(a.selector) : null;
  if (["click", "press", "select", "fill"].includes(a.op)) {
    const riskyControl = (el) =>
      [
        el.innerText,
        el.getAttribute("aria-label"),
        el.getAttribute("href"),
        el.closest("form") && el.type === "submit" ? "submit" : "",
      ].join(" ");
    const label = l ? await l.evaluate(riskyControl) : "";
    guard(!risky.test(label), "Dangerous control");
  }
  switch (a.op) {
    case "fill":
      return l.fill(a.value);
    case "select":
      return l.selectOption(a.value);
    case "click":
      return l.click();
    case "press":
      guard(
        [
          "Tab",
          "Shift+Tab",
          "Escape",
          "ArrowDown",
          "ArrowUp",
          "Space",
          "Enter",
        ].includes(a.value) &&
          (!["Enter", "Space"].includes(a.value) || l),
        "Key denied",
      );
      return l ? l.press(a.value) : p.keyboard.press(a.value);
    case "back":
      return p.goBack();
    case "forward":
      return p.goForward();
    case "reload":
      return p.reload();
    case "wait":
      return l.waitFor();
    case "offline":
    case "online":
      guard(s.test_environment, "Test only");
      return p.context().setOffline(a.op === "offline");
    default:
      throw Error("Unsupported action");
  }
}
async function measure(p, q, locale) {
  const l = p.locator(q.selector);
  const box = await l.boundingBox();
  guard(box, "No visible target");
  const metrics = await l.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      width: el.clientWidth,
      height: el.clientHeight,
      scrollWidth: el.scrollWidth,
      scrollHeight: el.scrollHeight,
      overflow: style.overflow,
      font: style.fontSize,
      lineHeight: style.lineHeight,
      foreground: style.color,
      background: style.backgroundColor,
      focused: el === document.activeElement,
    };
  });
  if (
    ["button", "link", "checkbox", "radio", "tab"].includes(
      await l.evaluate(
        (e) =>
          e.getAttribute("role") || { BUTTON: "button", A: "link" }[e.tagName],
      ),
    )
  ) {
    metrics.accessibleSnapshot = redact(
      (await l.ariaSnapshot()).split("\n")[0],
    ).slice(0, 150);
  }
  let actual;
  switch (q.kind) {
    case "fits":
      actual =
        metrics.scrollWidth <= metrics.width + 1 &&
        metrics.scrollHeight <= metrics.height + 1;
      break;
    case "text":
      actual = redact(await l.innerText());
      break;
    case "lang":
      actual = await l.getAttribute("lang");
      break;
    case "value":
      actual = redact(await l.inputValue());
      break;
    case "focus":
      actual = metrics.focused;
      break;
    case "contrast": {
      const data = await l.evaluate(async (el) => {
        const res = await window.axe.run(el, { runOnly: ["color-contrast"] });
        const node = res.violations[0]?.nodes[0];
        return {
          ok: res.passes.length > 0 && !node,
          ratio: node?.any[0]?.data?.contrastRatio,
          unknown: !node && !res.passes.length,
        };
      });
      guard(!data.unknown, "Manual contrast check needed");
      metrics.ratio = data.ratio;
      actual = data.ok;
      break;
    }
    case "visible":
      actual = await l.isVisible();
      break;
    case "enabled":
      actual = await l.isEnabled();
      break;
  }
  const expected =
    typeof q.expected === "object"
      ? q.expected?.[locale]
      : (q.expected ?? true);
  guard(expected !== undefined, "Missing expected value");
  const { width, height } = p.viewportSize();
  const x = Math.max(0, box.x),
    y = Math.max(0, box.y);
  const coords = [
    x,
    y,
    Math.min(width, box.x + box.width) - x,
    Math.min(height, box.y + box.height) - y,
  ];
  guard(coords[2] > 0 && coords[3] > 0, "Outside viewport");
  return {
    rule: q.rule,
    kind: q.kind,
    selector: q.selector,
    actual: String(actual),
    expected: String(expected),
    pass: actual === expected,
    box: coords,
    measurements: metrics,
  };
}
export async function browse(c, dir) {
  const unique = (items) => new Set(items).size === items.length;
  guard(
    unique(c.localization.locales) &&
      unique(c.scope.roles) &&
      unique(c.scope.viewports.map((v) => v.width + "x" + v.height)),
    "Duplicate coverage dimensions",
  );
  for (const j of c.journeys ?? []) {
    guard(unique(j.steps.map((step) => step.id)), "Duplicate step");
    for (const step of j.steps)
      guard(unique((step.checks ?? []).map((q) => q.rule)), "Duplicate check");
  }
  const s = c.scope,
    deadline = Date.now() + (s.max_duration_minutes ?? 30) * 60000;
  const rows = [],
    skips = [],
    routes = new Set(),
    queue = [],
    seen = new Set();
  const enqueue = (j) => {
    const url = new URL(j.path, s.base_url);
    if (!safe(url, s, true)) {
      skips.push("Blocked out-of-scope or unsafe path");
      return;
    }
    const k = routeKey(url, s);
    if (!routes.has(k) && routes.size >= (s.max_routes ?? 30)) {
      skips.push("Route budget reached");
      return;
    }
    if (seen.has(k + "|" + j.id)) return;
    routes.add(k);
    seen.add(k + "|" + j.id);
    queue.push(j);
  };
  for (const j of c.journeys ?? [
    { id: "visit", path: s.base_url, steps: [{ id: "view" }] },
  ])
    enqueue(j);
  const browser = await chromium.launch();
  const timer = setTimeout(
    () => browser.close().catch(() => {}),
    Math.max(1, deadline - Date.now()),
  );
  const browserVersion = browser.version();
  try {
    for (const j of queue)
      for (const role of s.roles)
        for (const locale of c.localization.locales)
          for (const viewport of s.viewports) {
            const url = new URL(j.path, s.base_url);
            const plan = j.steps.map((step) => ({
              journey: j.id,
              step: step.id,
              role,
              locale,
              viewport,
              route: redact(url.pathname),
              state: step.state || "normal",
              scale: s.scale ?? 1,
              status: "not tested",
              reason: "Earlier action blocked",
            }));
            rows.push(...plan);
            let ctx,
              current = plan[0];
            try {
              guard(Date.now() < deadline, "Duration limit");
              const identity = s.identities?.[role];
              guard(
                role === "guest" || (identity && process.env[identity]),
                "No test identity",
              );
              ctx = await browser.newContext({
                locale,
                viewport,
                deviceScaleFactor: s.scale ?? 1,
                serviceWorkers: "block",
                acceptDownloads: false,
                storageState: identity ? process.env[identity] : undefined,
              });
              ctx.setDefaultTimeout(4000);
              await ctx.routeWebSocket("**/*", (ws) => ws.close());
              await ctx.route("**/*", async (r) => {
                const req = r.request();
                if (
                  !["GET", "HEAD"].includes(req.method()) ||
                  !safe(req.url(), s, req.isNavigationRequest()) ||
                  req.redirectedFrom()
                )
                  return r.abort();
                try {
                  const response = await r.fetch({
                    maxRedirects: 0,
                    timeout: 8000,
                  });
                  if (response.status() >= 300 && response.status() < 400)
                    return r.abort();
                  return r.fulfill({ response });
                } catch {
                  return r.abort();
                }
              });
              const p = await ctx.newPage();
              ctx.on("page", (other) => {
                if (other !== p) other.close().catch(() => {});
              });
              const response = await p.goto(url.href, {
                waitUntil: "domcontentloaded",
                timeout: 10000,
              });
              guard(
                response?.ok() && safe(p.url(), s, true),
                "Navigation failed",
              );
              const history = ["Open " + redact(url.pathname)];
              let budget = s.max_actions_per_journey ?? 20;
              async function actions(list = []) {
                for (const a of list) {
                  guard(--budget >= 0, "Action limit");
                  await act(p, a, s);
                  history.push(
                    authorize(a, s) +
                      (a.op === "fill" || a.op === "select"
                        ? " " + redact(a.value)
                        : ""),
                  );
                  guard(safe(p.url(), s, true), "Outside scope");
                }
              }
              await actions(j.preconditions);
              for (const [index, step] of j.steps.entries()) {
                current = plan[index];
                await actions(step.actions);
                await p.evaluate(() => document.fonts.ready);
                guard(safe(p.url(), s, true), "Outside scope");
                current.route = redact(new URL(p.url()).pathname);
                current.steps = [...history];
                current.signals = localeSignals(
                  (await p.locator("html").getAttribute("lang")) || "",
                  await p.locator("body").innerText(),
                );
                current.loadMs = await p.evaluate(
                  () => performance.getEntriesByType("navigation")[0]?.duration,
                );
                if (s.axe || step.checks?.some((q) => q.kind === "contrast")) {
                  try {
                    if (!(await p.evaluate(() => !!window.axe)))
                      await p.addScriptTag({
                        path: require.resolve("axe-core/axe.min.js"),
                      });
                    if (s.axe && index === 0)
                      current.axe = await p.evaluate(async () =>
                        (await window.axe.run()).violations.map((v) => ({
                          id: v.id,
                          count: v.nodes.length,
                        })),
                      );
                  } catch {
                    current.axe = "unavailable";
                  }
                }
                current.checks = [];
                for (const q of step.checks ?? []) {
                  if (q.locales && !q.locales.includes(locale)) continue;
                  try {
                    current.checks.push(await measure(p, q, locale));
                  } catch {
                    current.checks.push({
                      rule: q.rule,
                      reason: "Target missing, offscreen or inconclusive",
                    });
                  }
                }
                const masks = [
                  "input[type=password]",
                  "[data-sensitive]",
                  ...(s.mask ?? []),
                ].map((sel) => p.locator(sel));
                const data = await p.screenshot({
                  mask: masks,
                  animations: "disabled",
                  timeout: 5000,
                });
                current.original =
                  "screenshots/original/" +
                  String(rows.indexOf(current) + 1).padStart(4, "0") +
                  ".png";
                fs.writeFileSync(path.join(dir, current.original), data);
                current.hash = hash(data);
                current.timestamp = now();
                current.redaction =
                  "Password, data-sensitive and configured selectors masked. Inspect before export.";
                const results = current.checks;
                current.status = results.some((x) => x.pass === false)
                  ? "fail"
                  : !results.length || results.some((x) => x.reason)
                    ? "partial"
                    : "pass";
                current.reason = results.length
                  ? results
                      .filter((x) => x.reason)
                      .map((x) => x.reason)
                      .join(", ")
                  : "Capture only";
                if (
                  index === 0 &&
                  current.signals.lang.toLowerCase().split("-")[0] !==
                    locale.toLowerCase().split("-")[0]
                ) {
                  current.reason +=
                    " Check starting language against document metadata.";
                  if (current.status === "pass") current.status = "partial";
                }
                if (s.discover) {
                  const links = await p
                    .locator("a[href]")
                    .evaluateAll((es) => es.slice(0, 100).map((e) => e.href));
                  for (const link of links) {
                    if (!safe(link, s, true)) {
                      skips.push("Excluded link");
                      continue;
                    }
                    if (!routes.has(routeKey(link, s)))
                      enqueue({
                        path: link,
                        id: "visit",
                        steps: [{ id: "view" }],
                      });
                  }
                }
              }
              await actions(j.cleanup);
            } catch (e) {
              const reason = [
                "Duration limit",
                "No test identity",
                "Action limit",
                "Action denied",
                "Dangerous control",
                "Key denied",
                "Navigation failed",
                "Outside scope",
              ].includes(e.message)
                ? e.message
                : "Browser or action failed";
              if (!current.original) current.reason = reason;
              else skips.push(reason);
            } finally {
              await ctx?.close().catch(() => {});
            }
          }
  } finally {
    clearTimeout(timer);
    await browser.close();
  }
  return { rows, skips, browserVersion };
}
