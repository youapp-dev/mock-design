# YouApp 3.4.0 release checklist

Status — Current web prototype and proposed engineering scope
Decision owner — Engineering release owner, name pending

## Schedule

Deploy Store, Tech Complete, QA & Bugfix start, and QA & Bugfix end are all TBD. The version is Planned. Work items are To Do until engineering confirms delivery state. The calendar receives milestones when dates are entered.

## Scope

The [Tech Timeline](../../timeline/) lists 25 features. This week’s ten priorities open directly in the [3.4.0 Features panel](../../3.4.0/). Product selected this review scope on 28 December 2026. The original seven engineering features retain their 14 user stories and 32 FE or BE work items. Prototype links do not change engineering progress or store dates. [Feature Trip](../../feature-trip/) preserves the previous 3.4.0 artifact and is the behavior reference for this checklist. The current [3.4.0 prototype](../../3.4.0/) uses the 3.3.0 artifact as its baseline.

### Weekly review

Open a feature from the timeline or Features panel. The prototype selects the feature and places its scenarios above the weekly list. Each feature link works on a fresh visit. Select a scenario and copy the address bar to share it. The regular 3.4.0 entry and saved demo links keep their existing baseline. Review links reuse the updated earnings, funding, merchant and packet screens shared with 3.5.0.

| Priority | Review links | Expected behavior |
| --- | --- | --- |
| Direct referral earnings | [Free](../../3.4.0/?feature=direct-referral) · [VIP](../../3.4.0/?feature=direct-referral&scenario=vip) · [SVIP](../../3.4.0/?feature=direct-referral&scenario=svip) | Compare Free at 0.05%, VIP at 0.2% and SVIP at 0.4%. RM90,000 in eligible payments earns RM45, RM180 and RM360 respectively. |
| Wallet top-up | [Default MYR](../../3.4.0/?feature=wallet-top-up) · [Five currencies](../../3.4.0/?feature=wallet-top-up&scenario=multi) · [FPX](../../3.4.0/?feature=wallet-top-up&scenario=fpx) | MYR offers Card, E-wallet, Online Banking and Stablecoin in that order. Check the Visa/Mastercard, Boost and FPX logos on the first three rows. Stablecoin opens the coin and receiving wallet selectors. Other currencies offer Card only. The FPX shortcut opens Online Banking directly. |
| Business tabs | [Elite](../../3.4.0/?feature=elite-tab) and [Merchant](../../3.4.0/?feature=merchant-tab) | Open YouPage > Business with the requested tab selected. Elite shows Become an Elite. Merchant shows the user's listings or registration when there are none. Switch tabs normally or reload to reopen the linked tab. |
| [Merchant listings](merchant-listings.md) | [Claim a listing](../../3.4.0/?feature=merchant-listings) · [Search entry](../../3.4.0/?feature=merchant-listings&scenario=search) · [Register](../../3.4.0/?feature=merchant-listings&scenario=add) · [No match](../../3.4.0/?feature=merchant-listings&scenario=empty) · [In review](../../3.4.0/?feature=merchant-listings&scenario=status) | Use Add merchant in Search or Business. Claim from the merchant detail page. Track the same request in Business, approve it and switch between authorised locations. |
| Festive Red Packets | [First QR scan](../../3.4.0/?feature=festive-red-packets) · [Credited](../../3.4.0/?feature=festive-red-packets&scenario=received) · [Rankings](../../3.4.0/?feature=festive-red-packets&scenario=complete) | Open the Christmas packet from a first scan. Check wallet credit, recipient ranking, the thank-you draft and the return packet across six themes. |
| External wallet ownership | [Blocked preview](../../3.4.0/?feature=external-wallet-ownership) · [First connection](../../3.4.0/?feature=external-wallet-ownership&scenario=first) · [Reconnect](../../3.4.0/?feature=external-wallet-ownership&scenario=same) | Pending implementation. Bind a wallet permanently to the first KYC-verified identity. Disconnection keeps the binding. Only that identity may reconnect. Explain any blocked attempt. |
| Seamless Referral | [Referral QR](../../3.4.0/?feature=seamless-referral) · [Resume signup](../../3.4.0/?feature=seamless-referral&scenario=resume) · [Conflict](../../3.4.0/?feature=seamless-referral&scenario=conflict) · [Returning user](../../3.4.0/?feature=seamless-referral&scenario=returning) | Preserve the inviter and merchant, service, activity or profile destination through signup. Check interrupted installation, conflicting codes and returning accounts. |
| Give VIP, Get VIP | [Friend verified](../../3.4.0/?feature=give-vip-get-vip) · [Benefits](../../3.4.0/?feature=give-vip-get-vip&scenario=benefits) · [Pending](../../3.4.0/?feature=give-vip-get-vip&scenario=pending) · [Notifications](../../3.4.0/?feature=give-vip-get-vip&scenario=inbox) · [Push preview](../../3.4.0/?feature=give-vip-get-vip&scenario=push) | Grant one month to each participant after verification. Check earned months, inbox messages, simulated push and all 13 notification cases. |
| MoonExe referral chat | [Welcome chat](../../3.4.0/?feature=moonexe-welcome-reward) · [Referral confirmed](../../3.4.0/?feature=moonexe-welcome-reward&scenario=notice) · [Message sent](../../3.4.0/?feature=moonexe-welcome-reward&scenario=replied) · [Redpacket](../../3.4.0/?feature=moonexe-welcome-reward&scenario=packet) | Confirm referral attribution, send a message, and preview a separate admin delivery to a selected recipient. |
| Locals and Chat | [Open + menu](../../3.4.0/?feature=locals-and-chat) · [Loading](../../3.4.0/?feature=locals-and-chat&scenario=loading) · [Retry](../../3.4.0/?feature=locals-and-chat&scenario=error) · [Empty](../../3.4.0/?feature=locals-and-chat&scenario=empty) | Open the five actions from every inbox tab. Return with the query and tab preserved. Check loading, error, retry and empty states. |
| Wallet · DuitNow Transfer | [Transfer amount](../../3.4.0/?feature=duitnow-transfer) · [Method order](../../3.4.0/?feature=duitnow-transfer&scenario=methods) | Back from DuitNow Transfer or Online Banking · FPX returns directly to Default MYR. Method order opens the same four choices with Card first. |
| [Deeplink](deeplink-3.4.0.md) · additional prototype review | [Shared link](../../3.4.0/?feature=deeplink) · [Directory](../../prototype/features/deeplink/) | Open the same destination from an external app or chat. Review Android and iOS simulations, recovery and Back. This does not change the timeline count. |

The wallet ownership review is a browser-only simulation with a sample address and two KYC-verified identities. Use First connection, connect, disconnect, try the other identity and return to the original one. The second identity is blocked and can choose another wallet. Reloading recreates the selected sample. Permanent server-side ownership enforcement is pending.

For a first QR interaction, open a Christmas packet, wait for wallet credit, and use Say thanks or Send one back. The prototype creates a conversation with the sender only when needed. It leaves a draft for the recipient to confirm. For listings, the In review case uses a seeded claim. A second request for the same branch must show its review status. Payment, referral, campaign and notification outcomes are simulated.

### Weekly browser checks

Run `python tools/qa-weekly-340.py` from the project root with the preview server on port 8080. Pass the Pages site root as the first argument to check a published build. The test loads the release snapshot locally and reports browser errors for each scenario.

| Environment | Action | Result |
| --- | --- | --- |
| Windows Chrome, local staged Pages build, 1440 × 960 | Open all 35 timeline URLs, check membership rates and amounts, currency count, funding methods, listing states, QR packet replies, ownership decisions, referrals, campaign and Locals states. | Passed on 28 December 2026. The pending ownership flow is simulated. |
| Windows Chrome, 390 × 844 | Open the timeline on a narrow viewport and the direct referral preview. Change to VIP in the drawer, copy the link and reload. | Passed. The board fits and the VIP example reopens at RM180. |
| Windows Chrome, 1366 × 768 | From Features, select the festive packet, open it and send one back. | Passed. The creator opens with the Christmas theme selected. |
| Native iOS and Android | Verify device routing, notification delivery, payment settlement and permanent ownership checks. | Untested. |

### Release coverage

| Feature | Entry point and scope |
| --- | --- |
| Locals actions | Features → Locals actions. Open the + menu in All, Host, and Group, including empty, loading, and error states. Verify each route and return. [Flow and QA](locals-actions-3.4.0.md) |
| Seamless Referral | Features → Seamless Referral. Check the seven QR owners, install simulations, welcome destinations, signed-in confirmation, existing-referrer notices and payment eligibility. [Flow and QA](seamless-referral-3.4.0.md) |
| Trips, Leaderboard & Inbox | Features → Trips. Verify Trips, Plans, Leaderboard, and Inbox entry and return. [Trips decisions](trips.md) |
| Crypto Receive Notice | Features → Receive. Verify YouApp Wallet, MetaMask, and OKX notices, lifecycle recovery, and duplicate handling. [Receive spec](crypto-receive-notice.md) |
| Give VIP, Get VIP | Features → Give VIP, Get VIP. Check signup and Settings codes, pending and approved KYC, repeat approval, three stacked months, individual SVIP skips and the MoonExe chat action. [Referral VIP spec](referral-vip-3.4.0.md) |
| Moon Referral & Chat | Features → Moon Referral. Verify signup and Settings linking, the referral confirmation and direct chat with MoonExe. [Moon Referral spec](moon-referral-3.4.0.md) |
| Merchant Referral Admin | Merchant Referral Admin scenario panel. Verify merchant funding, group isolation, and chat participation. [Moon Referral spec](moon-referral-3.4.0.md) |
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
