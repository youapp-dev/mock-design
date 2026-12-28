# Give VIP, Get VIP

Status **Implemented in the 3.4.0 browser prototype. Production integration and native QA are open.**

Decision owner **Douglas, YouApp** for the offer. **Maul, Product and Design** for referral eligibility and review scenarios. Engineering owns production entitlement settlement.

## Idea and evidence

On 22 December 2026 Douglas requested a visible two-sided referral benefit for the next release. People sharing and entering codes could see payment rewards but had no way to tell whether either account would receive VIP. The offer should make the value of inviting a friend clear before signup and show the outcome after verification.

## Product definition

- A valid referral gives the friend and the referrer one free month of VIP each. The referred friend's approved identity check is the only verification trigger. A pending or rejected check leaves the referral linked. A later approval completes it.
- Accept one eligible referral during signup or in Settings whenever the account has no referrer. If the friend is already verified when they link, apply both benefits immediately. Skipping, typing a code, or selecting a suggestion alone gives no benefit.
- A Free or expired member starts from the award time. For active VIP members, add one month to the current expiry, including paid time and previous rewards. Each distinct verified friend adds another month. No VIP claim, payment, wallet activation or referrer action is required.
- Evaluate each recipient independently. Permanent SVIP remains unchanged. The other recipient still qualifies. If both already have SVIP, record both skips and close the event.
- Existing referral commissions continue under their own rules. [MoonExe](moon-referral-3.4.0.md) receives the same VIP treatment. Chat participation and manual selection are independent of VIP.
- Track valid links, verification completion, grants and SVIP skips by recipient. Check that duplicate grants per referral and recipient remain zero.

## Design and implementation

In Quick Scenario, choose **Referrer → Not referred yet** and open **You → Settings → Referral code**. Both **First payment → Not yet** and **Done** show **Who invited you?**. Correct invalid codes in place. Confirming a valid code opens the read-only record. Selecting **Not referred yet** again previews a separate unlinked account and preserves the saved referral.

Chrome prototype checks on 3.4.0, 3.5.0 and 3.5.0 (changes) covered both payment states, switching referrers in Quick Scenario, confirming a code after payment and reopening the unlinked form.

Open [3.4.0 → Features → Give VIP, Get VIP](../../3.4.0/?app=app30&jump=invite) or use You → Invite friends. The offer sits above the share code and QR. Earned months and expiry are separate from payment earnings. Settings → Referral code shows the benefit, a pending verification state, or the completed outcome. Settings → Membership shows the resulting tier and expiry.

The selected unified Invite friends design in 3.4.0 combines the VIP offer, referral QR, code, copy action, Share QR and Share link in one lavender card. The referral summary below presents total earnings and the commission rate above the joined, verified and paying counts. The SVIP plan link and referred-friend filters remain available. The 3.4.0 Animation variant uses the same standard Invite friends layout.

Open VIP Benefits from the YouPage tier badge or Settings → Membership. Directly below the expiry, display a gift icon and “Includes 1 free month from referrals” or “Includes 3 free months from referrals”. Use the actual number of months credited to the current uninterrupted VIP period. An on-time renewal preserves this count. A new period after expiry starts at zero until another award arrives. Hide the link for Free, SVIP and VIP without qualifying months. Tapping it closes the modal and opens Invite friends. Back returns to the source page. The expiry already includes these months.

During [signup](../../3.4.0/?app=app30&jump=signup), search by username or code. Change the selection or skip before confirmation. Existing locked invite links stay locked. After confirmation, Back preserves the attribution. In [Settings](../../3.4.0/?app=app30&jump=settings), correct an invalid code in place. Block self-referrals, referrals to a direct invitee and changes after linking. Returning to a linked record is read-only.

In Settings, “Who invited you?” asks for the code. Keep “Check code” disabled while empty. Resolve a recognized code inline and show the owner’s photo, display name, username and “Valid code”. Place the permanence reminder above the named confirmation button, for example “Use Scarlette’s code”. Clearing or editing the code removes the previous match immediately. Checking a code never links an account. Confirm only the owner shown and revalidate eligibility on submission. Explain when VIP starts based on the invited user's verification status.

The selected compact Referral code design in 3.4.0 groups the recognized owner in a bordered card, explains the VIP benefit in a soft lavender card, and keeps the permanence reminder near the primary confirmation. After linking and award, the green benefit card shows the awarded month and expiry on separate lines. The 3.4.0 Animation variant uses the same layout.

Use the same flow on iOS and Android. Keep the primary action above the safe area, allow content to scroll on short phones and preserve the selection when returning from verification. On return or resume, refresh membership and referral status from the server. If status cannot be retrieved, keep the last confirmed state and retry the read. Never issue an award from a client retry.

### Inbox and push notifications

Use **Rewards and Membership** under Locals → Notifications → Notification Settings. Each eligible user receives their own inbox entry. When push is enabled, show one tappable banner per event. Dismissal keeps the entry unread. Opening either surface marks the same entry read and cannot change the award. Notifications never disclose another person's verification status.

| Trigger | Recipient and content | Tap destination |
| --- | --- | --- |
| Linked and verification still required | Invited friend only. **Your VIP is waiting** — Verify your identity now to claim your free month of VIP and enjoy all the perks. | Get verified. Approval adds VIP automatically without a separate claim. |
| First VIP award after approval or immediate verified linking | Invited friend. **You got 1 free month of VIP** with the new expiry. | Referral code → Your referral benefits |
| First VIP award for inviting a friend | Referrer. **You earned 1 free month of VIP** with the new expiry. | Invite friends |
| Existing VIP extended | Each eligible recipient with active VIP. **Your VIP was extended** with the extra month and updated end date. | Referral code for the invited friend, Invite friends for the referrer |

Send the verification reminder once when the link is confirmed. Skip it for verified users. Remove it on approval. Never send a VIP award to a skipped SVIP recipient. Keep both channels independent of MoonExe chat participation and wait for its welcome and chat banner to close before showing a VIP banner. Existing MoonExe history fixtures do not replay pushes.

Use **Features → Give VIP, Get VIP → KYC pending**, **KYC approved**, **Friend verified** or **3 verified friends** to preview each outcome. **View notifications** opens the current account’s inbox. The stacked scenario shows only the latest banner and keeps three separate records. The browser simulates an eight-second push inside the phone. Production must check account ownership and notification permission, deduplicate by referral, recipient and event, and resolve current state before routing a stale push.

#### Review both notification channels

Open **Features → Give VIP, Get VIP → Referral VIP scenarios → Notifications & push**. Choose a condition, then select **Open inbox** to inspect the notification without a banner or **Preview push** to simulate delivery. Each button starts a fresh example. Use **View notifications** to check the current example after a tap or dismissal without resetting its read state. The controls remain available in the example’s inbox and verification screen. Return to the feature entry to leave the example.

| Condition | Referral inbox rows | Push and destination |
| --- | --- | --- |
| KYC pending | One reminder | Opens identity verification |
| VIP received | One award | Opens the invited friend’s referral benefits |
| VIP extended | One extension | Opens the invited friend’s updated end date |
| VIP earned | One award | Opens Invite friends for the referrer |
| 3 months stacked | Three awards | Latest extension opens Invite friends |
| MoonExe · KYC pending | One reminder | Opens verification independently of chat |
| MoonExe · VIP received | One award | Opens referral benefits with the separate chat action |
| Push turned off | One award | Suppressed for this example only. The saved switch is unchanged. |
| Repeat approval | One original award | No repeat banner or grant |
| Friend not verified | None for the referrer | The invited friend alone receives the reminder |
| Invited friend has SVIP | None for the invited friend | Only the eligible referrer is rewarded |
| Referrer has SVIP | None for the referrer | Only the eligible invited friend is rewarded |
| Both have SVIP | None | Neither account receives a grant or banner |

For suppressed cases the panel explains why no banner appeared. If Rewards and Membership is off, turn it on in Notification Settings to review normal push delivery.

### Developer handoff

The prototype uses a browser-local referral ledger and simulated identities. The feature scenarios use temporary data. Opening another scenario replaces the fixture. Use the feature entry again to return to the regular account. Existing sample friends and previously linked sample accounts do not imply historical awards.

The Quick scenario tier controls can preview Free, VIP or SVIP even when an earned referral month is present. Selecting Free or VIP while Elite is active exits the Elite scenario and resets its level. Selecting Elite Active still grants the SVIP scenario. The manual tier and expiry preview does not modify the referral ledger. A new referral award, VIP purchase or referral scenario restores the applicable membership presentation.

Production should reconcile successful link creation and KYC approval in either order. Use stable account and referral IDs, check eligibility on the server, and store one outcome per referral and recipient. Serialize updates to each membership so concurrent approvals and paid renewals preserve all remaining time. Return the referrer, verification status, recipient outcome, earned-month count and effective expiry. Replayed events must return the existing result. Reconcile interrupted writes before reporting success. Keep packet and commission processing independent.

## Acceptance criteria and QA

Tested 22 December 2026 on Windows in the Orca embedded browser, local 3.4.0 working tree based on 8c15472. All identity, membership, payment and packet outcomes are simulated.

| ID | Setup and action | Expected result and recovery | Environment | Result |
| --- | --- | --- | --- | --- |
| VIP-01 | Email signup, demo OTP 123456, enter a name, skip optional fields, select SCAR88 and continue. Open Settings → Referral code. | Discover opens. Scarlette is linked and VIP is pending. Rejected KYC gives no time. Approving with the wallet off credits both accounts. | Browser, 390 × 844 | Pass. Both records gained one month and the same expiry persisted after reload. |
| VIP-02 | Settings · Add code. Try AC3N9, CATH3 and an unknown code, then JU4N7. | Show inline errors without linking. A verified account gets VIP immediately on a valid code. Back shows the same membership expiry. | Browser | Pass |
| VIP-03 | Signup · SCAR88 or KYC pending → Approve KYC → Repeat approval. | No award until approval. A retry keeps the same expiry and cannot add another month. KYC approved opens the completed state directly. | Browser | Pass |
| VIP-04 | 3 verified friends | Three months extend the existing 30 days of VIP. Show earned time, expiry, QR and payment earnings separately. | Browser | Pass |
| VIP-05 | SVIP member | Preserve SVIP and show the other party's one-month award. | Browser | Pass |
| VIP-06 | Link MoonExe at signup or in Settings. Send a message, then verify identity. | Chat and verification are independent. Only verification triggers the eligible VIP award. | Browser | Retest |
| VIP-07 | Check referral screens at 320 × 640 and 390 × 844. | No horizontal scroll. Short screens can scroll above the pinned onboarding action. | Browser | Pass |
| VIP-08 | Run `node --test tools/referral-vip.test.cjs tools/moon-referral.test.cjs`. | Cover calendar boundaries, membership periods, stacking, duplicate prevention, SVIP, recipient-specific notifications and message recording. | Local Node.js | 14 passed |
| VIP-09 | Concurrent approval, purchase, retry, delayed verification and account switching against real services | Durable grants exactly once per recipient and consistent expiry across devices. | Production backend, native iOS and Android | Untested |
| VIP-10 | Settings · Add code → KYC Not started → Use Scarlette’s code → Approved → Repeat approval | The pending record changes to VIP once and retains its expiry. | Browser | Pass |
| VIP-11 | Open Invite friends in 3.5.0, feature-trip and 3.3.0. | The first two share the 3.4.0 renderer and show the three-friend scenario. The older 3.3.0 flow has no VIP referral controls. | Browser | Pass |
| VIP-12 | Clear SCAR88, try invalid codes, enter ju4n7 and confirm Juan. Also test Moon and Scarlette. | Clear restores focus. Each valid owner matches the button. No membership change before confirmation. The permanence note fits on one line. | Browser, 320 × 640 and 390 × 844 | Pass |
| VIP-13 | Choose VIP benefits in Referral VIP scenarios to simulate three referral months and three days left. Tap the gift link, go Back, reopen the tier badge and tap Renew VIP. | Show the count below expiry alongside the renewal warning. Invite friends shows three earned months. Back returns to You. Renew VIP opens plan selection. | Browser, 320 × 640, 360 × 740, 375 × 667 and 390 × 844 | Pass. Layout checked at all four sizes, navigation at 390 × 844. |
| VIP-14 | Settings · Add code → Use Scarlette’s code → Back → Membership. Compare with Free, VIP without referrals and SVIP. | Show one free month only for the rewarded VIP. The gift link goes to Invite friends and Back returns to Settings. | Browser, 390 × 844 | Pass |
| VIP-15 | Tap the pending push, start verification, choose three sample photos and complete the simulated identity check. Open the success banner. | The reminder is replaced by one award. Tapping it opens the linked referral record with the VIP end date. | Windows, Orca Chromium at 390 × 844, pending banner also at 320 × 640 | Pass |
| VIP-16 | Dismiss the reminder. Open View notifications, follow the unread row and go Back. Disable Rewards and Membership and simulate Friend verified. | The dismissed reminder stays unread until opened. The referrer receives an inbox row without a push when muted. | Windows, Orca Chromium | Pass |
| VIP-17 | Re-enable push. Try stacked months, repeat approval, SVIP and a new MoonExe link. | Latest banner opens Invite friends. Locals bell shows three records. No duplicate or skipped-recipient push. Moon chat appears before VIP. | Windows, Orca Chromium | Pass |
| VIP-18 | Test device permissions, locked-screen delivery, signed-out routing and delivery retries. | Confirm authenticated routing and exactly-once event processing. | APNs, FCM, iOS and Android | Untested |
| VIP-19 | Run Open inbox and Preview push for every condition in the table. Tap each banner and the first referral row where present. | All 13 inbox counts match. Seven scenarios show a push and six suppress it. The nine scenarios with inbox records and all seven banners reach their intended destinations. | Windows, Orca Chromium, local 3.4.0 | Pass |
| VIP-20 | Select Elite Active, Elite 2, Free, Elite Active, VIP, SVIP and Free in Quick scenario. Also select VIP date scenarios and change tiers after previewing Friend verified. | The selected tier matches the quick scenario, lower tiers exit active Elite, and the referral records remain intact. Reopening Friend verified restores the award preview. | Windows, headless Chrome, 3.4.0 and 3.5.0 | Pass |
| VIP-21 | Open Settings · Add code. Clear the code, enter an invalid code, enter SCAR88, confirm, and preview pending KYC. | The compact owner and benefit cards fit the viewport; validation, linking, awarded expiry and pending status work. The 3.5.0 layout retains its earlier presentation. | Windows, headless Chrome, 320 and 390 CSS px | Pass |
| VIP-22 | Open Invite friends as VIP. Copy the code, use Share QR and Share link, open earnings, filter friends, open SVIP plans, change tier, and preview three earned months. | The unified card fits at both widths; existing action destinations and dynamic rewards are preserved. The 3.5.0 layout retains its earlier presentation. Share and clipboard were simulated in the browser. | Windows, headless Chrome, 320 and 390 CSS px | Pass |

## Decisions and open questions

| Date | Decision | Impact | Owner |
| --- | --- | --- | --- |
| 22 Dec 2026 | Grant automatically and show the offer on both referral pages. | No claim step for VIP. | Douglas |
| 22 Dec 2026 | Use the invited friend's KYC, include MoonExe, skip each permanent SVIP recipient independently. | Applies to signup and Settings, with stacking and replay protection. | Requester |
| 22 Dec 2026 | Include a push inviting the referred friend to verify now and claim the free month. | Supersedes the earlier inbox-only reminder. Verification remains the sole action. | Requester |
| 22 Dec 2026 | Prototype assumes a calendar month, preserving local time and clamping to the last valid day. | Confirm production timezone, month-end rules and any historical backfill before rollout. | Product and Engineering |
