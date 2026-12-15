# Verification

Original run 2026-12-14T16-32-06-831Z-43019c37 • New build fixture-v2

## UX-002 — not fixed

en • 360 • guest • start • pass • Balance ৳100 • expected • Balance ৳100 [Before](screenshots/original/0001.png) [After](screenshots/after-fix/0001.png)

en • 1280 • guest • start • pass • Balance ৳100 • expected • Balance ৳100 [Before](screenshots/original/0010.png) [After](screenshots/after-fix/0010.png)

bn-BD • 360 • guest • start • fail • wallet.balance.label • expected • ব্যালেন্স ৳১০০ [Before](screenshots/original/0019.png) [After](screenshots/after-fix/0019.png)

bn-BD • 1280 • guest • start • fail • wallet.balance.label • expected • ব্যালেন্স ৳১০০ [Before](screenshots/original/0028.png) [After](screenshots/after-fix/0028.png)

## UX-003 — fixed

en • 360 • guest • switch • pass • 50 • expected • 50 [Before](screenshots/original/0005.png) [After](screenshots/after-fix/0005.png)

en • 1280 • guest • switch • pass • 50 • expected • 50 [Before](screenshots/original/0014.png) [After](screenshots/after-fix/0014.png)

bn-BD • 360 • guest • switch • pass • 50 • expected • 50 [Before](screenshots/original/0023.png) [After](screenshots/after-fix/0023.png)

bn-BD • 1280 • guest • switch • pass • 50 • expected • 50 [Before](screenshots/original/0032.png) [After](screenshots/after-fix/0032.png)

## UX-006 — not fixed

en • 360 • guest • keyboard • fail • false • expected • true [Before](screenshots/original/0002.png) [After](screenshots/after-fix/0002.png)

en • 1280 • guest • keyboard • fail • false • expected • true [Before](screenshots/original/0011.png) [After](screenshots/after-fix/0011.png)

bn-BD • 360 • guest • keyboard • fail • false • expected • true [Before](screenshots/original/0020.png) [After](screenshots/after-fix/0020.png)

bn-BD • 1280 • guest • keyboard • fail • false • expected • true [Before](screenshots/original/0029.png) [After](screenshots/after-fix/0029.png)

## UX-L10N-004 — fixed

en • 360 • guest • digits • pass • Draft ready • expected • Draft ready [Before](screenshots/original/0003.png) [After](screenshots/after-fix/0003.png)

en • 1280 • guest • digits • pass • Draft ready • expected • Draft ready [Before](screenshots/original/0012.png) [After](screenshots/after-fix/0012.png)

bn-BD • 360 • guest • digits • pass • খসড়া প্রস্তুত • expected • খসড়া প্রস্তুত [Before](screenshots/original/0021.png) [After](screenshots/after-fix/0021.png)

bn-BD • 1280 • guest • digits • pass • খসড়া প্রস্তুত • expected • খসড়া প্রস্তুত [Before](screenshots/original/0030.png) [After](screenshots/after-fix/0030.png)

## UX-001 — not fixed

en • 360 • guest • start • pass • true • expected • true [Before](screenshots/original/0001.png) [After](screenshots/after-fix/0001.png)

en • 1280 • guest • start • pass • true • expected • true [Before](screenshots/original/0010.png) [After](screenshots/after-fix/0010.png)

bn-BD • 360 • guest • start • fail • false • expected • true [Before](screenshots/original/0019.png) [After](screenshots/after-fix/0019.png)

bn-BD • 1280 • guest • start • fail • false • expected • true [Before](screenshots/original/0028.png) [After](screenshots/after-fix/0028.png)

## UX-005 — not fixed

en • 360 • guest • shortfall • pass • Insufficient balance • expected • Insufficient balance [Before](screenshots/original/0004.png) [After](screenshots/after-fix/0004.png)

en • 1280 • guest • shortfall • pass • Insufficient balance • expected • Insufficient balance [Before](screenshots/original/0013.png) [After](screenshots/after-fix/0013.png)

bn-BD • 360 • guest • shortfall • fail • অপর্যাপ্ত ভারসাম্য • expected • আপনার অ্যাকাউন্টে পর্যাপ্ত টাকা নেই। [Before](screenshots/original/0022.png) [After](screenshots/after-fix/0022.png)

bn-BD • 1280 • guest • shortfall • fail • অপর্যাপ্ত ভারসাম্য • expected • আপনার অ্যাকাউন্টে পর্যাপ্ত টাকা নেই। [Before](screenshots/original/0031.png) [After](screenshots/after-fix/0031.png)

## UX-007 — not fixed

en • 360 • guest • start • fail • false • expected • true [Before](screenshots/original/0001.png) [After](screenshots/after-fix/0001.png)

en • 1280 • guest • start • fail • false • expected • true [Before](screenshots/original/0010.png) [After](screenshots/after-fix/0010.png)

bn-BD • 360 • guest • start • fail • false • expected • true [Before](screenshots/original/0019.png) [After](screenshots/after-fix/0019.png)

bn-BD • 1280 • guest • start • fail • false • expected • true [Before](screenshots/original/0028.png) [After](screenshots/after-fix/0028.png)

Only matched checks covered. Inspect unmatched states, visual changes, axe and assistive technology manually.