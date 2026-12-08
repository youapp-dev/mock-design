# Feed · 3.5.0

Status &nbsp; Prototype ready for review  
Decision owner &nbsp; YouApp Product

## Idea and scope

The Discover screen gains a Feed where people can find local services and experiences through posts. The supplied Culture Feed screenshot guides the visual structure. The prototype uses existing YouApp catalog photos, hosts, and listings. The linked Claude artifact returned its viewer shell without accessible design content.

Discover opens Feed by default. The header places YouProfile on the left, the YouApp logo in the center, and a button on the right that switches directly between Feed and Locals. The Locals view contains Hosts and Activities. Bottom navigation provides Discover, Scan, and Locals. The bottom Locals tab opens Chats.

## Main scenario and sub-scenarios

| Setup | Action | Expected result |
| --- | --- | --- |
| 3.5.0 → Features → Feed | Open Feed | Everything is selected. Posts show the host, city, photo, listing title, and price. |
| Discover → Feed | Tap Pickleball, The Best In Local Flavours, Local Culture And History, Photography Experiences, Other Sports, or Everything | The chosen category is highlighted and displays its matching posts. Everything shows the service, activity, and merchant posts. |
| Discover | Tap the top-right view icon twice | The first tap opens Locals. The next tap returns to Feed. |
| Discover → Feed | Tap Nearby next to Everything | The tile uses a generated landmark thumbnail for the user's Malaysian Home City region. Kuala Lumpur uses the existing nearby catalog. The other regions show an empty state until listings are available. An unavailable location shows the pin and a way back to Everything. |
| Feed scenarios → Nearby in Malaysia | Choose any of the 13 states or 3 federal territories | The prototype selects Nearby and shows the matching thumbnail and heading without changing the user's saved Home City. |
| Bottom navigation | Select Locals | Signed-in users open Chats. Guests see the sign-in sheet. |
| Feed → Pickleball Filter | Scroll to the listing and tap View service | The existing service detail opens. Back restores the Feed category and reading position. The Service Detail shortcut opens the same path. |
| Feed → Photography | Tap View experience | The existing experience detail opens. Back restores the Feed category and reading position. The Experience Detail shortcut opens the same path. |
| Signed-in Feed | Tap Follow, then Following | The control toggles for that host. Switching categories preserves the selection for the current prototype session. |
| Discover → YouApp logo → Following | Tap the Manage following icon next to the heading | Opens the followed hosts list. Back returns to the Following feed. |
| YouPage → Your profile | Tap the Following count below the username | Opens the same list. Returning to YouPage refreshes the count. |
| Other Profile → Host | Tap Like, then Liked | The profile toggles the same follow state used by Feed and the Following list. Guests are prompted to sign in. |
| Other Profile → Media | Swipe the header in either direction, then tap the active photo | The header loops through the host’s prototype listing photos. The same photos appear in the Media grid and open in the shared, read-only profile media viewer. |
| Feed → Guest Browse and Follow | Browse listings and tap Follow | Listings remain readable. The existing sign-in sheet opens. Dismissing it returns to the same Feed position. |
| Header | Tap YouProfile | The signed-in user opens the existing YouPage, where Your Profile is available. Guests see the existing sign-in sheet. |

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

Chrome QA verified the default Feed, all four picker choices, Locals chat, YouProfile, Scan, guest sign-in, the Trips scenario shortcut, and the previous navbar in 3.4.0.

## Post layout and interactions

The post layout follows the supplied reference and uses the existing 3.5.0 light palette and catalog imagery. Below the photo, users can like, comment on, share, or save the post. The story lists its category, title, host, location, and caption, followed by the price, listing link, expandable Field note, and comments.

Like, Save, and comments are simulated for the current prototype session. Sharing copies a link that opens Discover at the selected post. Chrome at 360 px verified the transparent listing button, Like and Save toggles, Field note, comment submission, service detail and Back, clipboard action, and post deep link.

## Merchant discovery in Feed

The Merchants category includes a sample post from Kedai Kopi Lima. View merchant opens the existing merchant detail. Directions uses the prototype's existing Maps feedback.

You might also like appears below the merchant post in Feed and presents related merchants. Around you appears once, after the second visible post or after the last post in a shorter category. It shows up to three merchants in distance order and prioritizes places that differ from the merchant post and its related picks. See all opens the Merchants view with Nearest sorting.

Location Unavailable previews the city-based list without device-distance labels. Merchant locations, distances, opening hours, and availability are catalog fixtures.

Chrome at 360 px verified placement, duplicate avoidance, merchant and recommendation taps, Directions feedback, See all, and the location fallback. The two states have shortcuts under Feed scenarios.

### Post detail

Comment opens a dedicated Post screen with the post, comments, and composer. Back returns to the same Feed position. Like and Save share the same state across both screens. The linked Figma frame could not be retrieved because the connected seat reached its call limit. The prototype uses the existing YouApp Post header, comment rows, composer, and button styling.

Chrome at 360 px verified the action row, comment submission, guest sign-in, recommendations, merchant detail navigation, and Back to the previous Feed position.

## Booking and directions in post actions

The trailing action is Book Now for services and bookable activities, Manage for the signed-in host's own activity, or Directions for merchants. The booking shortcut uses the existing listing's reservation or activity join flow. Directions remains a Maps simulation. Chrome at 320 px verified placement in Feed and Post Detail, service scheduling, activity session selection, and the guest sign-in gate.

## Field note in listing editors

In 3.5.0, hosts can add an optional Field note of up to 300 characters below the description in Add Service and in the title and description step of Create Activity. Use it for practical information such as what to bring. The note is stored with the listing and can be changed or cleared on edit. It appears in the service preview and My activity detail. The existing Feed continues to use its sample posts.

Chrome verified save, reopen, and clear behavior, plus form isolation in 3.2.0, 3.3.0, and 3.4.0. The prototype uses simulated review and session data.

## Discover view picker

The closed pill shows the current view's icon and label. Opening it reveals a full-width 52 px bar over the header and a scrim below. The active segment shows an icon and label and uses 2.4 times the flex weight of other segments. Selecting a different view updates the content and closes the picker. Selecting the current view, tapping the scrim, or pressing Escape closes it without switching. The open and view transitions respect reduced-motion preferences. Each view uses its existing content and interactions.

Chrome at 320 px verified all four selections, the closed labels, tapping the active view, scrim dismissal, and Escape.

## Share a post

Share on a Feed card or Post Detail opens the shared Send to sheet. It includes recipient search, WhatsApp, Telegram, Instagram, X, and Copy Link. Copy Link copies the selected post's deep link. Chat sends update the local prototype session. Expanded search uses the Create Group recipient pattern with username search, checked rows, and removable selected avatars. External app handoffs use the existing simulation.

Chrome at 360 px verified the sheet, recipient search, chat send, Copy Link, and the same entry point on Post Detail. The updated contact picker was verified with username search, multiple selections, and chip removal.

## Follow hosts

Tap the YouApp logo in Feed to choose Everything or Following. Everything is the default. Following includes posts from followed hosts and an empty state when no posts are available. Hosts can be followed from Feed and Host Profile. YouPage has a searchable Following list with host profile and unfollow actions.

Follow state is stored per demo account in the browser. Pending requests temporarily disable the control and a simulated failure keeps the previous state. Guests see the sign-in prompt. The app returns to the source post or profile after successful sign-in. Own, blocked, and unavailable hosts are excluded. Merchant follow and notifications are outside this prototype.

Chrome verified the dropdown, Follow state across Feed and Host Profile, YouPage entry, list search, unfollow, save across reload, simulated failure and retry, and the guest sign-in prompt.
