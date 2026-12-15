# Usability audit

Run 2026-12-14T16-32-06-831Z-43019c37 • Build fixture-v1 • 2026-12-14T16:32:24.569Z

live interactive • Bilingual test wallet users • en, bn-BD • wallet-100

Bounded sample. No user study, field timing or conformance claim.

7 findings across 36 of 36 planned captures. S4 × 0 · S3 × 4 · S2 × 3 · S1 × 0 · S0 × 0

## Priority order

UX-002 • S3 • Balance key exposed • open

UX-003 • S3 • Switch clears amount • open

UX-006 • S3 • Tab skips Help • open

UX-L10N-004 • S3 • Bangla digits rejected • open

UX-001 • S2 • Bangla heading clipped • open

UX-005 • S2 • Balance translated as equilibrium • open

UX-007 • S2 • Low contrast hint • open

## Scope and methods

WCAG 2.2 AA • Chromium 160.0.8195.19 • node v24.21.0 • playwright 1.66.0 • axe 4.14.1

360×800, 1280×900 • Limits of 30 routes, 20 actions per journey and 30 minutes

## Strengths

Visible language choices use native labels. The preview is separate from any actual transfer.

## Cognitive walkthrough

Preview • Goal is to check a draft. A labeled amount input and Preview button signal the next step. Local digits lead to an error instead of progress. Comprehension needs user testing.

Switch • Native labels identify the destination language. Recheck the draft and language after switching and reload. Retyping is a risk for users who rely on memory.

## UX-002 · Balance key exposed

S3 • Dimension 4 • copy • measured • high confidence • open

OBSERVATION — Balance key exposed

EXPECTED — Resolve the localized balance with the same amount.

IMPACT — A resource identifier hides the available amount, forcing users to guess.

REACH — unknown

RECOVERY — Check balance elsewhere

PRIORITY — Before release

SOURCE — tests/fixtures/index.html \#key

RATIONALE — A resource identifier hides the available amount, forcing users to guess. Resolve the localized balance with the same amount.

ALTERNATIVE — Preserve the current interaction where it meets the same requirement.

REMEDIATION — Resolve the localized balance with the same amount.

CONSTRAINTS — Synthetic preview only. Preserve amount, locale choice and permissions.

ACCEPTANCE — Resolve the localized balance with the same amount. Meet required result below on mobile and desktop.

TESTS — Replay start in both languages and inspect the matched screenshots.

REVIEW — Pending approval

Dependencies — none

[Nielsen · 2 Real world](https://www.nngroup.com/articles/ten-usability-heuristics/)

### bn-BD · guest · / · preview/start · normal · 360×800

Open /

Observed wallet.balance.label • Required ব্যালেন্স ৳১০০

Callout 10 • 16, 113.890625, 328, 27.890625 • width 328 · height 28 · scrollWidth 328 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0019.png)

![UX-002 callout 10 — Balance key exposed](screenshots/annotated/UX-002-10.png)

[Matched locale screenshots/original/0001.png](screenshots/original/0001.png)

### bn-BD · guest · / · preview/start · normal · 1280×900

Open /

Observed wallet.balance.label • Required ব্যালেন্স ৳১০০

Callout 17 • 380, 113.890625, 520, 27.890625 • width 520 · height 28 · scrollWidth 520 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0028.png)

![UX-002 callout 17 — Balance key exposed](screenshots/annotated/UX-002-17.png)

[Matched locale screenshots/original/0010.png](screenshots/original/0010.png)

## UX-003 · Switch clears amount

S3 • Dimension 9 • behavior • measured • high confidence • open

OBSERVATION — Switch clears amount

EXPECTED — Preserve the draft string when rendering the other locale.

IMPACT — Switching language forces users to recall and retype the amount.

REACH — unknown

RECOVERY — Retype amount

PRIORITY — Before release

SOURCE — tests/fixtures/index.html \#amount

RATIONALE — Switching language forces users to recall and retype the amount. Preserve the draft string when rendering the other locale.

ALTERNATIVE — Preserve the current interaction where it meets the same requirement.

REMEDIATION — Preserve the draft string when rendering the other locale.

CONSTRAINTS — Synthetic preview only. Preserve amount, locale choice and permissions.

ACCEPTANCE — Preserve the draft string when rendering the other locale. Meet required result below on mobile and desktop.

TESTS — Replay switch in both languages and inspect the matched screenshots.

REVIEW — Pending approval

Dependencies — none

[Golden · 8 Memory load](https://www.cs.umd.edu/users/ben/goldenrules.html)

### en · guest · / · preview/switch · normal · 360×800

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview → fill \#amount 150 → click \#preview → fill \#amount 50 → click \#switch

Observed \(empty\) • Required 50

Callout 4 • 16, 181.671875, 286, 43.890625 • width 260 · height 42 · scrollWidth 260 · scrollHeight 42 · overflow clip · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgb\(255, 255, 255\) · focused false

[Original en](screenshots/original/0005.png)

![UX-003 callout 4 — Switch clears amount](screenshots/annotated/UX-003-4.png)

[Matched locale screenshots/original/0023.png](screenshots/original/0023.png)

### en · guest · / · preview/switch · normal · 1280×900

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview → fill \#amount 150 → click \#preview → fill \#amount 50 → click \#switch

Observed \(empty\) • Required 50

Callout 8 • 380, 181.671875, 286, 43.890625 • width 260 · height 42 · scrollWidth 260 · scrollHeight 42 · overflow clip · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgb\(255, 255, 255\) · focused false

[Original en](screenshots/original/0014.png)

![UX-003 callout 8 — Switch clears amount](screenshots/annotated/UX-003-8.png)

[Matched locale screenshots/original/0032.png](screenshots/original/0032.png)

### bn-BD · guest · / · preview/switch · normal · 360×800

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview → fill \#amount 150 → click \#preview → fill \#amount 50 → click \#switch

Observed \(empty\) • Required 50

Callout 15 • 16, 200.859375, 286, 43.890625 • width 260 · height 42 · scrollWidth 260 · scrollHeight 42 · overflow clip · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgb\(255, 255, 255\) · focused false

[Original bn-BD](screenshots/original/0023.png)

![UX-003 callout 15 — Switch clears amount](screenshots/annotated/UX-003-15.png)

[Matched locale screenshots/original/0005.png](screenshots/original/0005.png)

### bn-BD · guest · / · preview/switch · normal · 1280×900

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview → fill \#amount 150 → click \#preview → fill \#amount 50 → click \#switch

Observed \(empty\) • Required 50

Callout 22 • 380, 200.859375, 286, 43.890625 • width 260 · height 42 · scrollWidth 260 · scrollHeight 42 · overflow clip · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgb\(255, 255, 255\) · focused false

[Original bn-BD](screenshots/original/0032.png)

![UX-003 callout 22 — Switch clears amount](screenshots/annotated/UX-003-22.png)

[Matched locale screenshots/original/0014.png](screenshots/original/0014.png)

## UX-006 · Tab skips Help

S3 • Dimension 2 • behavior • measured • high confidence • open

OBSERVATION — Tab skips Help

EXPECTED — Use a native button and check dialog focus and return.

IMPACT — The pointer-only help trigger leaves keyboard users without this action.

REACH — unknown

RECOVERY — Use a pointer if available

PRIORITY — Before release

SOURCE — tests/fixtures/index.html \#help

RATIONALE — The pointer-only help trigger leaves keyboard users without this action. Use a native button and check dialog focus and return.

ALTERNATIVE — Preserve the current interaction where it meets the same requirement.

REMEDIATION — Use a native button and check dialog focus and return.

CONSTRAINTS — Synthetic preview only. Preserve amount, locale choice and permissions.

ACCEPTANCE — Use a native button and check dialog focus and return. Meet required result below on mobile and desktop.

TESTS — Replay keyboard in both languages and inspect the matched screenshots.

REVIEW — Pending approval

Dependencies — none

[WCAG · 2.1.1 Keyboard](https://www.w3.org/TR/WCAG22/)

### en · guest · / · preview/keyboard · normal · 360×800

Open / → press \#preview Tab

Observed false • Required true

Callout 2 • 112.171875, 305.640625, 39.21875, 24 • width 0 · height 0 · scrollWidth 0 · scrollHeight 0 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original en](screenshots/original/0002.png)

![UX-006 callout 2 — Tab skips Help](screenshots/annotated/UX-006-2.png)

[Matched locale screenshots/original/0020.png](screenshots/original/0020.png)

### en · guest · / · preview/keyboard · normal · 1280×900

Open / → press \#preview Tab

Observed false • Required true

Callout 6 • 476.171875, 305.640625, 39.21875, 24 • width 0 · height 0 · scrollWidth 0 · scrollHeight 0 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original en](screenshots/original/0011.png)

![UX-006 callout 6 — Tab skips Help](screenshots/annotated/UX-006-6.png)

[Matched locale screenshots/original/0029.png](screenshots/original/0029.png)

### bn-BD · guest · / · preview/keyboard · normal · 360×800

Open / → press \#preview Tab

Observed false • Required true

Callout 12 • 131.09375, 286.453125, 39.21875, 24 • width 0 · height 0 · scrollWidth 0 · scrollHeight 0 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0020.png)

![UX-006 callout 12 — Tab skips Help](screenshots/annotated/UX-006-12.png)

[Matched locale screenshots/original/0002.png](screenshots/original/0002.png)

### bn-BD · guest · / · preview/keyboard · normal · 1280×900

Open / → press \#preview Tab

Observed false • Required true

Callout 19 • 495.09375, 286.453125, 39.21875, 24 • width 0 · height 0 · scrollWidth 0 · scrollHeight 0 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0029.png)

![UX-006 callout 19 — Tab skips Help](screenshots/annotated/UX-006-19.png)

[Matched locale screenshots/original/0011.png](screenshots/original/0011.png)

## UX-L10N-004 · Bangla digits rejected

S3 • Dimension 12 • behavior • measured • high confidence • open

OBSERVATION — Bangla digits rejected

EXPECTED — Map Bengali digits to ASCII before the existing validation in this test wallet.

IMPACT — Supported local digits produce an avoidable validation error.

REACH — unknown

RECOVERY — Use ASCII digits

PRIORITY — Before release

SOURCE — tests/fixtures/index.html \#result

RATIONALE — Supported local digits produce an avoidable validation error. Map Bengali digits to ASCII before the existing validation in this test wallet.

ALTERNATIVE — Preserve the current interaction where it meets the same requirement.

REMEDIATION — Map Bengali digits to ASCII before the existing validation in this test wallet.

CONSTRAINTS — Synthetic preview only. Preserve amount, locale choice and permissions.

ACCEPTANCE — Map Bengali digits to ASCII before the existing validation in this test wallet. Meet required result below on mobile and desktop.

TESTS — Replay digits in both languages and inspect the matched screenshots.

REVIEW — Pending approval

Dependencies — none

[Golden · 5 Error prevention](https://www.cs.umd.edu/users/ben/goldenrules.html)

### en · guest · / · preview/digits · normal · 360×800

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview

Observed Enter digits • Required Draft ready

Callout 3 • 16, 352.53125, 328, 27.890625 • width 328 · height 28 · scrollWidth 328 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(142, 23, 49\) · background rgba\(0, 0, 0, 0\) · focused false

[Original en](screenshots/original/0003.png)

![UX-L10N-004 callout 3 — Bangla digits rejected](screenshots/annotated/UX-L10N-004-3.png)

[Matched locale screenshots/original/0021.png](screenshots/original/0021.png)

### en · guest · / · preview/digits · normal · 1280×900

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview

Observed Enter digits • Required Draft ready

Callout 7 • 380, 352.53125, 520, 27.890625 • width 520 · height 28 · scrollWidth 520 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(142, 23, 49\) · background rgba\(0, 0, 0, 0\) · focused false

[Original en](screenshots/original/0012.png)

![UX-L10N-004 callout 7 — Bangla digits rejected](screenshots/annotated/UX-L10N-004-7.png)

[Matched locale screenshots/original/0030.png](screenshots/original/0030.png)

### bn-BD · guest · / · preview/digits · normal · 360×800

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview

Observed সঠিক সংখ্যা লিখুন • Required খসড়া প্রস্তুত

Callout 13 • 16, 333.34375, 328, 27.890625 • width 328 · height 28 · scrollWidth 328 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(142, 23, 49\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0021.png)

![UX-L10N-004 callout 13 — Bangla digits rejected](screenshots/annotated/UX-L10N-004-13.png)

[Matched locale screenshots/original/0003.png](screenshots/original/0003.png)

### bn-BD · guest · / · preview/digits · normal · 1280×900

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview

Observed সঠিক সংখ্যা লিখুন • Required খসড়া প্রস্তুত

Callout 20 • 380, 333.34375, 520, 27.890625 • width 520 · height 28 · scrollWidth 520 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(142, 23, 49\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0030.png)

![UX-L10N-004 callout 20 — Bangla digits rejected](screenshots/annotated/UX-L10N-004-20.png)

[Matched locale screenshots/original/0012.png](screenshots/original/0012.png)

## UX-001 · Bangla heading clipped

S2 • Dimension 6 • layout • measured • high confidence • open

OBSERVATION — Bangla heading clipped

EXPECTED — Let the heading wrap at its natural height.

IMPACT — The fixed height hides the review instruction and parts of glyphs.

REACH — unknown

RECOVERY — Resize or infer hidden text

PRIORITY — Next iteration

SOURCE — tests/fixtures/index.html \#title

RATIONALE — The fixed height hides the review instruction and parts of glyphs. Let the heading wrap at its natural height.

ALTERNATIVE — Preserve the current interaction where it meets the same requirement.

REMEDIATION — Let the heading wrap at its natural height.

CONSTRAINTS — Synthetic preview only. Preserve amount, locale choice and permissions.

ACCEPTANCE — Let the heading wrap at its natural height. Meet required result below on mobile and desktop.

TESTS — Replay start in both languages and inspect the matched screenshots.

REVIEW — Pending approval

Dependencies — none

[Bengali · 8.4 Baselines, line height, etc.](https://www.w3.org/TR/beng-lreq/)

### bn-BD · guest · / · preview/start · normal · 360×800

Open /

Observed false • Required true

Callout 9 • 16, 83.890625, 328, 18 • width 328 · height 18 · scrollWidth 328 · scrollHeight 74 · overflow hidden · font 24px · lineHeight 37.2px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0019.png)

![UX-001 callout 9 — Bangla heading clipped](screenshots/annotated/UX-001-9.png)

[Matched locale screenshots/original/0001.png](screenshots/original/0001.png)

### bn-BD · guest · / · preview/start · normal · 1280×900

Open /

Observed false • Required true

Callout 16 • 380, 83.890625, 520, 18 • width 520 · height 18 · scrollWidth 520 · scrollHeight 74 · overflow hidden · font 24px · lineHeight 37.2px · foreground rgb\(16, 39, 57\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0028.png)

![UX-001 callout 16 — Bangla heading clipped](screenshots/annotated/UX-001-16.png)

[Matched locale screenshots/original/0010.png](screenshots/original/0010.png)

## UX-005 · Balance translated as equilibrium

S2 • Dimension 4 • copy • measured • medium confidence • open

OBSERVATION — Balance translated as equilibrium

EXPECTED — Describe the shortfall using account terminology.

IMPACT — The warning may obscure why the amount is too high.

REACH — unknown

RECOVERY — Ask for clarification

PRIORITY — Next iteration

SOURCE — tests/fixtures/index.html \#result

RATIONALE — The warning may obscure why the amount is too high. Describe the shortfall using account terminology.

ALTERNATIVE — Other locally understood wording may work.

REMEDIATION — Describe the shortfall using account terminology.

CONSTRAINTS — Synthetic preview only. Preserve amount, locale choice and permissions.

ACCEPTANCE — Describe the shortfall using account terminology. Meet required result below on mobile and desktop.

TESTS — Replay shortfall in both languages and inspect the matched screenshots.

REVIEW — Native-speaker review required before changing copy.

Dependencies — none

[Nielsen · 9 Recovery](https://www.nngroup.com/articles/ten-usability-heuristics/)

### bn-BD · guest · / · preview/shortfall · normal · 360×800

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview → fill \#amount 150 → click \#preview

Observed অপর্যাপ্ত ভারসাম্য • Required আপনার অ্যাকাউন্টে পর্যাপ্ত টাকা নেই।

Callout 14 • 16, 333.34375, 328, 27.890625 • width 328 · height 28 · scrollWidth 328 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(142, 23, 49\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0022.png)

![UX-005 callout 14 — Balance translated as equilibrium](screenshots/annotated/UX-005-14.png)

[Matched locale screenshots/original/0004.png](screenshots/original/0004.png)

### bn-BD · guest · / · preview/shortfall · normal · 1280×900

Open / → press \#preview Tab → fill \#amount ৫০ → click \#preview → fill \#amount 150 → click \#preview

Observed অপর্যাপ্ত ভারসাম্য • Required আপনার অ্যাকাউন্টে পর্যাপ্ত টাকা নেই।

Callout 21 • 380, 333.34375, 520, 27.890625 • width 520 · height 28 · scrollWidth 520 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(142, 23, 49\) · background rgba\(0, 0, 0, 0\) · focused false

[Original bn-BD](screenshots/original/0031.png)

![UX-005 callout 21 — Balance translated as equilibrium](screenshots/annotated/UX-005-21.png)

[Matched locale screenshots/original/0013.png](screenshots/original/0013.png)

## UX-007 · Low contrast hint

S2 • Dimension 2 • layout • measured • high confidence • open

OBSERVATION — Low contrast hint

EXPECTED — Use a token meeting 4.5 to 1 for this normal text.

IMPACT — Small gray text on white makes the code hint difficult to distinguish.

REACH — unknown

RECOVERY — Requires increased contrast

PRIORITY — Next iteration

SOURCE — tests/fixtures/index.html \#hint

RATIONALE — Small gray text on white makes the code hint difficult to distinguish. Use a token meeting 4.5 to 1 for this normal text.

ALTERNATIVE — Preserve the current interaction where it meets the same requirement.

REMEDIATION — Use a token meeting 4.5 to 1 for this normal text.

CONSTRAINTS — Synthetic preview only. Preserve amount, locale choice and permissions.

ACCEPTANCE — Use a token meeting 4.5 to 1 for this normal text. Meet required result below on mobile and desktop.

TESTS — Replay start in both languages and inspect the matched screenshots.

REVIEW — Pending approval

Dependencies — none

[WCAG · 1.4.3 Contrast \(Minimum\)](https://www.w3.org/TR/WCAG22/)

### en · guest · / · preview/start · normal · 360×800

Open /

Observed false • Required true

Callout 1 • 16, 256.75, 328, 27.890625 • width 328 · height 28 · scrollWidth 328 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(170, 170, 170\) · background rgb\(255, 255, 255\) · focused false · ratio 2.32

[Original en](screenshots/original/0001.png)

![UX-007 callout 1 — Low contrast hint](screenshots/annotated/UX-007-1.png)

[Matched locale screenshots/original/0019.png](screenshots/original/0019.png)

### en · guest · / · preview/start · normal · 1280×900

Open /

Observed false • Required true

Callout 5 • 380, 256.75, 520, 27.890625 • width 520 · height 28 · scrollWidth 520 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(170, 170, 170\) · background rgb\(255, 255, 255\) · focused false · ratio 2.32

[Original en](screenshots/original/0010.png)

![UX-007 callout 5 — Low contrast hint](screenshots/annotated/UX-007-5.png)

[Matched locale screenshots/original/0028.png](screenshots/original/0028.png)

### bn-BD · guest · / · preview/start · normal · 360×800

Open /

Observed false • Required true

Callout 11 • 16, 237.5625, 328, 27.890625 • width 328 · height 28 · scrollWidth 328 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(170, 170, 170\) · background rgb\(255, 255, 255\) · focused false · ratio 2.32

[Original bn-BD](screenshots/original/0019.png)

![UX-007 callout 11 — Low contrast hint](screenshots/annotated/UX-007-11.png)

[Matched locale screenshots/original/0001.png](screenshots/original/0001.png)

### bn-BD · guest · / · preview/start · normal · 1280×900

Open /

Observed false • Required true

Callout 18 • 380, 237.5625, 520, 27.890625 • width 520 · height 28 · scrollWidth 520 · scrollHeight 28 · overflow visible · font 18px · lineHeight 27.9px · foreground rgb\(170, 170, 170\) · background rgb\(255, 255, 255\) · focused false · ratio 2.32

[Original bn-BD](screenshots/original/0028.png)

![UX-007 callout 18 — Low contrast hint](screenshots/annotated/UX-007-18.png)

[Matched locale screenshots/original/0010.png](screenshots/original/0010.png)

## Parity and coverage

One planned journey step per route, role, viewport and locale. Exercised means image captured. Pass covers declared assertions only. Partial includes unchecked captures.

preview · start · guest · 360 · 800 · / · normal — en fail / bn-BD fail

preview · keyboard · guest · 360 · 800 · / · normal — en fail / bn-BD fail

preview · digits · guest · 360 · 800 · / · normal — en fail / bn-BD fail

preview · shortfall · guest · 360 · 800 · / · normal — en pass / bn-BD fail

preview · switch · guest · 360 · 800 · / · normal — en fail / bn-BD fail

preview · persist · guest · 360 · 800 · / · normal — en pass / bn-BD pass

preview · loading · guest · 360 · 800 · / · simulated loading — en pass / bn-BD pass

preview · empty · guest · 360 · 800 · / · simulated empty — en pass / bn-BD pass

preview · error · guest · 360 · 800 · / · simulated error — en pass / bn-BD pass

preview · start · guest · 1280 · 900 · / · normal — en fail / bn-BD fail

preview · keyboard · guest · 1280 · 900 · / · normal — en fail / bn-BD fail

preview · digits · guest · 1280 · 900 · / · normal — en fail / bn-BD fail

preview · shortfall · guest · 1280 · 900 · / · normal — en pass / bn-BD fail

preview · switch · guest · 1280 · 900 · / · normal — en fail / bn-BD fail

preview · persist · guest · 1280 · 900 · / · normal — en pass / bn-BD pass

preview · loading · guest · 1280 · 900 · / · simulated loading — en pass / bn-BD pass

preview · empty · guest · 1280 · 900 · / · simulated empty — en pass / bn-BD pass

preview · error · guest · 1280 · 900 · / · simulated error — en pass / bn-BD pass

Excluded link

## Accessibility

Reviewed findings — UX-006, UX-007. Check axe candidates in coverage.json manually.

## Human review queue

UX-002 — Pending approval

UX-003 — Pending approval

UX-006 — Pending approval

UX-L10N-004 — Pending approval

UX-001 — Pending approval

UX-005 — Native-speaker review required before changing copy.

UX-007 — Pending approval

