# Give VIP, Get VIP

Status **Implemented in the 3.4.0 browser prototype. Production integration and native QA are open.**

Decision owner **Douglas, YouApp** for the offer. **Maul, Product and Design** for referral eligibility and review scenarios. Engineering owns production entitlement settlement.

## Idea and evidence

On 22 December 2026 Douglas requested a visible two-sided referral benefit for the next release. People sharing and entering codes could see payment rewards but had no way to tell whether either account would receive VIP. The offer should make the value of inviting a friend clear before signup and show the outcome after verification.

## Product definition

- A valid referral gives the friend and the referrer one free month of VIP each. The referred friend's approved identity check is the only verification trigger. A pending or rejected check leaves the referral linked. A later approval completes it.
- Accept one eligible referral during signup or in Settings before the first payment. If the friend is already verified when they link, apply both benefits immediately. Skipping, typing a code, or selecting a suggestion alone gives no benefit.
- A Free or expired member starts from the award time. For active VIP members, add one month to the current expiry, including paid time and previous rewards. Each distinct verified friend adds another month. No VIP claim, payment, wallet activation or referrer action is required.
- Evaluate each recipient independently. Permanent SVIP remains unchanged. The other recipient still qualifies. If both already have SVIP, record both skips and close the event.
- Existing referral commissions continue under their own rules. [MoonExe](moon-referral-3.4.0.md) receives the same VIP treatment. The 8.88 MYRT red packet still requires the chat and packet flow. Its deadline, funding, claim or expiry have no effect on VIP.
- Track valid links, verification completion, grants and SVIP skips by recipient. Check that duplicate grants per referral and recipient remain zero.

## Design and implementation

Open [3.4.0 → Features → Give VIP, Get VIP](../../3.4.0/?app=app30&jump=invite) or use You → Invite friends. The offer sits above the share code and QR. Earned months and expiry are separate from payment earnings. Settings → Referral code shows the benefit, a pending verification state, or the completed outcome. Settings → Membership shows the resulting tier and expiry.

Open VIP Benefits from the YouPage tier badge or Settings → Membership. Directly below the expiry, display a gift icon and “Includes 1 free month from referrals” or “Includes 3 free months from referrals”. Use the actual number of months credited to the current uninterrupted VIP period. An on-time renewal preserves this count. A new period after expiry starts at zero until another award arrives. Hide the link for Free, SVIP and VIP without qualifying months. Tapping it closes the modal and opens Invite friends. Back returns to the source page. The expiry already includes these months.

During [signup](../../3.4.0/?app=app30&jump=signup), search by username or code. Change the selection or skip before confirmation. Existing locked invite links stay locked. After confirmation, Back preserves the attribution. In [Settings](../../3.4.0/?app=app30&jump=settings), correct an invalid code in place. Block self-referrals, referrals to a direct invitee, changes after linking and new links after the first payment. Returning to a linked record is read-only.

In Settings, “Who invited you?” asks for the code. Keep “Check code” disabled while empty. Resolve a recognized code inline and show the owner’s photo, display name, username and “Valid code”. Place the permanence reminder above the named confirmation button, for example “Use Scarlette’s code”. Clearing or editing the code removes the previous match immediately. Checking a code never links an account. Confirm only the owner shown and revalidate eligibility on submission. Explain when VIP starts based on the invited user's verification status.

Use the same flow on iOS and Android. Keep the primary action above the safe area, allow content to scroll on short phones and preserve the selection when returning from verification. On return or resume, refresh membership and referral status from the server. If status cannot be retrieved, keep the last confirmed state and retry the read. Never issue an award from a client retry.

### Developer handoff

The prototype uses a browser-local referral ledger and simulated identities. The feature scenarios use temporary data. Opening another scenario replaces the fixture. Use the feature entry again to return to the regular account. Existing sample friends and previously linked sample accounts do not imply historical awards.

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
| VIP-06 | Features → Moon Referral. Select Moon at signup. Also try the Moon Settings code, open chat, send “Hi MoonExe!” and open the packet. | Both benefits are explained. VIP can settle before the chat. Opening the 8.88 MYRT packet leaves VIP expiry unchanged. | Browser | Pass |
| VIP-07 | Check referral screens at 320 × 640 and 390 × 844. | No horizontal scroll. Short screens can scroll above the pinned onboarding action. | Browser | Pass |
| VIP-08 | Run `node --test tools/referral-vip.test.cjs tools/moon-referral.test.cjs`. | Cover calendar boundaries, active and expired memberships, current-period counts, stacking, duplicate prevention, all SVIP combinations and packet rules. | Local Node.js | 13 passed |
| VIP-09 | Concurrent approval, purchase, retry, delayed verification and account switching against real services | Durable grants exactly once per recipient and consistent expiry across devices. | Production backend, native iOS and Android | Untested |
| VIP-10 | Settings · Add code → KYC Not started → Use Scarlette’s code → Approved → Repeat approval | The pending record changes to VIP once and retains its expiry. | Browser | Pass |
| VIP-11 | Open Invite friends in 3.5.0, feature-trip and 3.3.0. | The first two share the 3.4.0 renderer and show the three-friend scenario. The older 3.3.0 flow has no VIP referral controls. | Browser | Pass |
| VIP-12 | Clear SCAR88, try invalid codes, enter ju4n7 and confirm Juan. Also test Moon and Scarlette. | Clear restores focus. Each valid owner matches the button. No membership change before confirmation. The permanence note fits on one line. | Browser, 320 × 640 and 390 × 844 | Pass |
| VIP-13 | Choose VIP benefits in Referral VIP scenarios to simulate three referral months and three days left. Tap the gift link, go Back, reopen the tier badge and tap Renew VIP. | Show the count below expiry alongside the renewal warning. Invite friends shows three earned months. Back returns to You. Renew VIP opens plan selection. | Browser, 320 × 640, 360 × 740, 375 × 667 and 390 × 844 | Pass. Layout checked at all four sizes, navigation at 390 × 844. |
| VIP-14 | Settings · Add code → Use Scarlette’s code → Back → Membership. Compare with Free, VIP without referrals and SVIP. | Show one free month only for the rewarded VIP. The gift link goes to Invite friends and Back returns to Settings. | Browser, 390 × 844 | Pass |

## Decisions and open questions

| Date | Decision | Impact | Owner |
| --- | --- | --- | --- |
| 22 Dec 2026 | Grant automatically and show the offer on both referral pages. | No claim step for VIP. | Douglas |
| 22 Dec 2026 | Use the invited friend's KYC, include MoonExe, skip each permanent SVIP recipient independently. | Applies to signup and Settings, with stacking and replay protection. | Requester |
| 22 Dec 2026 | Prototype assumes a calendar month, preserving local time and clamping to the last valid day. | Confirm production timezone, month-end rules and any historical backfill before rollout. | Product and Engineering |
