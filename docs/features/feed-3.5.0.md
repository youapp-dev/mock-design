# Feed · 3.5.0

Status &nbsp; Prototype ready for review  
Decision owner &nbsp; YouApp Product

## Idea and scope

The Discover screen gains a Feed where people can find local services and experiences through posts. The supplied Culture Feed screenshot guides the visual structure. The prototype uses existing YouApp hosts and listings with generated sample post and guide photos. The linked Claude artifact returned its viewer shell without accessible design content.

Discover opens Feed by default. The header places YouProfile on the left, the YouApp logo in the center, and a button on the right that switches directly between Feed and Locals. In the Feed overflow menu, the Locals switch is controlled by a Feed scenario setting (True by default). The Locals view contains Hosts and Activities. Bottom navigation provides Discover, Scan, and Locals. The bottom Locals tab opens Chats.

## Main scenario and sub-scenarios

| Setup | Action | Expected result |
| --- | --- | --- |
| 3.5.0 → Features → Feed | Open Feed | Everything is selected. Posts show the host, city, photo, listing title, and price. |
| 3.5.0 → Features → People | Open People | Opens the regular People screen on Follows. Set Host to Approved to show the additional Followers section. |
| Discover → Feed | Tap Pickleball, The Best In Local Flavours, Local Culture And History, Photography Experiences, Other Sports, or Everything | The chosen category is highlighted and displays its matching posts. Everything shows the service, activity, and merchant posts. |
| 3.5.0 → Features → Feed scenarios | Set Show Locals in Feed menu to True or False | True shows Locals in the Feed overflow menu; False hides it. True is the default. |
| Signed-in Host → Discover → Feed | Tap the top-right three-dot menu | Items appear in this order: Locals when the Feed scenario setting is True, Host Settings, Create Service, Create Activity. False hides only Locals. |
| Discover → Feed → Create Service | Select Create Service | Opens the service category picker. Service creation remains Host-only. |
| Discover → Feed → Create Activity | Select Create Activity | Opens My Activities. Create Activity continues through the approved Activity flow and its KYC gate. |
| Non-Host → Discover → Feed | Tap the top-right three-dot menu | Create Service is hidden and Apply as Host remains available. Create Activity opens My Activities for the current Activity flow. |
| Discover → Locals | Open the top-right three-dot menu and select Feed | Opens Feed. The menu shows Create Service for Hosts and Create Activity for signed-in users. |
| Discover → Feed | Tap Nearby next to Everything | The tile uses a generated landmark thumbnail for the user's Malaysian Home City region. Kuala Lumpur uses the existing nearby catalog. The other regions show an empty state until listings are available. An unavailable location shows the pin and a way back to Everything. |
| Feed scenarios → Nearby in Malaysia | Choose any of the 13 states or 3 federal territories | The prototype selects Nearby and shows the matching thumbnail and heading without changing the user's saved Home City. |
| Bottom navigation | Select Locals | Signed-in users open Chats. Guests see the sign-in sheet. |
| Feed → Pickleball Filter | Scroll to the listing and tap View service | The existing service detail opens. Back restores the Feed category and reading position. The Service Detail shortcut opens the same path. |
| Feed scenarios → Service with Multiple Photos | Swipe the Pickleball service photo or select a photo dot | The gallery advances to the selected photo and updates its counter and dots. Single-photo services have no gallery controls. |
| Feed scenarios → Activity Post | Tap Explore with Elsa on the street art walk post | The activity is identified in the post and opens its existing activity detail. The same post appears near the top of Everything. |
| Feed → Photography | Tap View experience | The existing experience detail opens. Back restores the Feed category and reading position. The Experience Detail shortcut opens the same path. |
| Signed-in Feed | Tap Follow, then open People → Follows | The People Follows tab uses the same followed-host list. Unfollowing removes the host from both. |
| People → Follows | Open as a regular user, then open as an approved Host | A regular user sees only Following. A Host sees Followers and Following. Each section previews at most five profiles; See all appears only when there are more than five and opens the complete searchable, sortable list. |
| People → Followers | Set Host to Approved, then tap See all | Opens the full Followers list. Follower profiles are simulated prototype data; the scenario can show the populated and empty states. |
| Discover → YouApp logo → Saved | Save an item, open Saved below Following, then remove the saved item | The item appears in the list. Removing it removes the item. An empty list explains how to save a service, activity, or place. The prototype stores saved items per account in the browser. |
| Discover → YouApp logo → Following | Tap the arrow next to the heading | Opens People on the Following tab. Back returns to the Following feed. |
| YouPage → Your profile | Tap the Following count below the username | Opens the same list. Returning to YouPage refreshes the count. |
| Other Profile → Host | Tap Follow, then Following | The profile toggles the same follow state used by Feed and the People Following list. Guests are prompted to sign in. |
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
- People renames Liked Hosts to Follows. Hosts also see a Followers preview; its sample follower records are simulated until a real follower source is connected.
- The People screen previews up to five profiles per section and opens searchable, sortable full lists through See all when a section contains more than five profiles. Scenario controls cover live follows, exactly five, more than five, and empty states.
- Feed uses Saved for the saved-items entry and page, and the comment action is labeled Report.
- The 3.5.0 Feed scenario controls the Feed overflow menu's Locals switch. Its default is True; False hides the switch without changing other menu items or the Locals view.
- Feed menu actions follow the Host and Activity flows: Create Service opens the existing service category picker for Hosts; Create Activity opens My Activities, where the approved Activity flow and KYC gate remain in place. Manage Experiences and Plans are not shown in this menu.
- Integrated browser on Windows at `http://127.0.0.1:8080/3.5.0/`, 403 × 882. Verified Features → People, regular-user and Host section visibility, 0/5/7-profile scenarios, a five-profile preview with no See all, seven profiles capped at five with See all, both complete lists and Back navigation, and the Follow → Following profile toggle. Also verified the Saved menu and empty state, the comment action label Report, Create Service/Create Activity menu order, and distinct icons.
- The Claude reference screenshot shows a Locals bottom tab. This prototype keeps the 3.5.0 Trips entry point and uses Discovery for Locals and Merchants.
- Integrated browser on Windows at `http://127.0.0.1:8080/3.5.0/`, 710 × 296 viewport. Opened Features → Feed and verified True is selected by default, False hides only the Locals menu item while the four host shortcuts remain, True restores it, selecting Locals opens the Locals view, and the Locals menu returns to Feed.
- Integrated browser on Windows at `http://127.0.0.1:8080/3.5.0/`, 403 × 882 viewport matching the supplied reference. From Features → Feed, verified the default True state and exact Host menu order; False hides only Locals; Create Service opens Select Category; Create Activity opens My Activities with its Create Activity action; a non-Host sees Apply as Host instead of Create Service. Selecting Locals retains the new shortcuts, and Feed returns to Feed. Restored the Host state and True setting.
- Headless Chrome desktop at 1440 × 1024 with the mobile prototype embedded. Verified Features → Feed, Discovery ↔ Feed, category filtering, Follow and Following, service and experience details from posts and shortcuts, Back to the selected category, loading, empty recovery, retry, unavailable listing, guest sign-in prompt, and signed-in Inbox. Checked 3.2.0 and 3.3.0 Discover for version isolation.
- Orca desktop browser on Windows with a 390 CSS-pixel-wide embedded prototype. Opened Features → Feed and verified that all six 1254 × 1254 WebP post photos decode when scrolled into view. Checked the five post category filters, the merchant and post detail scenarios, the guide and merchant recommendation photos, and the landmark thumbnails in all 16 Nearby scenarios.
- Native iOS and Android builds are pending. Feed sourcing, real Follow persistence, and authoritative availability are open for the production handoff.

## Decision history

| Date | Decision | Rationale |
| --- | --- | --- |
| 2026-12-10 | Rename the host-only Followed section to Followers and the People tab label to Follows. | Use clearer labels for accounts following the Host and the tab entry. |
| 2026-12-10 | Rename Bookmarks to Saved, rename the People Liked Hosts list to Following, and add Host-only Followed previews with See all lists. | Keep saved-item wording consistent and distinguish accounts the user follows from accounts following a Host. |
| 2026-12-10 | Update the 3.5.0 Feed overflow menu to Locals (scenario-controlled), Host Settings, Create Service, and Create Activity; remove Manage Experiences and Plans. | Keep menu actions aligned with Host-only Service creation and the approved Activity creation path. |
| 2026-12-10 | Restore the Locals switch in the 3.5.0 Feed overflow menu and add a True/False Feed scenario, defaulting to True. | Restore the menu entry while keeping it available for scenario review. |
| 2026-12-10 | Remove the Locals switch from the Feed overflow menu in 3.5.0. | Keep the bottom navigation unchanged while removing the Locals action from the Feed menu. |
| 2026-12-07 | Move Feed to 3.5.0 and place Hosts, Activities, Merchants, and Feed in one navigation row. | Users can open any Discover view in one tap. The 3.4.0 release keeps its original Discover layout and Moon Referral scenarios. |

### Bottom navigation QA

Earlier Headless Chrome QA verified the five menu labels and active states, Feed category retention after switching to Discover, the existing Trips and wallet scanner routes, own account identity and the Edit profile return path, the guest sign-in sheet, and version isolation in 3.4.0.

Earlier integrated-browser QA on the local 3.5.0 preview opened Discover → Feed and the top-right menu. Locals was absent; Host Settings, Create Activity, Manage Experiences, and Plans remained available before the latest menu update.

Chrome QA verified the default Feed, all four picker choices, Locals chat, YouProfile, Scan, guest sign-in, the Trips scenario shortcut, and the previous navbar in 3.4.0.

## Post layout and interactions

Like, Comment, and Share use lavender buttons with indigo icons and 44 px minimum touch targets. Like fills the heart and switches to a solid indigo button when active. Orca on Windows verified the merchant action row at embedded widths of 320 and 390 CSS pixels, including the Like toggle, Post Detail entry, and Share sheet.

The post layout follows the supplied reference and uses the existing 3.5.0 light palette and high-resolution sample imagery. Below the photo, users can like, comment on, share, or save the post. The story lists its category, title, host, location, and caption, followed by Field note and comments. Merchant posts also show opening hours and View merchant above Field note.

Like, Save, and comments are simulated for the current prototype session. Sharing copies a link that opens Discover at the selected post. Chrome at 360 px verified the transparent listing button, Like and Save toggles, Field note, comment submission, service detail and Back, clipboard action, and post deep link.

## Merchant discovery in Feed

The Merchants category includes a sample post from Kedai Kopi Lima. View merchant opens the existing merchant detail. Directions uses the prototype's existing Maps feedback.

You might also like appears below the merchant post in Feed and presents related merchants. Around you appears once, after the second visible post or after the last post in a shorter category. It shows up to three merchants in distance order and prioritizes places that differ from the merchant post and its related picks. See all opens the Merchants view with Nearest sorting.

Location Unavailable previews the city-based list without device-distance labels. Merchant locations, distances, opening hours, and availability are catalog fixtures.

Chrome at 360 px verified placement, duplicate avoidance, merchant and recommendation taps, Directions feedback, See all, and the location fallback. The two states have shortcuts under Feed scenarios.

### Post detail

Comment opens a dedicated Post screen with the post, comments, and composer. Back returns to the same Feed position. Like and Save share the same state across both screens. The linked Figma frame could not be retrieved because the connected seat reached its call limit. The prototype uses the existing YouApp Post header, comment rows, composer, and button styling.

Chrome at 360 px verified the action row, comment submission, guest sign-in, recommendations, merchant detail navigation, and Back to the previous Feed position.

Feed shows up to three comments beneath Field note and offers an inline composer even when a post has no comments. A newly submitted top-level comment is visible in the preview. View all comments appears from the fourth comment and opens the Post screen at the full comment list. The comment icon also opens Post. Guests see a sign-in action. An offline submission keeps the draft and can be retried when the connection returns.

In Post, users can select Reply on a comment or an existing reply. All replies sit one level below the original comment. A reply to another reply starts with the target username followed by the message. Cancel returns to the top-level composer and restores its draft. Comment counts include replies. Use Everything, Merchant Post, or Post Detail & Comments in Feed scenarios. Counts, drafts, and submissions use sample data and prototype session state.

Comment rows show a relative timestamp in Feed and Post Detail. New comments and replies start at Now. Post Detail places Reply and Comment options on the timestamp row. Post options appear in the author row on both screens.

Report options and reasons appear in a compact popover anchored to the three-dot button. The popover opens below the button when there is room and can open above it near the bottom edge. Tapping outside or pressing Escape dismisses it.

| Setup | Action | Expected result |
| --- | --- | --- |
| Feed scenarios → Merchant Post | Open Post options, choose Report post, and select a reason | Send Report becomes available. Sending shows a simulated confirmation and restores the source position. |
| Feed scenarios → Post Detail & Comments | Open Comment options and choose Report | The reason form applies to that comment. Escape and successful submission return focus to the three-dot button. |
| Report popover with network set to Offline | Choose a reason and send, then switch to Online and retry | The popover keeps the selected reason and shows an error. Retry shows confirmation. |
| Feed scenarios → Guest Browse and Follow | Choose Report post | The existing sign-in sheet opens. |

Orca desktop browser on Windows verified compact comment rows at embedded widths of 320 and 390 CSS pixels, detail-only comment actions, reply submission, anchored report popovers and submission for both targets, offline retry, and guest sign-in.

Available service and activity posts include a “Let [host name] guide you” link below the conversation in Feed and Post detail. It opens the featured listing. The “If this moves you” cards use sample recommendations and open their own listing details.

Windows headless Chrome at 390 px and 320 px verified the zero-, two-, three-, and eight-comment fixtures, View all comments, return to Feed, guide and recommendation links, inline posting, offline retry, and the transition from three to four comments. It also verified reply cancellation and that a reply to a reply mentions the target and stays at the same indentation.

## Save and Directions in post actions

Save is the trailing action below the photo. It toggles for signed-in viewers and shares session state between Feed and Post Detail. The merchant-only Directions icon sits immediately before Post options in the author row and uses the existing Maps simulation. The Merchant chip sits beside the post title. Service and activity booking remains available from the listing opened through the guide link.

Windows Chrome at 320 px and 390 px verified action placement, the Save toggle across both screens, and the merchant Directions feedback.

## Local language title

Hosts can enter an optional local language title of up to 60 characters in Create or Edit Service and in the Title and description step of Create or Edit Activity. The title is saved with the listing and appears under the main title in Discover and Post Detail when present. Clearing the field removes the subtitle after approval. No translation is generated.

In the **Local Language Title** Feed scenario, the Street Art Photo Walk has a sample Mandarin subtitle. Existing service and activity fixtures with linked owner listings reflect edits after simulated approval. New owner listings follow their existing review flow. The Discover sample feed continues to use its existing set of posts.

Windows Chrome at 320 px and 390 px verified display in Discover and Post Detail, the empty state, service save and clear, activity edit, and updates after simulated approval.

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
