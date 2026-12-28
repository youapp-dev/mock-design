# Seamless Referral and personalized onboarding

Status **In review in the 3.4.0 browser prototype. Native integration and device QA are open.**

Decision owners **Douglas, YouApp** for acquisition and **Maul, Product and Design** for signup, routing and the signed-in experience. Engineering owns link verification, attribution and account settlement.

## Idea and evidence

On 4 and 22 December 2026 Douglas asked how QR and copied codes could simplify referral signup. On 23 December Maul described the Vanilla Crepe example. Carry the inviter from scan through signup, then welcome the customer on the relevant page. Track successful links per opened invitation, signups requiring manual recovery, first destination engagement and KYC completion by platform. Monitor accidental reassignment and duplicate rewards. Both must remain zero.

## Product definition

- Open [3.4.0 → Features → Seamless Referral](../../3.4.0/?app=app30&jump=seamless-referral), or use You → Referral QR or [Invite friends](../../3.4.0/?app=app30&jump=invite) → View referral QR. People → My QR also shares the personal invitation. Payment QR behavior stays separate.
- The same flow is available in [3.5.0 → Features → Seamless Referral](../../3.5.0/?app=app30&jump=seamless-referral). Generated QR and invitation URLs use the selected artifact's release path. The automated browser suite exercises both releases.
- Share QR & link sends the QR poster as a PNG together with the invitation URL. If file sharing is unsupported, share the URL alone. If sharing is unavailable, copy the URL. Cancelling the share sheet stops the action. Save image downloads a PNG. Copy code copies the short code. A code on its own identifies the referrer and uses their default destination. The URL also preserves a specific destination chosen before sharing.
- Personal referral entry points prioritize active Elite membership over approved Host status. An active Elite shares a merchant invitation, defaulting to their first available merchant, with their profile as a fallback. An approved Host without active Elite membership shares a service invitation. Other accounts share a personal invitation. The prototype uses Kedai Kopi Lima and Dim Sum Garden as sample Elite destinations and Elsa's photography listings as Host destinations. All share variants retain the account's own referral code and attribution.
- Referral QR places **Share QR & link** above **Save image**. Use **Scan · installed** in the scenario panel to play the recipient in the same browser and switch sender personas. Opening a generated URL in a fresh session starts the actual browser signup flow. A localhost URL works only where that server is accessible.
- Keep the first valid pending invitation during signup. Back and OTP edits preserve it. A second link cannot override it. A confirmed referral is permanent. A different destination never transfers referral credit. Scanning alone does not award VIP, book a service, follow a host or enroll the visitor in a loyalty program.
- Apply [Give VIP, Get VIP](referral-vip-3.4.0.md) to the recorded inviter and friend. Award once after the friend passes KYC, including immediate settlement for an already verified friend. Preserve stacking, independent SVIP skips and [notification rules](notifications-3.4.0.md). Defer the VIP banner while the welcome or referral notice is visible.

## Design and implementation

| Sender scenario | Link and destination | Recovery |
| --- | --- | --- |
| Personal QR | [Elsa](../../3.4.0/?ref=AC3N9) → Discover for a new user, profile for a returning user | Discover |
| Merchant QR | [Kedai Kopi Lima](../../3.4.0/?ref=KOPI5&to=px-kopi) → Merchant Detail | Discover |
| Host · service | [Lucas](../../3.4.0/?ref=LUCAS&to=s-pb1) → Pickleball Fundamentals Clinic. Tap After signup to choose another service or the host profile. | Highest-booked available service, then host profile |
| Host · activity | [Ismaul](../../3.4.0/?ref=WALK&to=e-batu) → available heritage walk | Host profile |
| Elite · shops | [Scarlette](../../3.4.0/?ref=SCAR88&to=px-dimsum) → selected café, restaurant or profile | Elite profile |
| Connected user | [Juan](../../3.4.0/?ref=JU4N7&to=px-dimsum) → Dim Sum Garden or profile | User profile |
| MoonExe | [MoonExe](../../3.4.0/?ref=MOONEXE) → existing [Moon welcome and chat campaign](moon-referral-3.4.0.md) for new users | Returning users keep their current campaign status. Settings linking confirms the referral and offers Open chat. |

### Recipient behavior

1. **New account.** Show the inviter and photo at signup. Use Apple, Google or email and demo OTP 123456. Complete name and skip or complete date of birth and gender. Review the filled code and owner, then tap Join YouApp. Show one welcome on the loaded destination. Closing or continuing leaves that destination available. Back from detail opens Discover. The welcome preview shortcut only demonstrates the visual state.
2. **Signed in without a referrer, before first payment.** Open the existing Settings → Referral code screen with the scanned code, valid owner and applicable benefit. Confirm referral commits once. For an ordinary invite, open the destination and show confirmation. For Moon, retain the existing linked Settings record and chat entry. Back without confirming leaves the account unlinked. Manual corrections follow the normal Settings validation rules.
3. **Signed in with a different referrer.** Open the scanned destination and identify the original referrer in a small modal. Dismiss it to continue. Keep the original record, VIP dates and notifications. The same referrer opens the destination silently. Compare canonical owners, including MOON and MOONEXE.
4. **Signed in after a payment without a referrer.** Open the destination and explain that the window to add a code has closed. Never create a referral. OTP 111111 exercises returning-account routing using the configured account state.
5. **Recovery.** Invalid, self and lost invitations offer manual entry or Skip. Retry reopens the invitation after a simulated connection failure. A missing destination must not invalidate an eligible inviter.

### Platform handoff

- Use verified [Android App Links](https://developer.android.com/training/app-links) and [Apple Universal Links](https://developer.apple.com/documentation/xcode/allowing-apps-and-websites-to-link-to-your-content). Resolve one stable inviter ID and an allowed listing or merchant ID on the server. Recheck account identity, current referrer, direct invitees, payment eligibility, destination ownership and availability at confirmation. Commit atomically per recipient and return the existing owner on a race.
- Android fresh install simulates [Play Install Referrer](https://developer.android.com/google/play/installreferrer) restoration. iOS simulates explicit Copy code & install, Open YouApp, then Paste referral code. Allow manual entry, reopening the original link or scanning again. Do not read clipboard contents silently.
- Browser examples use ref and to query parameters, sample accounts and same-tab storage. The signup session and pending invitation are simulated. The preview switches sides without contacting an app store or sharing a real account. Production guest detection, phone camera handling, deferred installation, merchant connections, booking ranking, offline retry and clipboard recovery need native and backend integration. Store only an invitation reference across install and authentication.

## Acceptance criteria and QA

Run `node tools/preview-server.cjs` and `python tools/qa-seamless-referral.py` with Windows Chrome, Python Playwright, Pillow and zxing-cpp. For each case select a sender first. Repeat with the destination selector where available.

| ID | Setup and interaction | Expected result | Browser QA on 23 Dec 2026 |
| --- | --- | --- | --- |
| SR-01 | You → Referral QR, Invite friends → View referral QR, Save image, seven sender choices | QR decodes to the selected owner and destination. Saving returns a PNG. | Passed in Chrome 159 |
| SR-02 | Scan · installed, Referral applied, Resume signup, Welcome preview | Signup retains the inviter. Complete signup once and close the welcome. Check Back. | Passed for seven senders, including Moon |
| SR-03 | Android · install, iOS · install, Paste unavailable, Offline · retry | Restore the invitation or offer manual recovery without blocking signup. | Passed as browser simulations |
| SR-04 | Lost after install, Invalid link, Own code, Scan twice, Two different QRs, Manual code first | Invalid input stays recoverable. The first valid choice wins. | Passed as browser simulations |
| SR-05 | No referrer · verified / KYC pending, Confirm referral, Back | No link before confirmation. Verified recipients get VIP immediately. Pending recipients have a verification reminder. Back creates no link. | Passed in Chrome |
| SR-06 | Different referrer, Same referrer | Preserve the original owner and open the destination. Show only the applicable notice. | Passed in Chrome across seven senders |
| SR-07 | Unavailable destination, Top service fallback, Elite with a second merchant | Open the profile, sample top service or selected shop and keep the correct owner. | Passed as browser simulations |
| SR-08 | QR, signup, review, welcome and confirmation at 320 × 640, 375 × 667, 390 × 844 and 430 × 932 | No horizontal overflow. The welcome CTA stays clear of prototype controls. | Checked in Chrome responsive view |
| SR-09 | Scan physical printouts and open links in Safari, Chrome and messaging apps on real iOS and Android devices | Test installed, fresh install, cancelled paste, authentication, duplicate confirmation and production rewards. | Untested on native builds |
| SR-10 | Open Referral QR, choose MoonExe, tap Share QR & link with and without file support, then Save image. | Share the PNG and matching URL when supported, otherwise share the URL. Save image downloads the PNG. | Windows headless Chrome at 390 x 824 and 320 x 640. Checked layout at both sizes, intercepted both share payloads and verified the PNG download at 320. Native share targets untested. |
| SR-11 | Open Referral QR for each of the seven sender personas at 320×640, 375×667, 390×844, and 430×932 CSS px. | The QR card, destination when applicable, and both footer actions fit within one viewport without scrolling. | Previous three-button layout passed at all four sizes. See SR-10 for two-button coverage. Native device QA remains open. |
| SR-12 | Set Host to Approved and Elite to Active, then open YouPage → Referral QR. Select a second merchant and run Scan · installed through signup. Repeat with Host only, Elite only, neither, ended Elite, and no merchants. | Active Elite takes priority. The shared link preserves the selected destination and the account's referral code. Signup opens the selected merchant. Host-only and inactive Elite use Host destinations when approved, and accounts without either role use the personal QR. Elite without merchants uses the profile. | Passed in Windows headless Chrome using generated share links and simulated recipient signup. Native QA remains open. |
| SR-13 | In Features → Seamless Referral, select personal code AC3N9 and No VIP promo. Tap Join YouApp and simulate identity approval. Select Referral applied to restore the promotion. | Keep the inviter, code and lock note. Omit the VIP benefit from review and welcome. Verification grants no referral VIP and sends no VIP notice. Referral applied restores the offer. | Passed on 28 Dec 2026 in Windows headless Chrome for 3.4.0 and 3.5.0. Checked review layout and signup at 320×640, 390×844 and 440×930 phone frame sizes. |

## Decisions and open questions

| Date | Decision | Owner |
| --- | --- | --- |
| 23 Dec 2026 | Keep referral attribution independent of the shared destination. Show one personalized welcome for new accounts. | Maul |
| 23 Dec 2026 | Prefill eligible returning accounts. For a conflicting referral, preserve the original owner and identify them on the requested destination. | Maul |
| 23 Dec 2026 | Prototype assumptions include silent same-owner scans, a first-payment notice, and a sample top service. Confirm native install behavior and the live ranking source before release. | Product and Engineering |
