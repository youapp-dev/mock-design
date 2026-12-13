# Feed search · 3.5.0

Status &nbsp; Prototype in review\
Decision owner &nbsp; YouApp Product, as in [Feed](feed-3.5.0.md)\
Reviewers &nbsp; Product, Design, iOS, Android, Search Engineering and QA

## Idea and evidence

On 13 December 2026 the requester flagged that someone who knows a merchant's name cannot search directly from the new Feed. The [Feed source](../../prototype/features/feed/feed.js) starts with categories. Around you supports merchant discovery further down the flow. The existing header already contains YouProfile, the audience picker and shortcuts.

Test whether people find the Search bubble or use the Merchants shortcut when looking for a named merchant. Give participants the task “Find Kedai Kopi Lima” from Discover. Record first taps, successful detail opens and any detours. Check whether they can then find an activity using the same search page.

## Product definition

- Entry for guests and members across Everything, Following and Saved. Search the public catalog independently of Feed audience and category. Keep existing detail and sign-in rules.
- Default to Merchants on each fresh visit. Activities and Services are peers. Keep one query across all three tabs.
- For the prototype, match trimmed, case-insensitive merchant names or listing titles. Rank exact matches before prefixes, then other partial matches. Keep Around you, its radius settings and Locals chat search unchanged.
- Defer saved search history, new filters, an All tab and changes to booking.

## Design and implementation

1. **Discover → Feed.** Put the “Let’s explore” bubble after Other Sports in the horizontal category row. The magnifier and accessible label identify the search action. Use the same circle and caption sizing as the neighboring bubbles. The Merchants browse page also opens the three-tab Search from its existing search entry.
2. **Search.** Open a dedicated page with Back and a focused search field. Show three equal-width YouApp tabs immediately below. Keep the field and tabs visible while results scroll. Use the selected indicator and announce selection. Change the placeholder with the active tab, starting with “Search merchants”. On an empty query, offer a short prompt such as “Enter a merchant name”.
3. **Results.** Update as the user types, preserving focus. Clear resets only the query. Switching tabs reruns the same query and ignores late responses from earlier searches. Announce the active result count. Use existing compact rows and detail destinations.

| Tab | Information to show when available | Tap |
| --- | --- | --- |
| Merchants | Photo, name, category and area | Merchant detail |
| Activities | Photo, title, category, country and fully booked status when available | Activity detail |
| Services | Photo, title, host and price | Service detail |

4. **Return.** Detail Back restores the query, tab and result position with keyboard closed. Search Back returns to the originating page. On Feed it restores the audience, category, vertical scroll position and horizontal category position. Support iOS edge swipe and Android system Back. Android Back dismisses an open keyboard first.
5. **Recovery.** Show loading in the results area. For no matches, keep the query editable and suggest a shorter name or another tab. For offline or failed requests, offer Retry with the current query and tab. Allow search without location permission and omit unknown distances.

The prototype uses sample catalogs and simulated failures. Before native handoff, Engineering should confirm catalog coverage, visibility, search fields, pagination and stable detail IDs. Check keyboard and focus behavior on both platforms.

## Acceptance criteria and QA

The shortcut under **3.5.0 → Features → Feed Search** opens Feed with the Search bubble in view. On the Search screen, open the prototype controls and look for **Search scenarios**. Each tab has Empty Query, Matching Results, No Matches, Slow Search, Offline and Retry, and Error and Retry. Slow Search waits 2.5 seconds. Editing or changing tabs cancels the delay. Retry clears the simulated failure and keeps the tab and query.

| ID | Setup and action | Expected result | Environment | Result |
| --- | --- | --- | --- | --- |
| AC-01 | Scroll the category row past Other Sports and tap Search | Search opens on Merchants with focus in the field. The Feed has no full-width search bar. | Windows Chrome, local 3.5.0 | Pass at 320 and 390 CSS px |
| AC-02 | Open Search from the Feed bubble or from Merchants, then tap Back | Returns to the entry page. Feed restores the category row and Search bubble focus. | Windows Chrome, local 3.5.0 | Pass |
| AC-03 | Try Matching Results on each tab and open a result, then tap Back | Detail matches the selected tab. Back restores the tab and query. | Windows Chrome, local 3.5.0 | Pass using Kopi, Walk and Pickleball |
| AC-04 | Try Empty Query and No Matches on each tab, then clear the text | The prompt and recovery guidance match the current tab. | Windows Chrome, local 3.5.0 | Pass for all three tabs |
| AC-05 | Try Slow Search, Offline and Retry, and Error and Retry on each tab | Loading resolves, failure recovery preserves the tab and query, and stale loading cannot replace a newer query. | Windows Chrome, local 3.5.0 | Pass for all three tabs. Also switched tabs and searched while a simulated delay was pending. |
| AC-06 | Open the prototype controls from Feed, Search and a result detail | Search scenarios appear only on Search. | Windows Chrome, local 3.5.0 | Pass |

The activity fixtures have no event dates. Search uses the available country and category. Merchant results include both visible directory entries and Around you places across all areas, with exact names ranked first.

Native iOS and Android checks remain untested. Repeat each case per build with large text, screen reader, keyboard dismissal and platform Back.

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 2026-12-13 | Requested a Feed entry and three search tabs | Gives merchant discovery a direct path | YouApp Product to review layout and scenarios |
| 2026-12-13 | Should merchant results span all areas or prioritize the selected area? | Recommend all areas with exact names first so a known business remains findable outside the current radius. | YouApp Product to confirm ranking with Engineering |
| 2026-12-13 | Replace the Feed search bar with a Search bubble after Other Sports and show scenarios on Search. | Gives each tab its own previews and keeps the Feed header compact. | YouApp Product |
