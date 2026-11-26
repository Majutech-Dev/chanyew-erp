# Questions for Chan Yew before the Singapore data is loaded

Drafted 25 Nov 2026, to send to Chan Yew. The answers decide how the Sage CRM records are
read when they are loaded into the new system for testing. The technical detail behind each
question is in `SAGE-CRM-MIGRATION.md` (section 6, Q-1 … Q-6); this is the version to send.

**Why it is worth answering now.** Loading the data again is easy while nobody is using the
system: the Singapore records are simply replaced. Once testers start raising sales orders and
invoices against the imported records, reloading would throw their work away. So every answer
below is cheap today and expensive once testing begins.

Where we have had no answer, the system will do the thing in the **"If we do not hear back"**
column. None of those is wrong, but some are guesses.

---

## First: when can we expect the exports?

We have built and tested the import, but it has not yet seen real data. We need the reports
listed in `SAGE-CRM-MIGRATION.md` section 1, exported as XLS one year at a time:

| Report | Must contain |
|---|---|
| Customers | Customer name (plus phone, e-mail, address if available) |
| Work orders | Work Order ID, Sales Order No., Customer Name, Stage |
| Sale Order With WO (Audit) — exists already | Sales Order No., Work Order |
| Invoices | Invoice No., Work Order No |
| Invoice list | Invoice No., and a balance or outstanding column if one exists |

A rough date is enough for now — it sets when testing can start.

---

## Before anything is loaded: may we put real customer data on the test server?

The test server is an AWS machine in Singapore, reached over HTTPS and kept behind a site
password at all times. The system itself has no individual logins yet — everyone who opens it
picks a role from a list — which is why the password is there and why it stays on.

Before real customer records go on it we need Chan Yew's agreement, and answers to:

- Is there anything in your PDPA obligations or your customer terms that limits putting customer
  names, phone numbers and e-mail addresses on a test system?
- Does the data have to remain in Singapore? The server is in Singapore today, but we should
  record that as a requirement rather than a coincidence.
- Who should be given the test login? We need names, so the password goes only to them.
- How long should the data stay on the test server, and should we clear it when testing ends?

**If any of this is unsettled, testing does not have to wait.** Testers can work through the
whole system on invented records and we can load the real data later. It is a better order
anyway: the people testing learn the system on data nobody minds them breaking.

---

## Needed before we load the data

### 1. Is Chan Yew Singapore registered for GST?

Sage shows the same figure before and after GST on the invoices we have seen, which is what we
would expect if GST is not charged — but it is also what we would see if the report simply
repeats the same column twice. We do not want to guess this on invoices.

If yes, we also need the **GST registration number** for the printed invoice.

| If we do not hear back |
|---|
| Imported invoices carry 0% tax. New invoices raised in the system still use the branch rate of 9% |

Note what a **no** means for us, not only for the old invoices: a new invoice takes its tax rate
from the Singapore branch setting, so if Chan Yew is not registered we must set that rate to 0%
as well. Otherwise the imported invoices would correctly show no GST while every new one quietly
adds 9%.

### 2. Are customer payments recorded in Sage CRM?

We can see an invoice's total and, on some reports, a balance. What we cannot tell is whether
Sage holds the individual payments — date, amount, method — or whether those live only in the
accounting system.

| If we do not hear back |
|---|
| Each imported invoice is recorded as settled outside the system, with no payment history, exactly as the Kuala Lumpur data was |

### 3. Can the Sage reports include a customer number?

This is the one we would most like changed. The reports give us the customer's **name** only,
so two different customers recorded under the same name merge into one, and one customer whose
name was typed two ways becomes two records. A customer number in the export removes the
guesswork entirely.

This is a change to the export report rather than a business decision — whoever maintains the
Sage reports can likely add the column.

| If we do not hear back |
|---|
| Customers are matched on name. The import lists every duplicate name it found so they can be checked by hand afterwards |

### 4. Is "Amount Paid" held per item, or per sales order?

Where a customer pays something at drop-off, we need to know whether that figure belongs to the
individual item or to the whole order, so the invoice shows the right amount outstanding.

| If we do not hear back |
|---|
| Treated as per item, where the report provides it per item |

---

## Needed before testers start

### 5. How far back should the data go?

The history goes back to 2016. We built a test data set at roughly the size we think that
represents and measured what it does to the system as it stands today: the data file reaches
about 100 MB, a screen downloads about 78 MB when it opens, and the server needs around 640 MB
of memory. That is too slow for daily use (measured, not estimated — `SAGE-CRM-MIGRATION.md`
section 5).

It would also help to know **roughly how many jobs a year** Singapore handles, so we can size
this against the real figure rather than our estimate.

For testing we suggest loading **from 1 October 2025**, plus every job still open whatever its
age, plus the whole of any order or invoice that touches one — so nothing a tester opens is half
missing. That matches what was loaded for Kuala Lumpur.

The question for Chan Yew is simply: **how far back do your testers need to look?** Whether the
full history moves across before go-live is Majutech's to solve, and we are treating it
separately.

| If we do not hear back |
|---|
| From 1 October 2025, plus everything still open |

### 6. Should new document numbers carry on from the Sage numbers?

Sage uses `SO`, `WO` and `IN` followed by 8 digits. The new system issues its own format
(`SO-SG-2026-0001`, `WO26000031`, `IV-SG-2026-0001`).

We can keep going from Sage's numbers instead, so there is no visible break for staff or
customers — but it needs deciding before people start raising documents, because changing it
afterwards means two numbering styles in the same year.

| If we do not hear back |
|---|
| Imported records keep their original Sage numbers; anything new uses the system's own format |

### 7. Can we have the Singapore price list?

Each service in the repair glossary carries a suggested price, which whoever raises the order can
change. Those suggestions are invented at the moment. Testing still works — every price can be
typed in — but testers cannot tell us whether pricing behaves sensibly when none of the figures
resemble Chan Yew's own.

Kuala Lumpur and Bangkok can follow later: those branches convert the Singapore figure using an
exchange rate set in the system, which is currently our estimate rather than yours.

| If we do not hear back |
|---|
| The glossary keeps its invented suggestions and every price is typed in by hand during testing |

### 8. Leave: public holidays, leave types and carry-forward

The system counts leave Monday to Friday and does **not** deduct public holidays, because we have
no HR policy to work from. Entitlement defaults to 14 days a year, 18 for senior staff.

This is the one testers are most likely to report as a fault, so it is worth saying up front that
it is deliberate. To finish it properly we need:

- the public holiday calendar for each country
- the leave types Chan Yew uses besides annual leave — medical, unpaid, anything else
- whether unused leave carries into the next year, and whether there is a cap

| If we do not hear back |
|---|
| Leave stays Monday to Friday with no public holidays deducted, at 14 and 18 days |

---

## Can follow later

These do not hold up the data load or the testing.

- **WhatsApp messages are not sent.** When an item reaches *Pending collection* the system writes
  the "ready for collection" message to a log rather than sending it, so testers can read the
  wording but nothing reaches a customer. Switching it on needs to know which WhatsApp Business
  provider Chan Yew wants and whose account the messages come from.

And these hold up the printed documents:

- **Malaysia and Thailand company details** — legal entity names, registration and tax numbers,
  addresses, bank details and payment terms. Until these arrive both branches print on the
  Singapore layout with placeholder details.
- **The *Urgent* flag and *Artisan code*** seen on Chan Yew's own work order form — what they
  mean and who sets them. They currently print blank.
- **A vector copy of the logo.** Printouts use the logo lifted from the specimen PDFs, which is
  fine on paper but soft on screen.

---

Tracked in this repository as Q-1 … Q-6 in `SAGE-CRM-MIGRATION.md` section 6, and as D-02, D-05,
D-06, D-07, D-09, D-10, D-12, D-15, D-16 and D-17 in `DEFERRED.md`.
