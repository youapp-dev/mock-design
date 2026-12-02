# Redesign Home

## My money availability

Open [Redesign Home](../../3.2.0/?scenario=redesign-home) and select **Features → My money**. The four availability presets are scoped to this version. The regular 3.3.0 My money feature retains the wallet setup, balance and activity presets.

| Preset | Expected behavior |
| --- | --- |
| Loading | Hold the loading preview with no money actions. Current wallet setup restores the overview. |
| Offline | Show a connection message and **Retry Connection**. |
| Couldn’t load | Show the load error and **Reload My Money**. |
| Incomplete balances | Withhold the total and money actions when required balances or rates are missing or stale. **Refresh Balances** simulates a complete snapshot. |

The [landing page](https://youapp.ai/en-us) uses local-host photography, in-app demonstrations and dark purple sections. The [Brand Kit](https://youapp.ai/en-us/brand-kit) provides the violet, lavender, charcoal and slate colors used here. The Redesign Home mascot is an original Malayan tapir with a lavender scarf and travel pouch, inspired by the landing page’s Malaysian local-travel theme. It waves while loading, rests while offline, looks startled after a load error, and searches with a magnifying glass when balances are incomplete. Its short animations honor reduced motion.

Local Windows Chrome verified preset isolation, all four illustrations and recovery labels, reduced motion, and the offline recovery at 375 × 844. The connection and refresh outcomes are simulated.

Status &nbsp; Prototype for review  
Decision owner &nbsp; Discover Product, individual owner to be confirmed for handoff

## Idea and evidence

The current Discover screen puts Hosts and Activities inside Locals, where a banner separates the two navigation levels. Locals also names the bottom destination for messages in 3.2.0. The supplied three-tab concept makes each browse destination visible directly. This is a design hypothesis from the screenshot review.

## Product definition

Users should be able to go directly to Hosts, Activities, or Merchants and understand what search will find. Open Redesign Home from **Version**, before **3.2.0**, or use the [scenario entry](../../3.2.0/?scenario=redesign-home). The scenario follows Image 2's D1 and D2 reference and uses the existing Trips and Inbox flows. The standalone 3.2.0 and 3.3.0 entries retain their respective navigation.

- Open on Merchants. At the top, the avatar, Discover title, and Inbox sit above the three icon tabs. Inbox shows an unread badge for signed-in users. Selecting the active tab leaves scroll position alone. Back restores the active tab and its scroll position.
- The header folds over the first 77 px of scroll. When fully folded, one row under the status bar shows the avatar, the tappable active tab name, and Inbox. Tapping the name opens the three choices. Search scrolls with the content, and the 64 px Discover, Scan, and Trips bar stays visible. A partial fold settles to the closer endpoint after scrolling pauses and touch ends, bounded by the available scroll.
- A right swipe on the Discover panel advances from Hosts to Activities to Merchants. A left swipe reverses that order. The gesture stops at either end. The browser preview also accepts mouse drag and horizontal trackpad scroll. Horizontal card and chip rows retain their own scrolling.
- Hosts shows Explore by passion, category chips, the banner, Featured Hosts, and service categories. Category and Featured Hosts headings open their own listing with search, hosts, and services. Featured host cards open a service. Search Service Locals opens with “Search for host” focused.
- Activities shows its country picker, category chips, the banner, and activity categories. A category chip displays a toast. Selecting Malaysia, Indonesia, Singapore, Thailand, or Vietnam changes the list and stays selected across tabs. Thailand shows an empty state. Booking is limited to the user’s country. Search Activity Host opens with “Search for host” focused. Signed-in users can open My Activities from Manage Activity, which shrinks on downward scroll and expands on upward scroll or tab return.
- Merchants shows the area and sort controls, one active category filter, then merchant cards. Search Merchants opens with “Search merchants” focused. Nearest and Top rated, and the selected filter, persist across tabs and details. Choose area maintains a draft until Show merchants here applies it and returns to the top of Merchants. Back discards the draft.

## Acceptance criteria and QA

| ID | Scenario | Browser prototype result |
| --- | --- | --- |
| AC-01 | Open Redesign Home, scroll through the header, and switch tabs | Pass. Opens on Merchants. The compact header replaces the icon tabs after folding and opens the three choices from its active label. Touch gestures switch adjacent tabs, stop at the ends, and leave chip-row scrolling intact. |
| AC-02 | Open a host category, Featured Hosts, a featured host service, and Hosts search | Pass. Category and Featured Hosts open a listing, host cards open a service, and Hosts search has the specified title and placeholder. |
| AC-03 | Change country, switch tabs, and use Manage Activity | Pass. Thailand shows the empty state, the country persists across tab changes, category taps show the prototype toast, and the floating action collapses and expands by scroll direction and opens My Activities. |
| AC-04 | Open a merchant detail, change sort and filter, and cancel or apply an area | Pass. Back restores merchant scroll. Sort and filter persist across tab switches. Back cancels the area change, and applying it returns to the top. |

Verification ran in local Windows Chrome with prototype fixtures at 320 and 390 px. Header touch release was simulated in the browser. Native iOS and Android verification and participant usability testing are pending.

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 30 Nov 2026 | Approve a comparison scenario with a single Discover tab row and inline management action | The experiment makes the three browse destinations visible and clears space for listings. The [Activity Flow PRD](PRD%203%202/PRD%20-%20Activity%20Flow%20Logic%20Update%20(Free%20Activity).md) describes the release baseline. | Discover Product reviews the comparison before release adoption. |
| 30 Nov 2026 | Revise the scenario to follow D1 and D2 | Restore the header, promo position, activity order and floating management placement from the reference. Reuse Trips and Inbox for the pictured navigation. | Product and Design |
| 30 Nov 2026 | Validate the change with task-based testing | Compare first taps and wrong turns when finding a photography host, an activity to join, a cashback merchant, and Manage Activity. | Product and Design |
| 1 Dec 2026 | Make Merchants the initial tab and use a collapsible Discover header | Specifies tab-specific search, Hosts and Activities routes, area draft handling, and scroll restoration for the comparison scenario. | Product and Design |
| 1 Dec 2026 | Use option F for the collapsed Discover header | Keeps all three tabs visible at the top and provides a compact picker and bounded swipe navigation during browsing. | Product and Design |
