# Festival campaigns in YouApp 3.5.0

**Prototype status** — Ready for design review. Douglas owns promotional policy, terms and launch approval. Product owns the prototype. Engineering and QA own native and provider verification.

## Scope and decision history

29 Dec 2026, Windows headless Chrome 3.5.0 Chinese New Year and Ramadan. Verified the invitation popup, dismissal at the same scroll offset, disabled submission before consent, simulated opt-in to Shops, mid-campaign member access and the standard Opt in sheet.

On 28 December 2026 the requester selected **Douglas Original** for ongoing Campaign development. **Current → 3.5.0 (Campaign)**, **Features → Campaign**, Discover, Wallet and the default admin editor now use this design. The earlier Jade Pass choice below is retained as design history. This change does not approve new campaign rules or change other release features.

**Version → Backup** contains [3.5.0 (Jade Pass)](http://127.0.0.1:8080/3.5.0/?scenario=campaign-jade) and [Jade Pass admin](http://127.0.0.1:8080/admin-panel/?design=jade#campaigns). The backup uses the existing `youapp.campaign.350.festival.v1` data. Returning to Current restores Douglas and its own records. Neither publishing nor resetting one design changes the other.

On 28 December 2026 the initial concept used two mutually exclusive transaction-count rewards and a separate F&B demonstration. The requester subsequently chose Douglas’s festival flow and the reviewed **Jade Pass** design for all Campaign components in the 3.5.0 artifact. This supersedes the RM88, RM8 and dining screens, eligibility model, progress and payout queue in this prototype. No earlier demo data is converted.

The backup reference is `output/html/YouApp-Campaign-3.5.0-Jade-Pass-CNY.html`. It retains its English campaign copy, illustrations, terms and interactions. Chinese New Year uses red and gold with a pavilion. Ramadan uses jade and gold with a mosque. The existing YouApp shell, actual Discover feed, Wallet and admin navigation remain the entry points. The theme comparison controls are excluded.

In the Jade Pass backup, following review of the joined screen, full-screen campaign views retain the host status bar above the centered title. The Back button uses the YouApp arrow at 24 px inside a 44 × 44 px target. Participant tabs share the header background. The Discover popup leaves the underlying status bar visible. Navigation history is unchanged.

Douglas’s immediate priority remains explicit consent. The other screens let stakeholders review the complete proposed experience. Their presence in the prototype does not imply production approval.

## Entry and data

- Run `node tools/preview-server.cjs` and open [3.5.0](http://127.0.0.1:8080/3.5.0/). Select **Features → Campaign** or use [the Campaign shortcut](http://127.0.0.1:8080/3.5.0/?scenario=campaign). The selected campaign opens on Discover. The default is Chinese New Year.
- **Campaign admin** opens [Retentions → Campaigns](http://127.0.0.1:8080/admin-panel/#campaigns). Use the demo sign-in or Quick Scenarios. Use the same browser profile and origin to share the published settings and registrations.
- Current campaign data lives under `youapp.campaign.350.douglas.v1` in local storage. Admin previews and sample participant states do not register a real demo participant. Reset festival demo restores the two samples and clears the active design’s festival drafts, changes and registrations in that profile.
- Publish puts the campaign first in Discover. Other published campaigns remain available in the carousel. Changing festival in the scenario panel switches the selected campaign and retains separate registrations. The scenario clock supplies opening, day one and mid-campaign dates. It does not run a background scheduler.
- Capture the campaign, source, demo participant, verification state, MYT timestamp, terms version and accepted text once. A later edit must leave the accepted snapshot unchanged.

## Discover campaign carousel

**1 January 2027 · Product decision · Douglas Original**

Discover can present several campaigns at once without stacking banners or opening multiple dialogs. Open **3.5.0 → Features → Campaign** for the invitation. Close it to see the banner below the category row in **Discover → Everything**. Each placement rotates independently. The Wallet banner, individual admin previews and Jade Pass backup retain one campaign.

| Setup | Expected behavior and recovery |
| --- | --- |
| Chinese New Year and Ramadan | Show campaigns the user can still join first in the popup. Advance every two seconds and wrap to the first slide. Swipe horizontally, drag with a mouse, select a dot or use the arrow keys. Vertical swipes still scroll the feed. |
| Indicators and timing | Center the dots below both cards. The active dot is elongated. Show no separate playback icon. Holding a slide pauses movement. Releasing it or tapping a dot restarts the two-second interval. Keyboard focus and reduced motion pause automatic rotation. Hidden or offscreen placements wait until visible. |
| Third campaign | Publish another campaign from Campaign admin with its Discover banner and popup enabled. It has its own indicator and entry even when it uses the same illustration as an existing campaign. Drafts stay out of the feed. |
| Placement settings | Banner visibility follows the Discover setting. Popup slides follow the popup switch, opening window and frequency. A single eligible campaign has no carousel controls. Skip the automatic invitation when the user has joined every eligible campaign. |
| Already joined Chinese New Year | Reopen Campaign. Ramadan appears first with two dots. Chinese New Year follows after two seconds. Its **See your campaign** button opens the participant view without repeating consent. Omit the early spending prompt on joined slides. |
| Tap or dismiss | Swiping and autoplay leave the selected campaign and enrollment unchanged. Tapping the CTA opens the displayed campaign. Back or Close returns to the feed. Each campaign requires separate consent. Joined users can return through that campaign's banner and still receive invitations for other campaigns. |

**Windows Chrome prototype QA · 1 January 2027.** Tested the Discover popup and banner at 320, 375, 390 and 430 px. Verified touch swipes, mouse drag, centered dots, autoplay, reduced motion, correct CTA routing, and the single-campaign fallback. The third campaign used an isolated test record with existing artwork. Also checked opt-in, Wallet re-entry, Jade Pass and release isolation. Native builds and live campaigns remain untested.

## Current campaign experience

The requester originally reviewed **campaign-douglas ori** alongside Jade Pass. The campaign uses the English copy, festival illustrations, typography, guide, consent sheet and participant layouts from `D:/YOUAPP/Campaign/15jun/YouApp user campaign mock (2).html`. After reviewing the standalone mock, the requester specified that the campaign must live in the existing app. The 3.5.0 shell supplies Discover, Wallet, navigation, the scanner, payment, receipts and verification. The campaign layer only renders the offer and campaign content. The existing YouApp campaign editor supplies the admin workflow and previews this design. On narrow devices the ten multiplier coins shrink to fit the card.

- Open **Features → Campaign** or the [legacy Douglas shortcut](http://127.0.0.1:8080/3.5.0/?scenario=campaign-douglas-ori). Dismiss the pop-up to reach Discover, then reopen the offer through its banner. Scroll the terms to the end, check the agreement and confirm. Returning through Discover or You opens the participant view. An abandoned agreement leaves the account unregistered.
- The offer appears above the existing Discover feed. After dismissal, Discover keeps its category controls and the campaign banner appears under Everything. The You page places its banner below the Wallet shortcuts. Back from the campaign returns to the originating surface. Search, Scan, Trips and Chat use the existing app destinations.
- Choose **Mid-campaign** for a verified participant and open **Scan**. Select the festival DuitNow QR, enter RM25 and complete the simulated payment. The receipt and **View My spending** show RM250 at a 10× shop. An ordinary merchant contributes RM25, personal QR contributes nothing, and amounts above RM1,000 require a receipt. The receipt uses the scenario date and excludes fees from eligible spending.
- The new-user example opens YouApp verification after consent. The user can return without completing verification. The participant remains unverified until the host approves the simulated identity check. Admin preview backgrounds are captures of the empty placements with live campaign content.
- Quick Scenario identity changes apply to the open leaderboard and saved campaign memberships. In Chrome on 3.5.0, joining Chinese New Year before verification showed **Verify me**. Selecting **Approved** removed it immediately, **Rejected** and **Not started** brought it back, and re-entry from Wallet after approval kept the participant verified. The registration record showed **Verified**.
- Open **Campaign admin** in the same browser to review the registration and accepted terms or change a campaign. Both surfaces use `youapp.campaign.350.douglas.v1`. Switching designs preserves independent settings, drafts and registrations. **Reset festival demo** clears the active design’s examples and restores the initial CNY offer.
- Use **More campaign scenarios** for banners, pre-registration, opening day, privacy, smaller totals, referrals, partner shops, payment types, receipt issues, spending limits and final rankings. These examples use simulated data. Reopen the feature to return to the stored participant.
- Open [the standalone screen review](../../output/html/YouApp-Campaign-3.5.0-Campaign-Douglas-Ori-Screens.html) from **More campaign scenarios**. Each festival has 18 app sections with 54 screens and 9 admin sections with 18 screens. Select a screen to interact with it. Discover, Wallet, payment and verification examples use captures from the integrated prototype with linked sample actions. The full app navigation and editable payment keypad are available in the running artifact. Restart restores the sample data. Offline examples are independent of the live prototype.

## Scenarios and acceptance criteria

| Setup | Expected behavior | Recovery or alternative |
| --- | --- | --- |
| Open Campaign before joining | Show the festival popup over Discover, including the prize, dates, CTA and applicable early spending | Close to return to Discover. Open the banner there or on YouPage |
| Select See how it works | Show the prize, minimum payout, early spending, instructions, multipliers, calculator, rules, FAQs, artwork and full terms | Scroll freely or use the guide shortcuts. Back returns to the source |
| Select Find shops near you in the Douglas guide during open registration | Nonmembers see a centered invitation with Join campaign and Not now. Only Join campaign opens the terms and consent sheet. Not now restores the guide position. After consent, verified members reach Shops. Required identity checks still apply. Existing members open Shops directly. | Close to stay on the guide or reopen to review the terms. |
| Select Opt in | The reading indicator follows the embedded terms. Reaching the end unlocks the checkbox. Ticking it enables submission. Short terms unlock when fully visible | Not now leaves the participant unregistered. Reopening starts unchecked. Retry handles a simulated connection failure |
| Confirm registration | The participant sees the joined pass or a verification prompt. A repeat visit skips enrollment | New user and Verification show the pending identity state. Complete the simulated verification |
| Switch to Day one or Mid-campaign | Use the applicable registration window and popup frequency. Joined users see the leaderboard | Return via the banner. The separate participant presets use sample data |
| Review Leaderboard, My spending, Friends and Shops | Show the estimate, masked rankings, referral contributions, shop filters and multiplier detail | Restore the simulated location permission, search again or switch tabs |
| Scan and pay | Show 10× and ordinary shops, personal QR exclusion, payment preview, simulated fee and receipt result | Change the amount, choose a different sample code or return to spending |
| Spend above RM1,000 | Hold eligible spending pending a receipt. Show a sample receipt and simulated upload choices | Dismiss and reopen from My spending. Sample upload marks it received |
| Select Final 72 hours, Review period or results | Show frozen estimates, review, a winning result or no prize. The CNY result links to Ramadan | Return to the festival selector or reset |
| Create or edit as admin | Configure dates, pool, minimum, registration, artwork, placements, popup, guide, version, terms and agreement. Inspect the app preview | Invalid dates, amounts and missing terms block publication. Save and reopen drafts. Cancel confirmation or publish |
| Open Participants | Search by name or user ID and inspect the accepted copy and timestamp | Clear the search to recover from no matches |

## Simulation boundaries

The CNY sample uses RM88,888 from 5 February to 1 March 2027. Ramadan uses RM100,000 from 4 March to 2 April 2027. Both start with an RM188 minimum prize. The sample calculator uses a proportional pool, a per-brand RM10,000 spending cap and 10× partner or 1× ordinary qualifying purchases. The eligible early CNY profile has RM640 of sample spending. The last 72 hours freeze the displayed estimate.

Wallet demo merchant payments enter the selected verified member’s spending on day one or mid-campaign. The demo ignores repeated transaction IDs, pending, failed, personal and foreign QR payments. Jade Pass retains its in-campaign scanner and sample balance. The current campaign uses the existing Wallet scanner and balance. Results, payouts, identity checks, referral sharing, location and uploads are simulated. No payment, real document upload, notification or wallet credit is sent.

Before launch, Douglas, Finance and Legal must confirm eligibility, campaign overlap, official terms, receipt review, refund treatment and disbursement policy. Engineering and the payment provider must validate merchant and reversal identifiers, category coverage, settlement events, identity integration and server-side consent retention. The prototype does not establish DuitNow ID or MCC availability.

## Verification

Windows desktop Chrome with Playwright, local preview server and a fresh browser context. No native iOS or Android build was run.

- 28 December 2026, current campaign promotion — Passed. The default 3.5.0 Discover and Wallet renderers use Douglas. Current → 3.5.0 (Campaign), Features → Campaign and the legacy link all reach Douglas. The default admin opens the matching preview and consent record. Version → Backup opens Jade Pass and its separate editor. Returning to Current after resetting the backup preserved the Douglas registration. The Douglas guide fit 320, 375 and 430 CSS pixels. The campaign rule tests also confirmed that a current reset preserves backup settings.

- `node tools/qa-campaign-rules.cjs` covers festival defaults, schedule, popup frequency, independent registrations, immutable consent copies and reset.
- `python tools/qa-campaign-350.py` exercises the release entry, dismissal, gated consent, Wallet re-entry, simulated wallet records, admin lookup, validation, draft, preview, publishing, both festivals, scenario screens, deep link and release isolation.
- The app guide was checked at 320, 375 and 430 CSS pixels. At the reference size of 372 × 708, the guide, terms, joined pass, calculator, leaderboard, spending, friends, shops and results were compared with the Jade Pass HTML. The outer phone frame and the Discover backdrop belong to the host artifact.
- The revised joined header passed alignment, tap target and tab width checks at 320, 375, 390 and 430 CSS pixels. Back was exercised from the joined preset, the Discover and Wallet guides, and Friends after opening the Ramadan leaderboard.
- Douglas was checked in Chrome on Windows through the 3.5.0 feature menu and deep link. At 320, 375, 390 and 430 CSS pixels the popup, host banner, campaign guide, agreement, Back and participant tabs were exercised. The YouApp navigation opened Search, Scan, Trips and Chat. New-user consent opened the existing verification gate and preparation sheet.
- Both festivals were exercised through the Wallet banner, joining, mid-campaign scanner, sample 10× payment, confirmation, receipt and the matching entry in My spending. The test suite also covers personal QR, a 1× merchant, the large-payment prompt, admin consent lookup, independent Jade Pass data and release isolation.
- Offline Chrome rendered 54 section rows across both festivals. Review checks covered navigation, opt-in, registration re-entry, the sample QR-to-receipt path, admin preview, simulated publication and participant lookup. No native builds or external payment services were used.
