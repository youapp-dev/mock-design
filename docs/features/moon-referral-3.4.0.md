# Moon Referral Reward

Status &nbsp; Prototype implemented in 3.4.0\
Decision owner &nbsp; Client for campaign rules. Product, Finance, and Engineering for the funding and gas decisions.

## Idea and evidence

On December 3, 2026, the requester confirmed that both referral codes belong to Moon, whose YouApp username is `@moonexe`. New users who join through this referral become direct downlines of that account and qualify for a one-time reward.

## Product definition

- Accept `MOON` and `MOONEXE` case-insensitively during signup. Both resolve to the same account and reward. `MOONEXE` is a campaign alias handled by username referral search, so existing referral-code validation keeps its current length rules.
- Set campaign eligibility when signup completes. Store one claim per demo account across both aliases. Settings shows the linked referrer after signup.
- Pay a fixed 8.88 MYRT from the Moon pool into the user's active main wallet. Claiming requires a signature and does not change the referral relationship.
- Referral links and claim notifications are deferred.

## Design and implementation

[3.4.0 prototype](../../3.4.0/index.html) → Sign in / sign up → Who referred you? Enter either alias and select Moon. Continue to the claim sheet. An inactive wallet uses the existing identity and activation flow. Completing activation returns to the claim. The YouPage claim action also provides a way back after closing the sheet or deferring activation. Canceling signing keeps the claim available. Processing prevents a second submission. A completed claim adds one wallet credit with a transaction receipt and shows Already Claimed when reopened.

The prototype simulates signature approval, pool availability and transfer outcomes. Campaign records are stored in the browser per demo account, and the credited transaction uses the existing receive history and receipt. No native wallet, actual signature, or production funding is involved.

| Scenario in Features → Moon Referral | Setup, outcome, and recovery |
| --- | --- |
| MOON, MOONEXE, Invalid Code | Populate the onboarding field. Both aliases resolve to the same row and reward. An unknown code shows no match and can be edited or skipped. |
| Wallet Inactive | Open the claim sheet for an eligible account without an active wallet. The scenario's Activate Wallet action simulates completion and reopens the claim. |
| Ready to Claim, Cancel Signature | Open the claim or start at the signature step. Cancel and reopen from YouPage to retry. |
| Processing, Received, Already Claimed | Inspect the processing and credited outcomes. Received and Already Claimed can open the transaction receipt. The Processing scenario is held for review. |
| Transfer Fails on Sign, Pool Unavailable on Sign | Confirm Sign to reproduce the error. Try Again returns to the claim, and a subsequent sign simulates successful recovery. |

## Acceptance criteria and QA

| ID | Expected result | Environment | Result |
| --- | --- | --- | --- |
| AC-01 | Both aliases resolve to Moon. Invalid code does not resolve. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-02 | New signup with MOONEXE opens the inactive claim. Existing wallet activation and confirmation return to the claim. | Windows Chrome, local 3.4.0 prototype | Pass. Identity approval was preset during QA. Wallet OTP and confirmation were exercised. |
| AC-03 | Canceling the signature leaves no credit. Submitting adds exactly one 8.88 MYRT entry and receipt. Reload shows Already Claimed. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-04 | Simulated transfer failure and unavailable pool retain eligibility and expose retry. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-05 | The campaign module and Features entry are absent in 3.2.0 and 3.3.0. | Windows Chrome, local prototype | Pass |
| AC-06 | Onboarding and claim sheet fit at 320 px and 390 px. The claim CTA is at least 44 px high. | Windows Chrome, local 3.4.0 prototype | Pass |
| AC-07 | Production attribution, wallet signing, pool debit, and receipt integration. | Native iOS and Android builds | Untested |

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 2026-12-03 | Moon is the referral name. `MOON` and `MOONEXE` both map to `@moonexe`. | One direct referral relationship and one reward per qualifying account. | Client confirmed. |
| 2026-12-03 | Should the pool be debited for actual gas or 2× gas? | The pool covers gas and the recipient receives 8.88 MYRT. The multiplier and any retained margin remain open. The prototype does not model a gas debit. | Finance and Engineering to confirm with Product. |
