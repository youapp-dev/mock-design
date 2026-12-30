# Merchant listings

**Decision** ? 28 December 2026. The requester approved implementation in the web prototype. Product owns the interaction. Merchant Operations still needs to confirm evidence, review timing and access rules for production. Check the [3.4.0 search entry](../../3.4.0/?feature=merchant-listings&scenario=search) or open Features ? Merchant listings. Prototype coverage also includes 3.5.0 and 3.5.0 Changes.

## Entry points and identity

People who run a business need to associate the correct branch with their YouApp account. The previous combined search action asked them to search twice. Search results now offer **Add merchant**. The detail page places **Claim this business** in the last row of the contact card, below the phone number. The whole row opens the claim for that branch. Existing check-in and payment actions keep their visual priority.

Both Add merchant entry points open the existing self-registration application. The Elite referral flow stays separate. Business ? Merchant lists requests immediately. A location only becomes selectable on approval. Each row opens Merchant details and selects that location. Present each merchant once, with its own address or registration date. All approved locations use the same owner dashboard. Branch requests have separate review and rejection screens. No settlement, payments or customer data transfers are simulated.

## Decisions and reference

The [Google Maps claim flow](https://support.google.com/business/answer/2911778?hl=en) distinguishes adding a missing place from claiming an existing profile. Google chooses [available verification methods](https://support.google.com/business/answer/7107242?hl=en). A [request for ownership](https://support.google.com/business/answer/4566671?hl=en) goes to the existing owner. Three days without a response can make additional verification available.

YouApp proposes the following rules for a prototype session. A claim targets one location ID. The applicant confirms the existing branch using the self-registration fields described below. Verify the initial claim using the email on the listing. Corrections and reviews use the original prefilled form. Verification by business document is no longer part of a claim. The verified account and work contact serve different purposes. Claimant-entered addresses never receive the verification code. The prototype simulates codes, documents, review, owner decisions and notifications. Reset merchants clears session data. Reloading the shell also starts a fresh session.

## Claim merchant form · December 28, 2026

The existing branch card identifies the location. Its name, category, city and street address come from the listing. The requester chose to reuse the Merchant application fields and remove the role question for unclaimed locations. A successful claim grants owner access after approval. Already managed locations use the separate Request access flow.

- Require a 12-digit SSM number and a DuitNow QR image (JPEG or PNG up to 5 MB) for Claim merchant. Removing an upload requires a replacement before continuing. Keep cashback at 5 to 100 percent with up to two decimals and monthly sales optional.
- Prefill the signed-in name, read-only YouApp account, email and Malaysian WhatsApp number. Tap the dial code to choose a country by flag, name or dial code. Search by country or code, select a row to return or go back to keep the previous selection. Validate the national number against the selected country and include the dial code in review and submitted details. The claim contact is independent of the verified profile and wallet number. Allow an optional referring Elite handle. Require agreement to Merchant terms and the Privacy Policy before continuing.
- Continue opens email verification directly for the selected location. Show the OTP Verification modal above the dimmed, inert Claim merchant form with the number pad below the card. Enter demo code 123456 with the number pad, keyboard or paste. The sixth digit triggers verification automatically. An invalid code clears the boxes. Resend Again becomes available after 25 seconds or immediately on expiry. Cancel returns to the filled form. Verification opens Review request before submission. Back retains the draft. Review shows the supplied values and verification method. The simulated upload keeps only the filename in the draft.

In review and Rejected share the document artwork, centered title, guidance, branch card and reference row used for submission results. A clock marks a pending review and a red cross marks a rejection. Fixed footer actions depend on the review result. At shorter viewport heights the artwork shrinks so both actions stay visible.

View submitted details opens a read-only copy of the saved submission with the branch, reference, business and contact data. Back returns to In review. Cancel request appears as a secondary action in the footer. Confirming stops the review and releases the branch for a new claim. Keep request returns to the same pending reference.

## Merchant count in Quick scenario

Select **Merchant count** under Business role to open the Merchant tab. **Merchant status → Mixed** previews one active merchant at count 1, adds an In review claim at count 2 and a Rejected claim at count 3. Choosing Mixed directly opens the three-state comparison. **All active** uses the same count for approved locations. Sample rows are replaced when the preview changes. Submitted requests remain in the session.

Each active merchant opens the same owner dashboard with its own identity, location and cashback rate. The prototype uses sample financial and customer activity for preview locations. A newly approved real draft starts with empty activity. The In review row opens progress and cancellation. Rejected opens the reason and actions to request a review or contact support. Only approved locations can open the dashboard.

## Review scenarios

| Setup | Expected behaviour | Recovery |
| --- | --- | --- |
| Search results, No match, Add merchant | Search ? Merchants offers Add merchant. Business opens the same form. A similar listing opens its detail. | Change the address for another branch and confirm it. Reopen an exact match to prevent a duplicate. |
| Merchant detail, Claim merchant | Open the first caf?. Complete the business and contact fields and accept the merchant terms. Verify with demo code 123456 and submit for review. Only one pending request appears in Business. | Expired code ? Resend. Fix invalid fields, check the reference and contact data, reconnect after offline submission or cancel the request. |
| Already managed | Open the same café as Merchant detail. For a listing owned by someone else, the contact card ends at the phone number. Claim and access actions are hidden. | Merchant detail restores the unclaimed preview. My own approved listings open Manage merchant. |
| In review, Needs changes, Rejected | Open the request from the location or Business. Show its reference, reason and next action. | Request a review reopens the prefilled claim or application. Correct the fields and resubmit with the same reference. No extra evidence upload is required. |
| Approved, My merchants, [Switch merchants](../../3.4.0/?feature=merchant-listings&scenario=multiple) | Display at least two approved locations and a sample pending claim in a fresh preview. Tap any approved merchant row to select it and open its own details. Back returns to the list with the selected merchant marked Active. | Removed locations disappear from the approved list. Pending requests open their review status separately. |
| Notification, Reset merchants | Open the demo alert to see the corresponding request. Reset returns to search. | Use the same entry points to repeat the exercise. |

Chrome on Windows, December 28, 2026. Tested the OTP modal from Search through Review request, submission and View my merchants in 3.4.0, 3.5.0 and 3.5.0 Changes. Checked the page at 320, 375 and 390 px, including keypad entry, delete, invalid code, simulated expiry and resend in 3.4.0. The weekly Chrome suite passed all 35 entries, including Cancel and draft recovery. Email delivery is simulated.

## Browser verification

Windows Chrome prototype. Opened the pending and rejected rows in the mixed merchant scenario on 3.4.0, 3.5.0 and 3.5.0 Changes at 390 × 854, 375 × 812 and 320 × 640. Both screens showed the branch reference and both actions with no scrolling required for the demo locations.

Windows Chrome prototype. In 3.4.0, opened both a pending claim and a pending application, checked read-only details, verified the rejected footer and support form and resubmitted a corrected claim with the same reference. For the merchant application, checked the restored business name, selected sales range and cashback rate.

Windows Chrome prototype. Checked 1, 2, 3, 1, 3, 2 across 3.4.0, 3.5.0 and 3.5.0 Changes, including the third location’s details and returning to None. The weekly review checks pending requests separately from the count.

Chrome on Windows. Tested Switch merchants with the original merchant and a second branch on 3.4.0, 3.5.0 and 3.5.0 Changes. Verified that each row opens the matching branch, Back retains the selection, and the original merchant has its cashback dashboard. Checked request status, history and Add merchant separately in 3.4.0. The weekly suite passed all 35 entry points.

December 28, 2026 · Windows Chrome prototype. Opened Search, selected the first location and continued from claim details to email verification, review, submission and View my merchants in 3.4.0, 3.5.0 and 3.5.0 Changes. Checked layout at 320, 375 and 390 px. In 3.4.0, tested partial input, incorrect code, simulated expiry, resend, keeping the request and confirming cancellation. All 35 weekly preview entries passed.

Windows Chrome via Playwright. Search ? merchant details ? document verification ? review ? approval ? Business was exercised on 3.4.0, 3.5.0 and 3.5.0 Changes. In 3.4.0, checks also covered duplicate registration, changing a submitted application, access requests, manual evidence, withdrawal, switching, and removing access. Checked 320 px and standard phone widths. The weekly 3.4.0 suite covers the five direct merchant previews and verifies the transition from a single pending claim to a single authorised location.

Windows Chrome prototype. Checked Claim merchant in 3.4.0 and 3.5.0. Missing and invalid registration numbers, missing QR images, PDF uploads and removed uploads blocked progression. Verified country search by code and name, Back without changing the code, Singapore phone length validation and draft retention. Checked review with +60 and +65, the OTP flow, submitted data and country changes from Business after a revision request in 3.5.0. Measured the contact row at 320, 390 and 430 px. Checked the profile country picker separately with Indonesia. Verification and uploads are simulated.

The single session models one signed-in applicant and simulated reviewers. Native builds, real code delivery, access checks across accounts and review services require separate testing.
