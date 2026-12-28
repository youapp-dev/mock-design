# Merchant listings

**Decision** ? 28 December 2026. The requester approved implementation in the web prototype. Product owns the interaction. Merchant Operations still needs to confirm evidence, review timing and access rules for production. Check the [3.4.0 search entry](../../3.4.0/?feature=merchant-listings&scenario=search) or open Features ? Merchant listings. Prototype coverage also includes 3.5.0 and 3.5.0 Changes.

## Entry points and identity

People who run a business need to associate the correct branch with their YouApp account. The previous combined search action asked them to search twice. Search results now offer **Add merchant**. The detail page places **Claim this business** in the last row of the contact card, below the phone number. The whole row opens the claim for that branch. Existing check-in and payment actions keep their visual priority.

Both Add merchant entry points open the existing self-registration application. The Elite referral flow stays separate. Business ? Merchant lists requests immediately. A location only becomes selectable on approval. Switching changes the name, role and branch summary. The original merchant keeps its existing controls. Newly approved locations have a summary only. No settlement, payments or customer data transfers are simulated.

## Decisions and reference

The [Google Maps claim flow](https://support.google.com/business/answer/2911778?hl=en) distinguishes adding a missing place from claiming an existing profile. Google chooses [available verification methods](https://support.google.com/business/answer/7107242?hl=en). A [request for ownership](https://support.google.com/business/answer/4566671?hl=en) goes to the existing owner. Three days without a response can make additional verification available.

YouApp proposes the following rules for a prototype session. A claim targets one location ID. The applicant supplies a name, work email, phone number and role. Representatives add a letter of authority. Confirm access through a pre-existing business contact or provide a business document. The verified account and work contact serve different purposes. Claimant-entered addresses never receive the verification code. The prototype simulates codes, documents, review, owner decisions and notifications. Reset merchants clears session data. Reloading the shell also starts a fresh session.

## Review scenarios

| Setup | Expected behaviour | Recovery |
| --- | --- | --- |
| Search results, No match, Add merchant | Search ? Merchants offers Add merchant. Business opens the same form. A similar listing opens its detail. | Change the address for another branch and confirm it. Reopen an exact match to prevent a duplicate. |
| Merchant detail, Claim merchant | Open the first caf?. Complete the role and contact form. Use demo code 123456 or sample proof. Only one pending request appears in Business. | Expired code ? Resend. Fix invalid fields, replace evidence, reconnect after offline submission or withdraw the request. |
| Already managed | Choose Manager or Owner. Show the current owner only the name, role and message. Use Owner inbox to respond. | No response or a decline allows manual review. Transferring ownership requires additional evidence before approval. |
| In review, Needs changes, Declined | Open the request from the location or Business. Show its reference, reason and next action. | Correct evidence or edit the application and resubmit under the same reference. Declined claims can request a manual review. |
| Approved, My merchants, Switch merchants | An approved location appears once under My merchants. Choose an active store to switch context. Open the store again to manage it. | Remove access hides the store from the picker. Remaining stores stay available. Check request history for prior outcomes. |
| Notification, Reset merchants | Open the demo alert to see the corresponding request. Reset returns to search. | Use the same entry points to repeat the exercise. |

## Browser verification

Windows Chrome via Playwright. Search ? merchant details ? document verification ? review ? approval ? Business was exercised on 3.4.0, 3.5.0 and 3.5.0 Changes. In 3.4.0, checks also covered duplicate registration, changing a submitted application, access requests, manual evidence, withdrawal, switching, and removing access. Checked 320 px and standard phone widths. The weekly 3.4.0 suite covers the five direct merchant previews and verifies the transition from a single pending claim to a single authorised location.

The single session models one signed-in applicant and simulated reviewers. Native builds, real code delivery, access checks across accounts and review services require separate testing.
