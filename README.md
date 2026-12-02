# SFEC Grant Calculator

Single-screen, table-based training planner for Vertical Institute, matching the supplied pricing comparison references. Static, dependency-free browser application with an editable available SFEC balance up to S$10,000, 24 courses grouped by category with three featured Generative AI courses first, 0%/50%/70% subsidy selection, SG/PR and foreign participant pricing, credit utilisation, collapsible age breakdown and minimum SG/PR headcount, cost breakdown, shareable plan URLs and print/PDF layout.

## Run

Requires Node.js 22 or later. No dependencies or environment variables are required.

```sh
npm run dev   # http://localhost:4173
npm test
npm run build
```

Vercel builds with `npm run build` and serves `dist/`. Connect this repository's `main` branch for production deployments.

## New tranche interface

The public calculator defaults to the 100% SFEC offset. Turn it off to compare costs without SFEC: no credit is consumed, full post-SSG fees plus GST are payable, and the pax target is disabled. Share URLs store `sfec=100` or `sfec=0`; legacy `sfec=90` links now open at 100%. The 90% engine and regression tests are retained for future comparisons, but that option is hidden from the interface.

## Calculation model

- All 24 courses and full fees before GST are recorded in [COURSE_PRICES.md](COURSE_PRICES.md), with official source links and the review date.
- SG/PR net fee = full fee × (1 − selected subsidy).
- At 50% SSG funding only, eligible Singapore Citizens aged 40+ receive 20 additional percentage points, capped at 70% total course subsidy. The two controls are “Under 40 / PR” (baseline funding, including PRs of any age) and “Citizens 40 & above”; their counts sum to SG/PR pax. Foreign participants have no age controls. At 0% and 70%, no top-up applies and age controls are hidden.
- Mixed local net fees = baseline net fee × non-enhanced pax + enhanced net fee × eligible older pax. GST stays on full fees.
- SFEC = min(available balance, total eligible net fees × selected 90% / 100% rate). Eligible fees include foreign full fees only under the old 90% scheme.
- Foreign participants receive no SSG subsidy. Under old 90% SFEC, their full fees (excluding GST) are claimable at 90%, sharing the same available balance with locals. Under upcoming 100% SFEC, foreigners remain ineligible. The displayed allocation gives SG/PR claims priority, then foreigners; actual drawdown follows trainee/claim order. Old-scheme upfront payment remains full fees plus GST before reimbursement.
- GST = 9% of full fees, before subsidy.
- Net cost = fees after subsidy − SFEC + GST. This is also upfront payable under the new scheme; under the old reimbursement scheme, upfront payment is fees after subsidy + GST.
- The pax target finds the smallest whole-number cohort that consumes the available balance at the current SG/PR age and eligibility proportions, rounding older/eligible counts down. For old 90% SFEC, the SG/PR target first subtracts the claimable amount for entered foreign participants from the available balance. The target button applies these counts; without eligible older pax, the target uses the baseline rate. Changing total pax preserves older counts up to the new total and assigns new pax to under 40.
- Calculations use integer cents. Counts are whole enrolments, clamped to 0–9,999 per field.
- The interface estimates one selected course at a time. The reusable calculation engine also supports mixed courses under a shared cap.
- Available balance defaults to S$10,000 and can be set from S$0 to S$10,000, including cents. Enter unused credit before this plan. Claims and pax targets use this balance; the meter shows credit consumed by this plan only. Zero balance means no offset or recommended pax. Absentee payroll, EIS and input GST recovery are outside scope. Each pax attends the selected course.

## Policy basis

Rules checked 24 November 2026. The public SFEC toggle enables or disables the enhanced 100% upfront-offset scheme (from 1 December 2026). The engine retains the old 90% reimbursement scheme (expires 30 November 2026) for future use. Old-scheme highlighted totals show net cost after reimbursement; the summary shows the full upfront payment. Shared URLs include the SFEC rate , available balance in dollars and age/eligibility counts; existing links default to 100% and S$10,000. The calculation engine accepts balance in integer cents. Eligibility for each company, employee, course and subsidy rate must be confirmed before enrolment.

- [TPGateway enhanced SFEC FAQ](https://www.tpgateway.gov.sg/faq/skillsfuture-enterprise-credit-enhanced): 100% net training fee offset, GST exclusion, SG/PR eligibility, upfront treatment, wallet cap.
- [MOM announcement, 3 November 2026](https://www.mom.gov.sg/newsroom/parliament-questions-and-replies/2026/1103-written-answer-to-pq-on-redesigned-skillsfuture-enterprise-credit): fresh S$10,000 wallet and 1 December 2026 launch.

Course fees checked against Vertical Institute’s official course pages on 25 November 2026. Subsidy and tax treatment match the supplied pricing examples. The UI includes eligibility notes and links to official guidance.

## Design

A white, three-column pricing table with blue SG/PR and foreign headings, subtle dividers and bright blue payable totals follows the supplied reference images. Compact course and subsidy controls, editable SFEC balance and pax counts, a one-click tranche target and a slim credit summary fit on a standard laptop screen. DM Sans keeps all labels and figures consistent. Eligibility notes open in a dialog to preserve the single-screen view. Shareable URLs and landscape print styling are included.

The age editor is collapsed by default behind “Set ages”. Its summary shows the eligible older count when the benefit is active. Share links retain all counts; old links default to no age top-up. Print output includes the breakdown at 50% funding even when collapsed. New share links store citizens40; legacy eligibleOlder counts are migrated without giving older PRs a top-up.

## Validation

`npm test` covers the owner's 21-local/4-foreign example, both rates and course thresholds, mixed-course shared cap, empty and foreign-only plans, recommendations, invalid inputs and reconciliation of totals. Core calculations run without network access; Google Fonts has system font fallbacks. Plans are represented in the URL; no personal information is collected or sent to a backend.

- [TPGateway old SFEC FAQ](https://www.tpgateway.gov.sg/faq/skillsfuture-enterprise-credit-%28sfec%29): foreign employee claims, 90% reimbursement and drawdown order.

The table header includes a Show/Hide foreign/work pass toggle. Hiding the column treats foreign pax as zero for all calculations, so the total reflects only SG/PR participants. Showing it restores the previously entered foreign pax and includes them again. Share links retain the visibility setting and print output respects it.
