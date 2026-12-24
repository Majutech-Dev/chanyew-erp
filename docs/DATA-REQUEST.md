# What we need from Chan Yew

The system works today. What Singapore works on is invented, and Kuala Lumpur came across from
the old Access database on 4 Nov 2026. This is the list of what would replace the guesses, in
the order we need it.

**Format for all of it:** Excel or CSV, one row per record, headers in the first row. An export
from Sage is better than anything typed by hand. A PDF or a photo of a printout can be typed
up — it costs a day and risks typos.

Priority runs top to bottom. Items 1 to 3 are what stop Singapore being a demo.

**Before any real customer data moves**, we need Chan Yew's agreement to put it on the test
server — decision 1 in the last section.

---

## 1. The Sage CRM exports — Singapore

Replaces: every Singapore customer, sales order, work order and invoice. There are none in the
system today; the demo records are invented.

Five reports, as XLS, one year at a time:

| Report | Must contain | Status |
|---|---|---|
| Customers | Customer name, plus phone, e-mail and address if held | To be exported |
| Work orders | Work Order ID, Sales Order No., Customer Name, Stage | To be exported |
| Sale Order With WO (Audit) | Sales Order No., Work Order | Exists already |
| Invoices | Invoice No., Work Order No | To be exported |
| Invoice list | Invoice No., plus a balance or outstanding column if one exists | To be exported |

**One change we would like: a customer number column** on the customer and work order reports.
The reports give the customer's *name* only, so two customers recorded under one name merge
into a single record, and one customer whose name was typed two ways becomes two. This is a
change to the report rather than a business decision — whoever maintains the Sage reports can
likely add the column.

The import has been built and tested against sample files but has not yet seen real data, so
the first export tests our reading of it as much as the export itself. A rough date for when it
can be produced is enough for now: it sets when testing can start.

## 2. The repair price list

Replaces: the suggested price on all sixteen services in the repair glossary. Every one is our
invention.

| Column | Note |
|---|---|
| Service name (English) | Also confirms our sixteen against what Chan Yew actually offers |
| Service name (Chinese) | Printed on the bilingual work order |
| Category | We use Leather, Hardware, Stitching, Cleaning, Shoes, Straps |
| Singapore price | SGD, excluding GST |
| Kuala Lumpur price | MYR, if KL prices separately |
| Bangkok price | THB, if Bangkok prices separately |

Whoever raises the order can change the price, so testing works without this — but testers
cannot judge whether pricing behaves sensibly against figures that are not Chan Yew's. If KL
and Bangkok do not keep their own lists, say so and we will keep converting the Singapore
figure at a rate set in the system (currently our estimate: MYR 3.4 and THB 26 to the dollar).

## 3. Company and document details

Small file, quick win: it is what makes the printed invoice issuable.

**Singapore** is largely done, taken from the specimen forms of 4 Nov 2026. Still missing:

- **The GST registration number**, if Chan Yew Singapore is registered. It has to appear on a
  tax invoice and the field currently reads *(to be provided)*.
- **Bank details** for the invoice footer — the field says *details to be provided*.

**Singapore bills under two entities** (Wei Wen, 24 Dec 2026): legacy work under the sole
proprietor, the rest under the Pte Ltd. The system holds nothing for the second one yet, and an
invoice cannot print under a company whose registration number and address we do not have.

| Field | CHAN YEW LEATHER BAGS MANUFACTURER |
|---|---|
| Company registration number | to be provided |
| Registered address, as it should print | to be provided |
| Bank / PayNow details for the invoice footer | to be provided |
| Invoice terms, if different from the Pte Ltd | to be provided |
| GST registered too, when Chan Yew registers? | to be confirmed |

**Malaysia and Thailand** are missing entirely. Both print on the Singapore layout with
placeholders until these arrive:

| Field | Malaysia | Thailand |
|---|---|---|
| Legal entity name | to be confirmed | to be confirmed |
| Company registration number | to be provided | to be provided |
| Tax registration number (SST / VAT) | to be provided | to be provided |
| Registered address | to be provided | to be provided |
| Phone | placeholder | placeholder |
| Bank details for the invoice footer | to be provided | to be provided |
| Invoice terms, exactly as they should print | to be provided | to be provided |

Also:

- **A vector copy of the logo.** Printouts use the logo lifted from Chan Yew's own PDF forms —
  fine on paper, soft on screen.
- **A group invoice specimen**, if Chan Yew issues one today. We built the group invoice on the
  same layout as the single invoice; if there is a real format we would rather match it.

## 4. Staff list

Replaces: every member of staff in the system. All invented.

| Column | Note |
|---|---|
| Name | |
| Chinese name | Optional, shown beside the name |
| Branch | Singapore, Kuala Lumpur or Bangkok |
| Position | |
| Technician? (yes / no) | Decides who can be assigned a work order |
| Phone | |
| E-mail | |
| Join date | |
| Annual leave entitlement (days) | We default to 14, and 18 for senior staff |
| Leave already taken this year | So the leave screen starts from the right number |
| Status | Active or inactive |

**Worth asking for last.** The system has no individual logins yet — everyone who opens it
picks a role from a list — so anyone who reaches the test server can read this. Real names,
phones and e-mails can wait until testing is finished or sign-in is built. Invented staff test
the screens just as well.

## 5. Public holidays and leave policy

Leave is counted Monday to Friday and public holidays are **not** deducted, because there is no
HR policy to work from. Testers are likely to report that as a fault, so it is worth settling.

- The **public holiday calendar** for Singapore, Malaysia and Thailand — dates, this year and
  next.
- The **leave types** used besides annual leave: medical, unpaid, anything else.
- Whether **unused leave carries forward**, and whether there is a cap.

## 6. The workshop stage names used in Sage

A work order here runs through eleven stages: Logged in, Checking, Order SP, Technician, QC,
Pending collection, Call customer, Call unreachable, Complete and Cancelled.

We need **the list of stage values Sage actually holds**, so each maps to the right stage. The
import reports any value it does not recognise rather than guessing silently, but a list up
front is faster than a round of corrections afterwards.

## 7. Bangkok

Kuala Lumpur came from the Access database and Singapore is coming from Sage. **Nothing has
been said about Bangkok.** We need to know whether there are records to migrate at all, and if
so what system holds them. If Bangkok starts fresh in the new system that is a perfectly good
answer — we just need to know which.

## 8. Outstanding balances at the switch

Not needed for testing. Needed on the day Chan Yew starts using the system for real.

One row per unpaid invoice: invoice number, customer, date, amount, amount already paid. That
is what makes the outstanding figures real on day one, rather than every imported invoice
appearing settled.

---

## What this unblocks

| What we get | What stops being a guess |
|---|---|
| Sage exports | Every Singapore customer, order, work order and invoice |
| Price list | Whether pricing behaves sensibly; the KL and Bangkok conversion |
| Company details | The printed invoice becomes issuable in all three branches |
| Staff list | Technician assignment, the time log, the productivity figures |
| Holidays and leave policy | The leave screen stops over-counting |
| Sage stage names | Imported work orders land on the right stage |
| Bangkok answer | Whether a third branch needs migrating at all |
| Outstanding balances | The amounts owing are real on day one |

## Decisions that are not files

These need an answer rather than a spreadsheet. Where we hear nothing, the system will do what
the **default** says — none of those is wrong, but some are guesses.

1. **May we put real customer data on the test server?** It is an AWS machine in Singapore,
   reached over HTTPS. Each person signs in with their own username and password, branch users
   see their own branch only, and every account gets its own password before real data is
   loaded. We need Chan Yew's agreement, plus: anything in your PDPA obligations or customer terms that limits it;
   whether the data must remain in Singapore; who gets an account, by name; and how long the
   data stays before we clear it.
   *Default: testing starts on invented records and the real data loads later — a better order
   anyway, since testers learn the system on data nobody minds them breaking.*

2. ~~**Is Chan Yew Singapore registered for GST?**~~ **Answered 15 Dec 2026:** not yet — "can you
   not activate the GST yet? For future we may need". Singapore is set to 0% from v0.9.1 and no
   tax line is shown or printed; the GST label stays on the branch, so it is one number in
   Set-up → Branches when Chan Yew registers. Still needed then: the **GST registration number**
   for the printed tax invoice.

3. **Are customer payments recorded in Sage CRM** — date, amount, method — or do they live only
   in the accounting system?
   *Default: each imported invoice recorded as settled outside the system with no payment
   history, exactly as Kuala Lumpur was.*

4. **Is "Amount Paid" held per item, or per sales order?** Where a customer pays something at
   drop-off, this decides what the invoice shows as outstanding.
   *Default: per item, where the report provides it per item.*

5. **How far back should the data go?** The history reaches 2016, which is more than the
   current storage handles comfortably. The question for Chan Yew is only how far back testers
   need to look; moving the full history before go-live is Majutech's to solve. It would also
   help to know roughly **how many jobs a year** Singapore handles.
   *Default: from 1 October 2025, plus every job still open whatever its age.*

6. **Should new document numbers carry on from the Sage numbers?** Sage uses `SO`, `WO` and
   `IN` plus 8 digits; the new system issues `SO-SG-2026-0001`, `WO26000031`,
   `IV-SG-2026-0001`. It needs deciding before people start raising documents — changing it
   afterwards leaves two numbering styles in the same year.
   *Default: imported records keep their Sage numbers, anything new uses the system's format.*

7. **The *Urgent* flag and the *Artisan code*** on Chan Yew's own work order form — what they
   mean and who sets them. *Default: they print blank.*

8. **WhatsApp.** At *Pending collection* the system writes the "ready for collection" message
   to a log instead of sending it, so testers can read the wording but nothing reaches a
   customer. Switching it on needs the WhatsApp Business provider Chan Yew wants and whose
   account the messages come from. *Default: it stays in the log for the whole of testing.*

9. **The two Singapore entities** — three answers decide how this is built, and only the first
   changes the shape of the work. **(a) Is the company known when the customer drops the item
   off, or only at billing?** If it is known at drop-off, the choice belongs on the sales order
   and flows through to the invoice; if only at billing, it belongs on the invoice alone, which
   is a much smaller change. **(b) Can one customer have items under both companies?** If not,
   the company can default from the customer and nobody picks it twice. **(c) Separate invoice
   numbers per company, or one running Singapore sequence?** *Default: picked on the invoice,
   defaulting from the customer, with its own number sequence per company — one unbroken run
   each, which is what W-06 already assumes and what accounts will expect.*

---

*Internal — remove before sending.* Tracked as D-02, D-05, D-06, D-07, D-09, D-10, D-12, D-13,
D-15, D-16 and D-17 in `DEFERRED.md`, and as Q-1 … Q-6 in `SAGE-CRM-MIGRATION.md` section 6.
Supersedes `SAGE-QUESTIONS-FOR-CLIENT.md`, whose questions are all in *Decisions that are not
files* above.
