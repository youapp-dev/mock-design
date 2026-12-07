# Feed · 3.5.0

Status &nbsp; Prototype ready for review  
Decision owner &nbsp; YouApp Product

## Idea and scope

The Discover screen gains a Feed where people can find local services and experiences through posts. The supplied Culture Feed screenshot guides the visual structure. The prototype uses existing YouApp catalog photos, hosts, and listings. The linked Claude artifact returned its viewer shell without accessible design content.

Discover shows Hosts, Activities, and Merchants in one row. Bottom navigation provides Discover, Feed, Scan, Trips, and YouProfile. Feed categories filter posts within Feed.

## Main scenario and sub-scenarios

| Setup | Action | Expected result |
| --- | --- | --- |
| 3.5.0 → Features → Feed | Open Feed | Everything is selected. Posts show the host, city, photo, listing title, and price. |
| Discover → Discovery | Tap Feed, then Pickleball, Personal Training, Photography, or Everything | The chosen category is highlighted and displays its matching posts. Everything shows all four sample posts. |
| Feed → Pickleball Filter | Scroll to the listing and tap View service | The existing service detail opens. Back restores the Feed category and reading position. The Service Detail shortcut opens the same path. |
| Feed → Photography | Tap View experience | The existing experience detail opens. Back restores the Feed category and reading position. The Experience Detail shortcut opens the same path. |
| Signed-in Feed | Tap Follow, then Following | The control toggles for that host. Switching categories preserves the selection for the current prototype session. |
| Feed → Guest Browse and Follow | Browse listings and tap Follow | Listings remain readable. The existing sign-in sheet opens. Dismissing it returns to the same Feed position. |
| Discover → Feed | Tap the inbox icon | Signed-in users reach Chats. Guests see the existing sign-in sheet. |
| Bottom navigation | Tap YouProfile | The signed-in user opens the existing YouPage, where Your Profile is available. Guests see the existing sign-in sheet. |

Tap the YouApp logo from Discover or Feed to return to the top of Discover → Hosts.

## Edge cases and recovery

| Scenario shortcut | Expected behavior |
| --- | --- |
| Loading | The Feed shows an announced loading state with categories visible. This shortcut holds the state for review. |
| Empty Category | Personal Training shows no posts in the simulation. See everything returns to the full Feed. Choosing another category also recovers. |
| Load Error and Retry | Feed shows retry guidance. Retry simulates loading and restores posts in the selected category. |
| Unavailable Service | The Pickleball post keeps its context and shows Currently unavailable in place of the listing action. Users can browse another category. |

## Implementation and QA

- Feed data, host follow state, availability, and recovery are simulated. Service and experience views reuse the existing prototype detail routes.
- The Claude reference screenshot shows a Locals bottom tab. This prototype keeps the 3.5.0 Trips entry point and uses Discovery for Locals and Merchants.
- Headless Chrome desktop at 1440 × 1024 with the mobile prototype embedded. Verified Features → Feed, Discovery ↔ Feed, category filtering, Follow and Following, service and experience details from posts and shortcuts, Back to the selected category, loading, empty recovery, retry, unavailable listing, guest sign-in prompt, and signed-in Inbox. Checked 3.2.0 and 3.3.0 Discover for version isolation.
- Native iOS and Android builds are pending. Feed sourcing, real Follow persistence, and authoritative availability are open for the production handoff.

## Decision history

| Date | Decision | Rationale |
| --- | --- | --- |
| 2026-12-07 | Move Feed to 3.5.0 and place Hosts, Activities, Merchants, and Feed in one navigation row. | Users can open any Discover view in one tap. The 3.4.0 release keeps its original Discover layout and Moon Referral scenarios. |

### Bottom navigation QA

Headless Chrome on Windows verified the five menu labels and active states, Feed category retention after switching to Discover, the existing Trips and wallet scanner routes, own account identity and the Edit profile return path, the guest sign-in sheet, and version isolation in 3.4.0.
