# Test results and known limits

## Automated acceptance tests – `npm test` (30 Oct 2026, Node 24.20.0)
| Test | Checks | Result |
|---|---|---|
| AT-01 | Each SO item auto-creates a WO with a system WO number | ✔ |
| AT-02 | B2B RO numbers; auto `001`; duplicates per customer refused | ✔ |
| AT-03 | Technician stage needs a technician of the same branch | ✔ |
| AT-04 | Pending collection queues a WhatsApp message to the demo sink | ✔ |
| AT-05 | One IV across SOs; zero-value cancelled line "return as requested"; GST 9% | ✔ |
| AT-06 | Only closed WOs of one customer/branch, once, with shipping date | ✔ |
| AT-07 | Invoiced WOs locked except location/notes | ✔ |
| AT-08 | MYR/SST 8% and THB/VAT 7%; payment term due dates | ✔ |
| AT-09 | Payments, over-payment refused, void by Super Admin only when unpaid | ✔ |
| AT-10 | Ops scoped to own branch (read and write); Super Admin sees all | ✔ |
| AT-11 | Time logs in minutes; future dates refused; YoY totals | ✔ |
| AT-12 | Leave apply / approve by Super Admin only / overlap / balance | ✔ |
| AT-13 | Nothing deleted; SO cancel → zero-value WOs; reopen Super Admin only | ✔ |
| AT-14 | History and audit trail written on change | ✔ |
| AT-15 | HTTP: 401 without user, scoped state, no path traversal | ✔ |
| AT-17 | Group invoice over unpaid IVs of one customer; payment applied earliest due first and updates the IVs; grouped IVs not paid alone; void (Super Admin, no payments) releases them | ✔ |
| AT-16 | Bulk set stage: ticked WOs move together; skip those already there; one closed WO blocks the batch; reason for Cancelled; other branch refused | ✔ |
| AT-18 | Sage CRM exports (CSV and report HTML) import into Singapore; other branches untouched; invented SG records replaced; admin users not taken as technicians; stages, bespoke product code and urgent mapped | ✔ |
| AT-19 | Sage CRM `--from` keeps recent and still-open WOs together with the whole SOs and invoices around them; customers with only old closed WOs left out | ✔ |
| AT-20 | Sage CRM invoice Status and Balance read from the lines report (void takes no payment and does not lock its WOs; a balance becomes a part payment); a *Status* beside a *Stage* column is ignored; RO numbering continues past the imported numbers | ✔ |

20 / 20 passed (24 Nov 2026, Node 24.16.0). AT-02 also covers an automatic RO number skipping one the customer already uses.

## Browser checks (30 Oct 2026, 1280 × 800, built-in browser)
- **Grace Lim (Super Admin):** dashboard; WO search with status segment and filters; opened WO26000028; Edit (F5) → changed location → Save → History entry; ▶ QC stage move; staff → leave tab with approve/reject; invoice GIV print with zero-value line; bilingual WO print; light theme.
- **Daniel Tan (Ops SG):** only SG records visible; F4 new SO → Add item dialog with glossary price suggestion and live GST → WO created; Items tab grid with KPIs; Billing → tick → IV issued (due date 30 days) → invoice opened read-only with 🔒 note; Void disabled.
- **Nurul Aina (Ops MY):** scripted sweep opened every screen and every record tab: no script errors.
- Found and fixed during the check: Search tab replaced by Main Info; branch filter built before data loaded; the due-date preview in the invoice dialog was one day early (UTC); nav overflowed at 1280 px (set-up links merged into **Set-up**).

## Browser checks – v0.1.1 brand theme (30 Oct 2026, 1280 × 800)
- Dashboard, Work Order Main Info, Sales Order (dark variant) and the GIV printout checked. The monogram and wordmark render, the nav fits at 1280 px, and blue/green field coding is readable in both themes.

## Browser checks – v0.2.0 continuous Add item (2 Nov 2026)
- SO-SG-2025-0001: two items added in a row from the toolbar **+ Add item**, one more from the Items / Work Orders tab. The dialog stayed open each time, listed the new WO numbers, cleared the item fields, kept est. completion and location, refocused RO no.; the Items grid behind went from 5 to 6 rows live; **Done** closed it. Demo data reseeded afterwards.

## Browser checks – v0.3.0 Work Orders search (2 Nov 2026, 1280 × 800)
- Grace Lim: All shows all 40 WOs grouped in stage order with counts matching the chips; **Complete** chip jumps inside the grid and the chips stay visible; Show 25 → page 1 of 2, **Cancelled** chip moves to page 2 ("Complete (continued)"); Stage = Technician → only 4 rows, other chips disabled; **All** clears the stage; dashboard pipeline link opens WO search with the Stage filter set; Sales Orders status chips still filter. No script errors.

## Browser checks – v0.4.0 bulk Set stage (2 Nov 2026, 1280 × 800)
- Grace Lim: ticked the *Logged in* group (4 SG WOs) → Set stage… → Technician + Ong Ah Seng → "4 moved to Technician", History shows the assignment, ticks cleared. Ticked 2 QC (MY + SG) + 1 Complete → dialog lists the Complete WO to untick and refuses a technician across branches; Update disabled. Same-stage choice shows "already there – skipped". No script errors. Demo data restored afterwards.

## Browser checks – v0.5.0 invoicing correction (2 Nov 2026, 1280 × 800)
- Grace Lim: nav has Invoices + Group Invoices, no Billing (`#/billing` falls back to the dashboard). Invoices → F4 → customer list shows only customers with completed work (Luxe Again 1, Preloved 2) → Luxe → its WO listed with live totals and due date → **IV-SG-2026-0005** issued as a single IV. Group Invoices → New → Marina Grand → 2 outstanding invoices (one partially paid) → **GIV-SG-2026-0002** → payment SGD 100 with allocation preview → first IV Paid, second Partially paid, both payments referenced "via GIV-SG-2026-0002"; GIV Partially paid; GIV printout lists the invoices and balance. A grouped invoice shows its GIV and its Record payment is disabled with the reason.
- Daniel Tan: dashboard "Ready to invoice" opens the New invoice dialog; only SG group invoices visible. Nurul Aina: New invoice → Preloved Atelier, branch MY, MYR / SST totals update when a line is unticked. Invoices grid fits at 1280 px (Terms column moved to the record). No script errors. Demo data reseeded afterwards.

## Browser checks – v0.6.0 test guide (2 Nov 2026, 1280 × 800)
- Test guide opens from the top bar; 37 cases render; marking W-03 as Fail with a comment colours the case and updates the summary, survives leaving and reopening the page; Clear my results resets it. Nav fits at 1280 px. No script errors.

## Browser checks – v0.7.0 Chan Yew print formats (4 Nov 2026)
- Compared side by side with the specimens: SO-SG-2026-0003 (4 items, GST, totals, item status, terms, footer), WO25000001 (grid incl. RO / technician / B2B ref, customer box, bilingual services, item status), IV-SG-2025-0001 (2 work-order lines, totals, tear-off collection receipt with item count) and GIV-SG-2026-0001. Malaysian invoice shows RM amounts; two work orders print as two pages. No script errors.

## Browser checks – v0.8.1 Sage CRM import (24 Nov 2026, 1024 × 768)
- Loaded the demo data, then ran `tools/import-sage.js` over an **invented** Sage CRM export (4 customers, 4 sales orders, 5 work orders, 1 invoice; `@example.com`). The command recognised all four files by their columns and reported the one admin user taken as a technician and the one unknown stage ("Awaiting Parts" → Logged in).
- Work Orders search as Super Admin: the imported Singapore work orders appear with their legacy `WO########` numbers and mapped stages, beside the untouched Kuala Lumpur and Bangkok demo records (16 of them).
- IN00007001 opened from Invoices: SGD 299.75 over 2 work orders, balance 0.00 — GST 9 % read back from Sage's after-GST total, the 50.00 taken at intake deducted, status Paid.
- SO00004101 opened: created by "Import (Sage CRM)", customer ref OLB-7781 from the B2B number, read-only until F5. **+ Add item** with the RO left blank produced **RO 044**, continuing past the imported 0042 and 0043 instead of restarting at 001 (the v0.8.1 fix). The test item was removed by re-running the import, which replaces the Singapore records.
- No script errors in the console.

## Browser checks – v0.8.0 sign-in and branch dashboards (14 Dec 2026)
- Local data (imported Kuala Lumpur records): first start replaced the 4 demo users with 19 accounts. Opening the site shows the sign-in screen; kl1 / default password signs in.
- kl1 dashboard: 67 open sales orders (10 shown, each with its stages and own total), workshop pipeline, work-order lists for Logged in, Checking, Order SP and Technician; no invoiced, revenue, outstanding, overdue or technician-hours figures. Default-password note shown; Change password removed it and kept the session. Set-up → Users is empty for kl1.
- weiwen: Users screen lists 19 accounts with password state; Reset password on kl1 set it back to Default. Group overview with revenue and technician workload unchanged. Sign out returns to the sign-in screen. No script errors.
- `npm test`: 18 of 18 pass (AT-15 rewritten for sign-in, AT-18 new).

## Browser checks – v0.9.0 branch admins and testing account (14 Dec 2026)
- First start with the local `.env` added sgadmin, kladmin, bkkadmin and superadmin to the local data and moved weiwen to its `.env` password. Sign-in: weiwen with the old default refused, with its `.env` password accepted; the three branch admins accepted with theirs, kladmin with the default refused; superadmin and sg1 accepted with the default.
- kladmin: "Kuala Lumpur overview" with invoiced, outstanding, overdue, revenue and technician workload for Kuala Lumpur only.
- superadmin: "As …" list in the top bar; switching to kl3 shows kl3's branch dashboard (Kuala Lumpur, no money figures), a "Testing as" note and no password button; "Back to superadmin" returns. weiwen has no switcher.
- `npm test`: 19 of 19 pass (AT-19 new).

## Browser checks – v0.9.1 GST off, Chinese instructions, empty technician list (17 Dec 2026)
- Reseeded, signed in as `sg1`. WO26000016 (Singapore): **Tax** reads "Not charged", Total equals the price excl. tax (SGD 229.00) and Outstanding matches. `S.data.branches` SG: rate 0, label still GST.
- Same work order in Edit: 指示 (中文) was empty; ticking two more glossary services filled it with `全面补色 + 局部补色 + 车线修补 + 内里清洁`, and Instructions (English) was left exactly as typed. Price auto-filled as before.
- Technician list empty (Singapore staff hidden in the page to reproduce UAT, where the Access import left no Singapore staff): **Set stage… → Technician** turns the hint red – "No technicians in Singapore HQ yet … Add them in Staff: open the person and tick Technician / artisan" – and **Update stage** is disabled. The ⏱ Log time button already read "No technicians in this branch".
- `npm test`: 23 of 23 pass (AT-23 new; AT-05 and AT-17 re-stated for Singapore without GST).

## Browser checks – v0.9.3 the demo seed and the year end (24 Dec 2026)
- `npm run seed` runs again (it refused all week): "Demo data loaded: 10 customers, 18 sales orders, 38 work orders, 11 invoices, 15 staff."
- All six seeded leave records sit inside one year. Farid Hassan's, which ran 31 Dec → 1 Jan and was what broke the seed, is now a one-day leave on 31 Dec 2026. Ong Ah Seng's January leave is still a 2027 record and numbered `LV-2027-0001`, so the year-based numbering is untouched.
- Signed in as `sg1` at http://localhost:3120: the Leave screen lists the four Singapore records with their dates, days and statuses, and `/api/state` returns none crossing a year end.
- `npm test`: 24 of 24 pass. **AT-24** was checked against the bug — with the clamp removed it fails, with it in place it passes.

## Browser checks – v0.9.4 the company on a printed document (28 Dec 2026)
- Seeded fresh, then stripped the new snapshot from `IV-SG-2025-0001` by hand to stand in for a record from before this change (UAT data and the Sage import have none).
- Signed in as `weiwen` and renamed the Singapore branch in Set-up → Branches: legal name to "Chan Yew Leather Bags Manufacturer", registration no. to `T00SP0000A`.
- Reprinted after the rename: `SO-SG-2025-0001`, `WO25000001`, `IV-SG-2025-0002` and `GIV-SG-2025-0001` all still print **CHAN YEW LEATHERS PTE. LTD. · 201133954-H**, which is the entity they were raised under. Before this change all four would have shown the new name.
- `IV-SG-2025-0001`, the record with no snapshot, printed the new name with no error — the fallback works, so nothing needs migrating.
- A sales order raised after the rename (`SO-SG-2026-0009`) picked up the new entity.
- `npm test`: 25 of 25 pass. **AT-25** was checked against the bug — with the snapshot removed from `invoice.create` it fails, with it in place it passes.

## Known limits
- No real WhatsApp / Xero / Sage connections (DEFERRED D-02…D-04). Sign-in is username / password only, with a shared default password until each user changes theirs (W-20).
- The Sage CRM import has not been run on the client's real exports – they have not arrived (D-06). How much history to load is open (D-17).- Malaysia and Thailand printouts use the Singapore format with placeholder company details until those are supplied (D-07).
- Data is a single JSON file. That is fine for the demo, but a database is needed before migrating about 22k historic records (D-06).
- Leave does not deduct public holidays (W-14).
