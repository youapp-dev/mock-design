# Spending campaigns in YouApp 3.5.0

Status — In review  
Decision owner — Douglas for promotional policy and launch approval  
Product and design — YouApp team. Engineering and QA own provider validation and native verification.

## Idea and evidence

Douglas requested two repeatable promotions, an opt-in popup with terms, and later filtering by merchant category. The 15jun materials dated 25 December 2026 cover a different prize model. The festival engine distributes a pool based on weighted spending. Section 8 of the Word build spec identifies payment-count rules and new distribution methods as development work. The matching HTML calculator values one RM880 payment and ten RM88 purchases equally at an ordinary store.

The user mock and explainer informed consent, eligibility feedback and wallet payout. The bot mock informed role separation, campaign setup and reports. The merchant FAQ informed partner exclusions and refund risks. The reference festival fees, partner multipliers, referral scoring, leaderboard and prize pool are outside this fixed-reward release.

The goal is to encourage repeat merchant purchases. Measure opt-ins, qualifying payments per participant, completion rate, cost per completion, refunds, flagged patterns and payout failures. Compare results with prior activity before repeating an offer.

## Product definition

| Offer | Qualifying payments | Minimum per payment | Fixed reward | Eligibility |
| --- | ---: | ---: | ---: | --- |
| Spend & earn | 10 | RM88 | RM88 | All eligible merchants |
| Everyday rewards | 8 | Any positive amount | RM8 | All eligible merchants |
| Dining rewards | 5 | RM30 | RM20 | Separate simulation using MCC 5812 and 5814 |

The two general offers run together. A participant chooses one for overlapping dates. The choice locks on explicit consent. Display the restriction before opt-in. The dining sandbox keeps separate progress and contributes no money to the regular wallet. An admin can duplicate the dining example to configure a regular category offer.

The samples are available from seven days before the first visit through 23 days after it. Dates use Malaysia time. The default budget covers 1,000 rewards per offer. These dates, budgets, the dining parameters, first-to-complete allocation, one payout per person, MYRT credits after review and the post-opt-in start time are demonstration assumptions.

Only successful DuitNow merchant purchases made after consent within the active period count. Use the recipient amount in sen, excluding fees. Repeated delivery of the same payment ID counts once. A pending payment may settle later. Failed payments, personal QR, cash out, unsupported networks and excluded stores earn no progress. Daily merchant caps and minimum intervals default to off. Three identical payments at one shop within ten minutes trigger a review flag. This is an illustrative signal. It does not establish fraud.

Recalculate using net payment amounts after refunds. A refund reducing RM88 to RM87.99 removes the payment. If the target is lost before payout, release the reservation. After payout, flag any lost qualification for manual review and keep the original credit. Off-platform refunds need separate reconciliation.

## Design and implementation

- Open [3.5.0 (Campaign)](../../3.5.0/?scenario=campaign) from Next Version, or choose Features → Campaign in [3.5.0](../../3.5.0/). The everyday route is YouPage → campaign banner → Review & opt in. Back returns to YouPage. Not now closes the popup with no consent. Reopening starts unchecked.
- Opt in, view progress, then choose Scan to Pay → Pay → Kopitiam Lee. Enter RM88 and pay. Check progress on success, receipt and campaign history. Payment attempts without eligibility remain visible with the reason. Returning or reloading preserves the chosen campaign.
- Open [Admin Panel](../../admin-panel/#campaigns) → Quick Scenarios → 3.5.0 (Campaign), or use Retentions → Campaigns after demo sign-in. Open app links to the same local origin. Use a single browser profile for both tabs.
- Florence creates or duplicates a campaign, sets dates, minimum, target, budget, maximum recipients, merchant category, optional merchant exception, limits and additional terms. Save draft, review terms and publish. Future starts are scheduled. Rules lock on publication. Pause and resume keep progress. Ending is final. Duplicate for a new cycle. The budget must cover the recipient limit.
- Participants links to filtered payment history. Transactions allows full and partial simulated refunds. Rewards separates approval by Florence from release by Jessie. Retry preserves the reward reference. Activity log records the simulated decisions. Report previews an aggregate Telegram message without sending it.
- iOS and Android should provide the same eligibility and recovery behavior. Native Back or dismissal must not create consent. Preserve the payment destination after interruptions, announce progress changes and reconcile pending payments on resume. Verify native sheets, keyboard, VoiceOver and TalkBack on devices.

### Data and boundaries

The shared [demo ledger](../../prototype/features/campaign/store.js) uses same-origin local storage and fixture identities. The opt-in stores a timestamp, language, version and terms snapshot. A wallet payment is linked by ID, amount, merchant, simulated MCC, time and settlement state. App and admin update across tabs. Payment scenario buttons create sample records without debiting funds. Only regular simulated campaign credits increase the demo wallet balance. Reset campaign demo restores samples and clears custom campaigns after confirmation. Reset everything also clears campaign data.

Production needs server time, authenticated roles, atomic reservations, idempotent provider references, durable consent history, fraud review, refund reconciliation and payout monitoring. Local browser state has no production authorization or concurrency guarantees. No live disbursement or Telegram integration is included.

DuitNow ID identifies a payment destination. [PayNet QR data objects](https://docs.developer.paynet.my/docs/duitNow-QR/integration/QR-generation-specification/merchant-presented-mode/qr-data-object) define MCC in tag 52. The [official examples](https://docs.developer.paynet.my/docs/duitNow-QR/integration/QR-generation-specification/merchant-presented-mode/example) show QR IDs for both merchants and individuals. Confirm payment type through the provider as described in the [domestic QR flow](https://docs.developer.paynet.my/docs/duitNow-QR/integration/merchant-presented-QR/domestic-QR). MCC describes the merchant, not individual purchases. An unverified category cannot qualify for the dining offer. The prototype maps Kopitiam Lee to 5812 and Mydin Mart to 5411. Verify coverage with MCash before enabling any category offer.

## Acceptance criteria and QA

Run the repository preview server with `node tools/preview-server.cjs`, then run `python tools/qa-campaign-350.py` and `node tools/qa-campaign-rules.cjs`. Use a fresh browser context. On campaign screens the scenario panel exposes payment, settlement, qualification, refund, payout and separate F&B controls.

| ID | Setup and steps | Expected outcome and recovery | Environment | Result |
| --- | --- | --- | --- | --- |
| C01 | Open YouPage, dismiss the sheet, reopen and join the RM88 offer | Consent starts unchecked. Only the chosen offer unlocks progress. Use Reset campaign demo to test the other offer | Windows Chrome, 3.5.0 | Pass |
| C02 | Scan and pay RM88 at Kopitiam Lee, then use Pay RM87.99 and Personal QR | One counted payment, receipt feedback and two exclusion reasons. Pay another qualifying amount to advance | Windows Chrome, 3.5.0 | Pass |
| C03 | Six payments → Refund last → Qualify | Progress falls to five then moves to review. Scenario payments do not debit the wallet | Windows Chrome, 3.5.0 | Pass |
| C04 | Find the demo participant in admin. Approve, switch to Jessie, simulate failure and retry | Filtered ledger, delayed payout, one credit and no second retry | Windows Chrome, two tabs | Pass |
| C05 | Duplicate, set insufficient budget, correct recipient count, publish, pause, resume and end | Validation blocks saving until funded. The app reflects lifecycle changes. Duplicate to restart | Windows Chrome, two tabs | Pass |
| C06 | F&B demo → join → Supermarket → Pay RM88 → View offers | Only the restaurant counts. Original offer progress remains intact | Windows Chrome | Pass |
| C07 | Reset and choose RM8. Use Pay RM87.99, Qualify and refresh | Any positive eligible payment counts. State survives reload | Windows Chrome | Pass |
| C08 | Inspect offer list at 320, 375 and 430 px. Open 3.4.0 | No horizontal overflow in campaign cards. No older-release Campaign feature | Windows Chrome | Pass |
| C09 | Exercise duplicate IDs, partial refunds, pending settlement, positive RM0.01 payments, payout roles, retry, exclusions and caps | Exact payment counts, no duplicate payout and budget restored after withdrawn qualification | Node, simulated ledger | Pass |
| C10 | Validate real merchant and personal scans, reversals and wallet credits | Compare at least five of each from multiple banks against provider evidence | MCash, native iOS and Android | Untested |

The New demo user scenario keeps the previous participant and their rewards in admin, then starts an empty campaign profile. It preserves custom campaigns. Pending payment and Payment failed do not change progress. Confirm pending resolves the pending sample once. The browser run also covered these transitions, partial refunds and the read-only report. A separate wallet check showed RM1,745.23 before the RM8 credit and RM1,753.23 after it. The admin page fit 390, 768, 1024 and 1440 px widths with scrolling inside wide tables.

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 28 Dec 2026 | Show both offers, one choice per overlapping period and a separate F&B demo | Confirmed by requester during prototype work | Product |
| 28 Dec 2026 | Confirm lock duration, start timestamp, allocation rules, limits, late refunds, payout timing and final terms | Resolve before promotion or release | Douglas, Finance and Legal |
| 28 Dec 2026 | Confirm merchant verification, MCC coverage, acquirer and QR identifiers, status transitions and reversal linkage | Required for production eligibility and reconciliation | Engineering and MCash |
| 28 Dec 2026 | Evaluate future partner-funded offers, prize pools, leaderboards, referral bonuses and bot delivery separately | Different reward and operational policies | Douglas and Product |
