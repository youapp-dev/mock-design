# Notifications · 3.4.0

Status &nbsp; Prototype in review\
Decision owner &nbsp; YouApp Product\
Reviewers &nbsp; Product, Design, Mobile Engineering, and QA

## Idea and evidence

Members need a place to recover updates after dismissing or missing a push. Locals already had an Announcement & Notification row. Product approved moving the inbox entry from Discover to the Locals header and expanding it to cover features across YouApp.

## Product definition

- **Locals → Notifications** is the primary entry. The bell sits beside the [Locals + menu](locals-actions-3.4.0.md) and stays visible across the All, Host, and Group tabs, including when chats are empty. Announcements appear in the same inbox.
- From 3.4.0 onward, entering from Locals opens **All**. **Unread** shows only unread updates. Switching filters preserves read state. Both filters use white rows with the date beside the title and the category below the message. Bold titles and a dot on the icon identify unread updates.
- Opening an update marks it read. Back preserves the filter and scroll position. In All, focus returns to the same update. In Unread, the opened row disappears and focus moves to the next row or the previous one at the end. When no unread updates remain, select All to review earlier updates. Leaving the inbox restores the Locals scroll position and bell focus.
- **Notification Settings** is available from the inbox and **YouPage → Settings → Preference**. The switches represent category-level push preferences. The inbox retains updates when a push category is off. Ordinary chat unread counts and mute settings retain their chat behavior.
- The normal entry uses the existing Locals access flow. The feature shortcut opens a signed-in review scenario. Personal notifications require a signed-in user. The Merchant catalog simulates an authorized operator. Native event ingestion, permissions, and push delivery need engineering verification.

## Event and destination coverage

[Open the Notifications prototype](../../3.4.0/?demo=notifications). **Features → Notifications → All Event Examples** exposes 179 examples across 22 feature families. Use **Feature** and **Outcome** to filter. The examples include action required, pending, successful, failed, cancelled, expired, refunded, and informational updates where those outcomes apply. The [event catalog](../../prototype/features/notifications/catalog.js) contains the individual events and destination keys.

| Feature family | Example destinations |
| --- | --- |
| Service and Experience Bookings | Booking details, host request status, review action, refund receipt, and expired booking recovery |
| Free Activities and Join Requests | Applicant list, activity update, and exact Activity listing |
| Host Applications and Listings | Application or listing status with the Host Dashboard action |
| Direct, Group, and Booking Chat | Direct, group, or booking conversation, seeded mention and reply anchors, missed call, invitation, and access-removed recovery |
| Discover Feed and People | Post and comment, follower profile, or People screen |
| Trips, Plans, and Leaderboard | Feature Trip availability recovery in standard 3.4.0. In 3.5.0, trip updates offer the dedicated Trips destination. |
| Scan & Pay | Pending, successful, failed, cancelled, expired, reversed, and refunded receipt examples. Expired attempts can open Scan to Pay again. |
| Wallet Top-Up and Fiat Wallet | Top-up receipt, Paydibs outcome, Fiat Wallet activation status, and fee reversal |
| SWAP and Convert & Pay | Swap receipt, refresh quote, and continue to the scanner from an action-required update |
| Send and Receive | Transfer status and receipt, incoming transfer outcomes, and signature expiry |
| Pay Bill and Mobile Reload | Biller or reload receipt and a route to the relevant payment flow when a new attempt is appropriate |
| Withdrawals and Travel Card | Withdrawal receipt and card waitlist or activation status |
| Red Packet and Lucky Draw | Existing packet screens for random, equal, and lucky examples, plus finalizing status, failed claims, fully claimed, cancellation, expiry, and refund |
| Rewards, Cashback, and Referral | Reward or referral status, cashback, Moon welcome packet eligibility and unavailable reward |
| [Give VIP, Get VIP](referral-vip-3.4.0.md) | Verification reminder, free month received, free month earned and VIP extension. Real prototype events open verification, Referral code or Invite friends. Catalog examples open a status preview. |
| VIP, SVIP, and Elite | Membership status and settings, including renewal, expiry, payment failure, and Elite review |
| Account, KYC, and Wallet Security | Verification or security status and recovery action |
| Merchant and Referral Operations | Verification, outlet, funding, pool, settlement, and reconciliation records with Merchant Dashboard action |
| Announcements and Coupons | Original announcement details, coupon list, and expired coupon status |
| Support and Reports | Support request status, Help Center, and unavailable content recovery |

## Navigation and recovery

Referral VIP events appear above the sample rows in Recent Updates. The Rewards and Membership switch controls their simulated banners. Dismissing a banner leaves its inbox record unread. Tapping either opens the relevant screen and marks that update read. An approved referral replaces the old verification reminder. A MoonExe chat alert takes precedence while visible.

The catalog uses stable event IDs. Existing bookings, receipts, chats, posts, packets, activity applicants, and announcements open their corresponding screens. Outcomes without a dedicated fixture use a feature-specific status or receipt preview with the event reference and a link to the existing feature where available. The simulator does not post a payment or grant a reward when an update opens. A retry action takes the member to the relevant flow.

Try [a direct link to an expired booking example](../../3.4.0/?demo=notifications&notification=booking-expired). Back returns to its inbox row. The prototype also includes expired items, removed group access, an empty inbox, loading, offline, and error with retry. Account preferences and unread state are in memory. Opening a scenario seeds its read state so reviewers can repeat it.

## Acceptance criteria and QA

| ID | Preconditions and steps | Expected result | Environment | Result |
| --- | --- | --- | --- | --- |
| AC-01 | Start in Discover, enter Locals, and tap the bell. Go back from the inbox. | Bell is beside the Locals + menu. Both controls have 44 px targets on a 320 px viewport. Back returns focus to the bell. | Orca Chromium on Windows | Pass |
| AC-02 | Open Booking rescheduled and go back. | Opens the Photography Course booking at 2:00 PM. Back focuses the same unread item after it becomes read. | Orca Chromium on Windows | Pass |
| Filter | Open Locals → bell → Unread, open the first update, then go back. Switch to All. | Unread drops from 11 to 10. All retains 14 updates. | Chrome on Windows, 3.4.0 and 3.5.0, 390 px | Pass |
| Empty Unread | In the expired scenario, open the only unread item and return. Choose All. | The empty message appears. All shows the read item. | Chrome on Windows, 3.4.0 and 3.5.0, 390 px | Pass |
| AC-03 | Filter the catalog to Scan & Pay and Expired. Open the receipt and tap Scan Again. | The only matching event opens receipt YA-SCAN-EXPIRED. Scan Again opens the Wallet scanner. | Orca Chromium on Windows, 1440 CSS px | Pass |
| AC-04 | Open the direct expired booking example. Use Back to Notifications and disable Bookings and Hosting pushes. | Shows recovery, restores the exact row, and retains it with the category off. | Orca Chromium on Windows, 1440 CSS px | Pass |
| AC-05 | Activate every event row by feature. | Every row reaches an existing feature screen, a simulated outcome with its reference, or a relevant recovery state. | Orca Chromium on Windows, 1440 CSS px | Pass, 175 events |
| AC-06 | Exercise Loading, Empty, Offline and Retry, Error and Retry, and Group Access Removed. | The inbox displays the requested state and recovers. Inaccessible group details remain unavailable. | Orca Chromium on Windows, 1440 CSS px | Pass |
| AC-07 | Open notifications from live pushes on signed-in and signed-out devices. | Active account authorization, deduplication, persisted read state, mute, permissions, and deep links follow the same product rules. | Native iOS and Android | Untested |
| AC-08 | Select Give VIP, Get VIP in the Feature filter. Open each of the four examples and go Back. | Each example opens a status preview and preserves the filtered list on return. | Windows, Orca Chromium, local 3.4.0 | Pass |

## Decisions and open questions

| Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- |
| Move the inbox to Locals. | Members can find conversations and app updates from the same tab. The old announcement entry is consolidated into the inbox. | YouApp Product approved. |
| Store and route events using the authoritative subject and reference. | Expiry, access changes, and retries use the current feature state and preserve the original record. | Mobile Engineering to confirm production contracts and role checks. |
| Confirm the native event sources and release flags. | Trips, merchant operations, and support examples depend on feature availability and backend coverage. | Product and Engineering to confirm before native handoff. |
