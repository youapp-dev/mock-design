# Deeplink · 3.4.0

Status: In review · Product decision owner: requester · Reviewers: Product, Design, Mobile Engineering and QA

## Idea and evidence

On 29 December 2026 Product requested a single weekly review for recipients opening shared links outside YouApp or in chat. A generic share URL loses which listing was shared. A Feed link and a service link can refer to the same listing but need different screens.

## Product definition

- Open [Features → This week in 3.4.0 → Deeplink](../../3.4.0/?feature=deeplink). The default is a signed-in Android recipient opening a WhatsApp service link. Tap the card, or choose **Open link**. **Show source** restarts the selected example.
- **View all deeplinks** opens the [searchable directory](../../prototype/features/deeplink/) in another tab. It lists the name, illustrative URL and share location. Select an example to open the local prototype destination. These are sample contracts, not production domains or an assertion that every sender flow has shipped.
- The 31 review cases include profiles, listings, posts, travel cards, group invites, referrals, packets and shared transaction cards. Travel uses the separate Feature Trip design. Six **Proposed** examples cover festive packets, campaigns, requests for payment, booking and trip invitations and links to individual messages. They do not confirm, join or pay on tap.

## Design and implementation

Select Android or iOS, a link type, source, recipient, app state and link condition. The address bar preserves the selection. Changing an option resets the preview. External examples simulate WhatsApp, Telegram and an embedded browser with **Open in YouApp**. Cold, background and foreground launches use different transitions to the same destination; the browser does not launch or suspend an OS process.

- Android: verified App Links. If not installed, simulate Google Play and restore the pending link on open. iOS: Universal Links. After the App Store simulation, explicitly reopen the link. Signed-out users continue with a demo account; never request credentials here.
- In-app: personal, group and booking chats use the existing conversation UI. The recipient is already signed in. Tap a card or paste a supported URL in a text message. Back returns to that conversation and scroll position. Unrelated web links stay external.
- Preserve [Seamless Referral](seamless-referral-3.4.0.md) confirmation, KYC, attribution and MoonExe rules. Choose same or different referrer to review existing attribution. A group invitation opens Join Group, not automatic membership. Members open the room. Review KYC and reset cases separately.
- A packet opens the receive screen, not a claim. Claimed, expired and exhausted previews must not change balances. Shared receipts and moments show example published fields, not private wallet history. A link cannot authorize a financial action.
- Invalid, unavailable, expired and restricted states explain why the content cannot open. Back returns to the source. Offline recovery retries the same destination with simulated connectivity restored. Newly created packet and group tokens exist only in the current prototype session; another session cannot retrieve private data. Use directory examples for repeatable reviews.

## Acceptance criteria and QA

| ID | Steps | Expected result |
| --- | --- | --- |
| DL-01 | From the weekly panel open the source, then its card. Compare a service and its Feed post. | Exact detail screen, no intermediate Home or login for a signed-in user. |
| DL-02 | Open the directory in a new tab. Search, filter, clear and open an example. | Three readable fields per link, proposed entries identified, review tab retained. |
| DL-03 | Switch chat sources, tap a card and return. Paste a supported link. | Same destination, conversation and position restored. |
| DL-04 | Switch platforms, app state and recipient; try invalid, unavailable, restricted, expired and offline links. | Correct handoff or actionable recovery, with the original target preserved. |
| DL-05 | Review group, referral and packet variants and shared receipts. | Membership, confirmation and claim restrictions remain in force; private balances are absent. |

### Browser results · 29 December 2026

- Local Chrome on macOS, 1160 × 914: passed DL-01–05 in the browser simulation. Opened the weekly feature through the root redirect, exercised the 37 choices, filtered the directory and opened its Service example in a new tab. Checked copied service links in another tab, sharing to a group and opening a personal post through Telegram.
- Selected both simulated platforms and each app state. Checked demo installation, sign-in, link error states, offline retry, Back with scroll restoration in three chat types, pasted text links, joining a group and an activity group, KYC and member variants, referral confirmation, same and different referrers, MoonExe chat and all three packet modes with terminal states.
- Chrome at 390 × 844: opened the drawer and navigated through **Open link**. At 320 px: checked directory width. Native iOS, Android, production link verification and cross-device token resolution: **Untested**.

## Decisions and open questions

Mobile Engineering must verify domain ownership, associated domains, launch handling, account and resource authorization, token lifetime, and real third-party client behavior on both platforms. Browser previews do not establish native readiness. Product approval is still needed for the six proposals and group packet forwarding policy.
