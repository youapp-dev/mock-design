# Moon Referral Reward

Status &nbsp; Prototype implemented in 3.4.0\
Decision owner &nbsp; Client for campaign rules. Product, Finance, and Engineering for the funding and gas decisions.

## Idea and evidence

On December 3, 2026, the requester confirmed that both referral codes belong to Moon, whose YouApp username is `@moonexe`. New users who join through this referral become direct downlines of that account and qualify for a one-time reward.

## Product definition

- Accept `MOON` and `MOONEXE` case-insensitively during signup. Both resolve to the same account and reward. `MOONEXE` is a campaign alias handled by username referral search, so existing referral-code validation keeps its current length rules.
- Set campaign eligibility when signup completes. Store one claim per demo account across both aliases. Settings shows the linked referrer after signup.
- Pay a fixed 8.88 MYRT from the Moon pool into the user's active main wallet. Claiming preserves the referral relationship.
- Referral links and claim notifications are deferred.

## Design and implementation

[3.4.0 prototype](../../3.4.0/index.html) → Sign in / sign up → Who referred you? Enter either alias and select Moon to see the welcome gift card. Continue to YouPage. An active wallet shows its balance and the **Claim Now** reward card. An inactive wallet shows a locked wallet card and **Activate Wallet**. A disconnected wallet shows **Wallet session expired** and **Reconnect Wallet**. Activation and reconnection restore the ready card. **Claim Now** starts the simulated transfer immediately and shows a centered modal using the Receive notice style. The success modal opens the receipt or returns to YouPage. Processing prevents a second submission. A completed claim adds one wallet credit and removes the reward card. The linked referrer remains visible in Settings.

The prototype simulates pool availability and transfer outcomes. Campaign records are stored in the browser per demo account, and the credited transaction uses the existing receive history and receipt. Native wallets and production funding are outside the prototype.

| Scenario in Features → Moon Referral | Setup, outcome, and recovery |
| --- | --- |
| Signup · MOON, Signup · MOONEXE, Invalid Code | Populate the onboarding field. Both aliases resolve to the same row and reward. An unknown code shows no match and can be edited or skipped. |
| Settings · Enter Code | Open Referral code with MOON prefilled for an unlinked demo account. Either Moon code shows the signup-only message when submitted. The preview grants no reward or referral relationship. |
| Settings · Already Linked | Open the read-only referral page for a sample account linked to Moon through signup. |
| Wallet Inactive | Show the YouPage reward card with Activate Wallet. In the scenario, the action simulates activation and updates the card to Claim Now. |
| Wallet Needs Reconnect | Show the expired wallet card and **Reconnect Wallet**. The scenario action simulates reconnection and shows **Claim Now**. |
| Reward Not Claimed | Show the ready card. **Claim Now** starts processing immediately and displays the result in the centered modal. |
| Processing, Reward Received, Already Claimed | Inspect the processing and credited outcomes. Reward Received and Already Claimed can open the transaction receipt. The Processing scenario is held for review. |
| Reward Receipt | Open the existing receipt directly for the simulated 8.88 MYRT Moon transfer. Back returns to YouPage. |
| Claim Fails, Pool Runs Out During Claim | Open the processing modal and show the selected error. **Try Again** simulates successful recovery. Closing the pool error leaves the unavailable state visible on YouPage. |
| Reward Pool Empty | The YouPage reward card says Gift not available and offers no claim action. The account remains linked to Moon. |

## Acceptance criteria and QA

| ID | Expected result | Environment | Result |
| --- | --- | --- | --- |
| AC-01 | Both aliases resolve to Moon. Invalid code does not resolve. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-02 | New signup opens the inactive reward card. Existing wallet activation and confirmation return to the ready card. | Windows Chrome, local 3.4.0 prototype | Pass. Identity approval was preset during QA. Wallet OTP and confirmation were exercised. |
| AC-03 | One tap on Claim Now opens a centered processing modal and then the success modal. Completing the claim removes the card from YouPage and adds one 8.88 MYRT entry with a receipt. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-04 | Simulated transfer failure and unavailable pool retain eligibility and expose retry. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-05 | The campaign module and Features entry are absent in 3.2.0 and 3.3.0. | Windows Chrome, local prototype | Pass |
| AC-06 | Onboarding and YouPage reward cards fit at 320 px and 390 px. The cards align with neighboring content, and the claim CTA is at least 44 px high. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-07 | Production attribution, wallet signing, pool debit, and receipt integration. | Native iOS and Android builds | Untested |
| AC-08 | Scenario controls open signup, Settings entry and linked state, inactive and unclaimed YouPage, empty pool, reward received, and the receipt. Settings submission creates no reward and the receipt returns to YouPage. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-09 | Wallet and reward cards agree in the active, inactive, and reconnect scenarios. The centered claim modal fits at 320 px and 390 px. | Windows Chrome, local 3.4.0 prototype | Pass |

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 2026-12-03 | Moon is the referral name. `MOON` and `MOONEXE` both map to `@moonexe`. | One direct referral relationship and one reward per qualifying account. | Client confirmed. |
| 2026-12-03 | Should the pool be debited for actual gas or 2× gas? | The pool covers gas and the recipient receives 8.88 MYRT. The multiplier and any retained margin remain open. The prototype does not model a gas debit. | Finance and Engineering to confirm with Product. |
