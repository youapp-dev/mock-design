# YouApp 3.4.0 release checklist

Status — Current web prototype and proposed engineering scope
Decision owner — Engineering release owner, name pending

## Schedule

Deploy Store, Tech Complete, QA & Bugfix start, and QA & Bugfix end are all TBD. The version is Planned. Work items are To Do until engineering confirms delivery state. The calendar receives milestones when dates are entered.

## Scope

The [Tech Timeline](../../timeline/) now lists 20 features. The original seven engineering features retain their 14 user stories and 32 FE or BE work items. The 13 additional prototype flows have review stories and preview links. Engineering will confirm the work item breakdown. [Feature Trip](../../feature-trip/) preserves the previous 3.4.0 artifact and is the behavior reference for this checklist. The current [3.4.0 prototype](../../3.4.0/) uses the 3.3.0 artifact as its baseline.

| Feature | Entry point and scope |
| --- | --- |
| Locals actions | Features → Locals actions. Open the + menu in All, Host, and Group, including empty, loading, and error states. Verify each route and return. [Flow and QA](locals-actions-3.4.0.md) |
| Seamless Referral | Features → Seamless Referral. Check the seven QR owners, install simulations, welcome destinations, signed-in confirmation, existing-referrer notices and payment eligibility. [Flow and QA](seamless-referral-3.4.0.md) |
| Trips, Leaderboard & Inbox | Features → Trips. Verify Trips, Plans, Leaderboard, and Inbox entry and return. [Trips decisions](trips.md) |
| Crypto Receive Notice | Features → Receive. Verify YouApp Wallet, MetaMask, and OKX notices, lifecycle recovery, and duplicate handling. [Receive spec](crypto-receive-notice.md) |
| Give VIP, Get VIP | Features → Give VIP, Get VIP. Check signup and Settings codes, pending and approved KYC, repeat approval, three stacked months, individual SVIP skips and the separate MoonExe packet. [Referral VIP spec](referral-vip-3.4.0.md) |
| Moon Referral & Welcome Red Packet | Features → Moon Referral. Verify signup and Settings linking, MoonExe chat replies containing Hi, reservation before wallet activation, the seven-day deadline from signup, and the one-time 8.88 MYRT claim. [Moon Referral spec](moon-referral-3.4.0.md) |
| Merchant Referral Admin | Merchant Referral Admin scenario panel. Verify merchant funding, pool isolation, and distribution reconciliation. [Moon Referral spec](moon-referral-3.4.0.md) |
| SWAP | YouPage → Swap. Verify quote, approval, receipt, and the Scan to Pay shortfall path. [Wallet decisions](wallet-19nov.md) |
| Fiat Wallet & Transaction History | Features → Fiat Wallet, or YouPage → See all currencies. Verify activation and recovery, searchable history, and deposit entry. [Fiat Wallet spec](ewallet.md), [wallet decisions](wallet-19nov.md) |
| Red Packet Lucky Draw | Inbox → Group → Packet Testing. Verify claim limits, claim and fully claimed states, and history. [Lucky Draw spec](red-packet-lucky-draw.md) |
| Feed booking shortcut | [3.4.0 → Features → Feed · Book Now opens Schedule](../../3.4.0/?app=app30&jump=discover&post=s-pb1). For an eligible signed-in viewer, tapping Book Now on a service post opens Schedule for that service directly. |

The checklist covers the current preview and the two archived entry points. Release-specific City Feed work is tracked in the [3.5.0 Feed spec](feed-3.5.0.md).

## Verification

**Discover → Search → Activities** groups matching activities by host and booking country. Search accepts a host name, username, or activity title. Each card previews one matching activity and can expand to show the host’s other experiences in that country. The **Local Hosts** and **No Local Hosts** scenarios use the prototype catalog to show both arrangements. A host card opens the profile, while an activity opens its detail and applies the existing booking rules.

**Discover → Search → Services** lists service hosts by country. Search accepts a host name, username, or service title. Selecting a host opens the matching service. The **Local Hosts** and **No Local Hosts** scenarios also cover service results.

To review a host’s Feed, open **Discover → Pickleball Fundamentals Clinic → Hosted by Lucas Martin → Feed**. The tab shows that host’s Discover posts with the same reactions, bookmarks, gallery, comments, and booking actions. Back returns to the profile Feed after viewing a photo or post. Profiles without matching Discover posts show **No posts yet**.

Open a conversation and choose **Features → Locals scenarios → Chat connection**. Online shows **Online**, Reconnecting shows **Reconnecting…**, and Offline shows **No internet connection**. Select Online again to preview recovery. The controls simulate the header only and keep the current conversation and draft in place.

Open **Discover → Share** on a service, activity, or merchant post and choose an external destination to view a simulated conversation, social post, or share sheet. The example uses the selected post’s copy, cover photo when available, and link. Back returns to the share options. The link opens the original post in the prototype. Choosing a destination does not launch an app or send content.

Open a transaction **Receipt → Share** to see the same destination examples. The share image frames the current receipt’s details in a branded YouApp ticket. **View YouApp receipt** opens a local receipt page with **Open full image**. Back returns through the receipt page and the destination picker. Close returns to the receipt. The link is simulated within the prototype and does not publish transaction data.

| Scenario | Environment | Result |
| --- | --- | --- |
| Search Services for Maul with Indonesia selected, open a service, and go Back. Preview both country scenarios and switch to Activities. | Local Windows Chrome, 390 px browser viewport | Pass. The local and worldwide counts match the catalog, the search query is restored, and Activities retains its experience cards. |
| Open Activities search, expand a host’s experiences, try the local and worldwide scenarios, then open a result and go Back. | Local Windows Chrome, 390 px browser viewport | Pass. The query and tab are preserved on return. The 3.3.0 activity grid was also checked. |
| Complete a simulated Scan to Pay payment and share its receipt to each destination. Repeat with an app transaction receipt. | Local Windows Chrome, 390 px browser viewport | Pass. Checked the receipt image and caption, Back and Close, focus restoration, and that no external app or device share sheet opens. |
| Choose each external destination from a Pickleball post, then repeat with a merchant and an activity. | Local Windows Chrome | Pass. Each example displays the selected post. Back returns to the share sheet, the post link stays in the prototype, and no external app or device share sheet opens. |
| Open Catherine Lee’s chat and switch from Online to Reconnecting, Offline, and back to Online with a draft in the composer. | Local Windows Chrome | Pass. The header and selected scenario update while the draft stays in place. |
| Open Lucas Martin’s service and profile, open an activity’s host details, start Chat, and inspect the Business Host view. | Local Windows Chrome | Pass. Each tested host identity shows one crown. Emma Carter’s non-host verification badge and the 3.3.0 service badges were also checked. |
| Scroll down on Lucas Martin’s profile, switch tabs, open the three-dot menu, enter Chat and go Back, then scroll to the top. | Local Windows Chrome, 375 and 430 px browser viewports | Pass. The compact name and actions stay above the tabs. Back restores the collapsed position and scrolling to the top reveals the cover. |
| Open Lucas Martin’s Feed and exercise Like, Save, photo viewer and Back, Report, comments and Back, and Book Now. | Local Windows Chrome, 430 px browser viewport | Pass. The booking schedule opens for Pickleball Fundamentals Clinic. |
| Inspect Trips, Receive, Moon Referral, and Merchant Referral Admin entry controls. | Local Windows Chrome, 3.4.0 artifact | Pass |
| Verify the shared board hierarchy and all four TBD milestones. Exercise the Calendar with an unscheduled version. | Local Windows Chrome, shared snapshot | Pass |
| Verify production integrations and native behavior for the release candidate. | iOS and Android builds | Untested |
