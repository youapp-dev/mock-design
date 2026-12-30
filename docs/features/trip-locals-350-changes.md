# Trips · Locals in 3.5.0

Status **Interactive browser prototype for review**. On 30 December 2026 the requester selected the supplied `youapp-trips-locals (1).html` for the [main 3.5.0 release](../../3.5.0/?feature=trip-locals). It matches the board used for the [changes preview](../../3.5.0-changes/?feature=trip-locals). Product and Design own the scope decision. Product, Engineering and Privacy own decisions about eligibility, matching and disclosure. No production decisions are implied by the preview.

## Idea and evidence

The supplied `youapp-trips-locals.html` design board proposes connecting verified travellers, locals and approved hosts before and during a trip. The feature review documents the baseline, source screens and open decisions. The prototype reuses 3.5.0 navigation, Trips, Chat, Host profiles and account scenarios.

## Product definition

- The Trips, Locals and Rank tabs share fixed positions and a moving selection indicator. Open Inbox from any of these tabs and tap the bell in the upper-right corner to open [Notifications](notifications-3.4.0.md). Back returns to Inbox. The same catalog and recovery states are available under **Features → Notifications**.

- In 3.5.0, choose Trips in the bottom navigation and then Locals in the header. Features → Trips · Locals opens the same flow. Discover, Search, Scan, Trips and Chat remain available.
- On the changes preview, open **Version → Next Version → 3.5.0 (changes) → Features → Trips · Locals**, or use **Trips → Locals** on the phone. The bottom navigation contains **Discover, Scan and Trips**. The existing leaderboard is labelled **Rank** in the three-tab header.
- Make a Locals Card by reviewing prefilled sample data, selecting up to three reasons and who to meet, and adding a profile photo and introduction. The completion checklist precedes KYC and location. Existing verification satisfies the KYC gate.
- Card review reuses the Profile country and city flow, Languages sheet and Passions sheet. Display Name and Bio use the same field limits as Profile. Work and Education have separate role/company and school/degree fields. MBTI uses a single-choice list. Save returns to the card with the updated value. Back discards an unsaved field draft.
- The free demo ranks three initial Locals and one approved Host using selected interests, reasons and approximate distance. Pass advances without spending a greeting and can surface additional Locals. Sending a greeting spends one of four daily greetings. Dismissing the composer preserves quota. The daily limit displays a simulated refresh time.
- Reciprocal fields and filters are demonstrated per field. Browsing without a photo blurs other photos. Age visibility is off until enabled. Existing upcoming Trips supply city and dates, and the sample people vary by selected city. The prototype uses limited picks in eligible trip cities for Free and browsing for Locals+.
- Filter locals follows proposal section 6. Others opens an optional identity sheet. Not now discards changes, and Edit identity lets the user remove their selection. Here for saves up to three reasons and Into saves up to ten interests. Back discards editor changes. Into uses local suggestions and normalizes common hiking variants. Directory matching uses the prototype fixtures.
- The interests editor uses Option 2 from the layout review. Search and Add sit above Selected (5 of 10). Tap a suggestion or type a custom interest and press Add or Enter. Search matches appear immediately below the input. Selected interests have a remove control. A divider separates them from Popular near you, which shows two choices per row and expands an unpaired last choice to the full width. The footer stays visible. Save commits the draft to the card. Save and filter returns to filters. Back discards edits.
- Browser QA in Chrome on Windows, 3.5.0 Changes: reviewed the interest sheet at 320, 390 and 430 px. Checked adding a suggestion, custom input, duplicate prevention, removal, the ten-interest limit, Save, Back and Save and filter.
- Locals+ shows the yearly US$12 offer and enables the full searchable directory and Hosts filter after the user reviews the yearly total, confirms the simulated payment and sees the success screen. Real store billing and VIP/SVIP entitlements are open.
- Say hi requires a note and can include Kedai Kopi Lima. The Trips, Locals and Rank headers open the existing Locals chat list. **Said hi to you** opens incoming requests from that list. Accepting a request opens the match confirmation, then uses the existing conversation screen. Only a sent and pending greeting can be accepted through the recipient simulation. Block and Report are simulated per profile.
- Starring a Locals profile adds it to **Inbox → heart → Following**. The prototype also shows the signed-in user in that profile’s **Followers** list using the same follow state. Removing the star removes that relationship on both sides. Existing host follows and Locals favorites share the Following list, with one entry per host.
- On Mei’s card, Join opens the existing Plan detail and group chat components with a Bangsar Meet fixture. On a trip, the Plans tab is labelled Meet in this preview. The Host activity action opens activity detail. Lucas uses a group activity fixture based on his existing pickleball doubles listing.

## Scenarios and recovery

| Scenario | Setup and behavior |
| --- | --- |
| First time | Card absent. Finish the three steps and checklist, open the existing verification flow, then grant simulated location. |
| Daily picks / Partial card | Ready and verified. Compare the full-card profile against locked fields and Add actions. |
| Daily limit / Locals+ Active / Inactive | Review the paywall from Features. In Quick scenario, either Locals+ option opens a ready-to-browse Locals preview. Active shows the searchable directory with its Locals+ label. Inactive starts the free daily picks. |
| Incoming greetings / Greeting accepted | Accept or dismiss an incoming request. Send a greeting first to enable the separate recipient-acceptance shortcut. |
| KYC required | Reuse verification. Back or Maybe Later leaves the Locals gate in place. |
| Location off / Location denied | Grant simulated location or select an eligible trip city. Open Settings demonstrates the recovery flow in-browser. |
| Hidden Nearby / No photo | Restore visibility to see nearby people. Add a profile photo to reveal the photos. |
| No matches / Quiet area / No trip | Clear filters or increase radius, explore the sample city list, or open the existing Add a trip flow. |
| Filters: share to unlock | Opens the proposal-style bottom sheet with Here for and Age locked, plus prefilled Into and Speaks. Open the Others, Here for and Into sheets and verify saving or dismissing each. |

The feature state is in memory and scenario presets support repeatable review. Person, trust, venue and trip-city data are fixtures. The photo grid uses the sample account photo as Main and previews up to six locally selected photos in the browser. The LinkedIn row opens manual work editing. OS permission, moderation submission, purchase, restoration, recipient activity and refresh timing are simulated. LinkedIn authentication, production profile and check-in data, per-trip profile overrides, store subscriptions and backend enforcement remain outside this browser preview.

## Browser QA

Verified in Windows headless Chrome on the local preview. Phone layout checked at 320 × 640, 390 × 844 and 430 × 932 CSS pixels.

| Steps | Expected and observed |
| --- | --- |
| Open the version picker and Features, then Trips → Locals | New release selected, feature opens, scenarios show while Locals is active. |
| Create a card and proceed through the checklist, simulated KYC and location | Gates occur in the proposed order. Enabling location opens picks. |
| Pass/Star, send a greeting with a venue, simulate acceptance, open chat | Greeting appears as sent, the conversation opens after acceptance, and the venue is shown. |
| Open Mei's Meet, join, return to the card | Existing plan detail and plan chat open with the correct meetup. |
| Open Locals+, subscribe, filter Hosts, open a profile | Confirmation shows the yearly total before payment. Success unlocks search, and the Host action opens activity detail. |
| Use access, partial profile, no matches, quiet area and no-trip presets | Expected gate or state appears with a recovery action. |
| Open Rank, Trips, trip detail and Meet in both releases | Trips, Locals and Rank share the header. Existing Trips routes remain usable. |

30 December 2026. Windows headless Chrome, main 3.5.0. Opened Trips from Discover and switched between Locals, Rank and Trips. Verified the first card step, passing a pick, sending a greeting, simulated acceptance, Chat, the Features shortcut and the direct link. Exercised the access and empty-state presets and switched Locals+ on and off. Checked the picks layout and opened and applied filters at 320 x 640 and 390 x 844.

Native iOS and Android verification remains open.

## Decisions for review

- Finalize the refresh schedule, matching weights, supply fallback, greeting limits, and Meet expiration.
- Confirm Locals+ access, city access for Free, store pricing, and any VIP/SVIP relationship.
- Confirm that incoming greetings stay available on Chat and Locals, and how any unread count appears.
- Review optional identity disclosure, location privacy, gender filters, block/report enforcement, and account deletion before any real data is collected.
