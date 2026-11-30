# Redesign Home

Status &nbsp; Prototype for review  
Decision owner &nbsp; Discover Product, individual owner to be confirmed for handoff

## Idea and evidence

The current Discover screen puts Hosts and Activities inside Locals, where a banner separates the two navigation levels. Locals also names the bottom destination for messages in 3.2.0. The supplied three-tab concept makes each browse destination visible directly. This is a design hypothesis from the screenshot review.

## Product definition

Users should be able to go directly to Hosts, Activities, or Merchants and understand what search will find. Open Redesign Home from **Version**, before **3.2.0**, or use the [scenario entry](../../3.2.0/?scenario=redesign-home). The scenario follows Image 2's D1 and D2 reference and uses the existing Trips and Inbox flows. The standalone 3.2.0 and 3.3.0 entries retain their respective navigation.

- Open on Hosts. Use the purple header, icon tabs, rounded white content panel, and promo placement shown in D1 and D2. Return from details and search to the selected tab and vertical scroll position.
- Activities shows the country control, category tiles, and Guided Exploration in the order shown in D2. The first Malaysia card shows Fully Booked. Signed-in users can open My Activities from the floating Manage Activity button. The existing create and verification rules apply.
- Merchants keeps its nearby browsing, sorting, category filters and cashback details. Its search uses the same place catalog as the browse list. Hosts search matches names, handles and specialties. Activities search matches titles and host names.

## Acceptance criteria and QA

| ID | Scenario | Browser prototype result |
| --- | --- | --- |
| AC-01 | Select Redesign Home from Version and switch to 3.2.0 and 3.3.0 | Pass. The scenario appears first, opens on Hosts, and both release baselines retain the Locals browse tab. |
| AC-02 | Switch tabs with touch or arrow keys, search hosts, and return from a service detail | Pass with pointer and keyboard in Chrome. Hosts search found photography results, and Back restored the tab and vertical scroll position. |
| AC-03 | Browse Activities, open an available listing, change country, and check management access | Pass. The first Malaysia card shows Fully Booked, Request to Join appears on the available detail, Thailand shows the empty state, and the floating management action opens My Activities. Guest entry hides the action. An unmatched activity query shows the activity empty state. |
| AC-04 | Browse Merchants, open a detail, and search for the listed business | Pass. Cashback appears in browsing, the detail returns to Merchants, and Kedai Kopi Lima is searchable with its cashback. |

Verification ran on local Windows Chrome at 320 × 844 and 390 × 855 with prototype fixtures. The 390 px captures were compared with D1 and D2, and Inbox and Trips navigation were exercised at both widths. Native iOS and Android builds and participant usability testing are pending.

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 30 Nov 2026 | Approve a comparison scenario with a single Discover tab row and inline management action | The experiment makes the three browse destinations visible and clears space for listings. The [Activity Flow PRD](PRD%203%202/PRD%20-%20Activity%20Flow%20Logic%20Update%20(Free%20Activity).md) describes the release baseline. | Discover Product reviews the comparison before release adoption. |
| 30 Nov 2026 | Revise the scenario to follow D1 and D2 | Restore the header, promo position, activity order and floating management placement from the reference. Reuse Trips and Inbox for the pictured navigation. | Product and Design |
| 30 Nov 2026 | Validate the change with task-based testing | Compare first taps and wrong turns when finding a photography host, an activity to join, a cashback merchant, and Manage Activity. | Product and Design |
