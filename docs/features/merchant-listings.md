# Merchant listings

**Decision** ? 28 December 2026. The requester approved implementation in the web prototype. Product owns the interaction. Merchant Operations still needs to confirm evidence, review timing and access rules for production. Check the [3.4.0 search entry](../../3.4.0/?feature=merchant-listings&scenario=search) or open Features ? Merchant listings. Prototype coverage also includes 3.5.0 and 3.5.0 Changes.

## Entry points and identity

People who run a business need to associate the correct branch with their YouApp account. The previous combined search action asked them to search twice. Search results now offer **Add merchant**. The detail page places **Claim this business** in the last row of the contact card, below the phone number. The whole row opens the claim for that branch. Existing check-in and payment actions keep their visual priority.

Both Add merchant entry points open the existing self-registration application. The Elite referral flow stays separate. Business ? Merchant lists requests immediately. A location only becomes selectable on approval. Switching changes the name, role and branch summary. The original merchant keeps its existing controls. Newly approved locations have a summary only. No settlement, payments or customer data transfers are simulated.

## Decisions and reference

The [Google Maps claim flow](https://support.google.com/business/answer/2911778?hl=en) distinguishes adding a missing place from claiming an existing profile. Google chooses [available verification methods](https://support.google.com/business/answer/7107242?hl=en). A [request for ownership](https://support.google.com/business/answer/4566671?hl=en) goes to the existing owner. Three days without a response can make additional verification available.

YouApp proposes the following rules for a prototype session. A claim targets one location ID. The applicant confirms the existing branch using the self-registration fields described below. Verify the initial claim using the email on the listing. Documents are reserved for changes, ownership transfers and appeals. The verified account and work contact serve different purposes. Claimant-entered addresses never receive the verification code. The prototype simulates codes, documents, review, owner decisions and notifications. Reset merchants clears session data. Reloading the shell also starts a fresh session.

## Claim merchant form · December 28, 2026

The existing branch card identifies the location. Its name, category, city and street address come from the listing. The requester chose to reuse the Merchant application fields and remove the role question for unclaimed locations. A successful claim grants owner access after approval. Already managed locations use the separate Request access flow.

- Use the same optional 12-digit SSM number, optional DuitNow QR image (JPEG or PNG up to 5 MB), cashback percentage (5 to 100 with up to two decimals) and optional monthly sales range as self-registration.
- Prefill the signed-in name, read-only YouApp account, email and Malaysian WhatsApp number. Allow an optional referring Elite handle. Require agreement to Merchant terms and the Privacy Policy before continuing.
- Continue opens email verification directly for the selected location. Open OTP Verification as a full page with the Claim merchant header and a number pad at the bottom. Back and Cancel both return to the populated form. Enter demo code 123456 with the number pad, keyboard or paste. The sixth digit triggers verification automatically. An invalid code clears the boxes. Resend Again becomes available after 25 seconds or immediately on expiry. Cancel returns to the filled form. Verification opens Review request before submission. Back retains the draft. Review shows the supplied values and verification method. The simulated upload keeps only the filename in the draft.

In review shows one status heading, a notification message and a single card containing the branch and request reference. View my merchants opens Business. Cancel request appears as a secondary action in the footer. Confirming stops the review and releases the branch for a new claim. Keep request returns to the same pending reference.

## Review scenarios

| Setup | Expected behaviour | Recovery |
| --- | --- | --- |
| Search results, No match, Add merchant | Search ? Merchants offers Add merchant. Business opens the same form. A similar listing opens its detail. | Change the address for another branch and confirm it. Reopen an exact match to prevent a duplicate. |
| Merchant detail, Claim merchant | Open the first caf?. Complete the business and contact fields and accept the merchant terms. Verify with demo code 123456 and submit for review. Only one pending request appears in Business. | Expired code ? Resend. Fix invalid fields, replace evidence, reconnect after offline submission or cancel the request. |
| Already managed | Choose Manager or Owner. Show the current owner only the name, role and message. Use Owner inbox to respond. | No response or a decline allows manual review. Transferring ownership requires additional evidence before approval. |
| In review, Needs changes, Declined | Open the request from the location or Business. Show its reference, reason and next action. | Correct evidence or edit the application and resubmit under the same reference. Declined claims can request a manual review. |
| Approved, My merchants, Switch merchants | An approved location appears once under My merchants. Choose an active store to switch context. Open the store again to manage it. | Remove access hides the store from the picker. Remaining stores stay available. Check request history for prior outcomes. |
| Notification, Reset merchants | Open the demo alert to see the corresponding request. Reset returns to search. | Use the same entry points to repeat the exercise. |

Chrome on Windows, December 28, 2026. Tested the OTP page from Search through Review request, submission and View my merchants in 3.4.0, 3.5.0 and 3.5.0 Changes. Checked the page at 320, 375 and 390 px, including keypad entry, delete, invalid code, simulated expiry and resend in 3.4.0. The weekly Chrome suite passed all 35 entries, including Cancel and draft recovery. Email delivery is simulated.

## Browser verification

December 28, 2026 · Windows Chrome prototype. Opened Search, selected the first location and continued from claim details to email verification, review, submission and View my merchants in 3.4.0, 3.5.0 and 3.5.0 Changes. Checked layout at 320, 375 and 390 px. In 3.4.0, tested partial input, incorrect code, simulated expiry, resend, keeping the request and confirming cancellation. All 35 weekly preview entries passed.

Windows Chrome via Playwright. Search ? merchant details ? document verification ? review ? approval ? Business was exercised on 3.4.0, 3.5.0 and 3.5.0 Changes. In 3.4.0, checks also covered duplicate registration, changing a submitted application, access requests, manual evidence, withdrawal, switching, and removing access. Checked 320 px and standard phone widths. The weekly 3.4.0 suite covers the five direct merchant previews and verifies the transition from a single pending claim to a single authorised location.

The single session models one signed-in applicant and simulated reviewers. Native builds, real code delivery, access checks across accounts and review services require separate testing.
