# Locals actions · 3.4.0

Status &nbsp; Prototype ready for stakeholder review\
Decision owner &nbsp; YouApp Product (Douglas feedback)\
Reviewers &nbsp; Product, Design, Mobile Engineering, and QA

## Idea and evidence

Douglas's feedback on the Groups inbox identified a discoverability issue. The floating action changed with the selected tab, so members needed to switch tabs to find actions such as scanning a profile QR or creating a group. The heart in the header also occupied a separate entry point for favourites.

Product approved one persistent + menu in the Locals header for all actions. The profile avatar and notifications bell remain accessible. The selected tab continues to filter conversations.

## Product definition

- Scope is the standard 3.4.0 Locals inbox and the 3.5.0 Chat tab. All, Host, and Group share the same ordered five actions. In 3.5.0, Trips has an independent bottom navigation tab.
- The + menu is anchored to the top-right control, with a 44 px target for each option. It closes on selection, tapping outside, tapping + again, or Escape in the web prototype.
- The menu is available while the chat list is loaded, empty, loading, or unable to load. The empty-state recovery buttons remain useful shortcuts for each list.
- Group creation follows the existing identity verification requirement. Scan to Chat uses the profile scanner. Share My QR opens the member's referral QR and code. Notifications retain their dedicated bell.

## Design and implementation

[Open the Locals prototype](../../3.4.0/?app=app30&jump=inbox), or enter from the Discover bottom navigation. The main scenario panel also exposes **Features → Locals actions**.

In [3.5.0](../../3.5.0/?app=app30&jump=inbox), the corresponding entry is **Chat** and the scenario shortcut is **Features → Chat actions**. See the [3.5.0 carry-forward QA](release-3.5.0-checklist.md).

| Menu item | Destination | Return |
| --- | --- | --- |
| Scan to Chat | People → Scan QR | Back to Locals |
| Share My QR | Full-screen Referral QR with personal code, copy and share actions | Back to Locals |
| Find Hosts | Services search with local and international hosts and an empty query | Back to Locals |
| Create Group | Existing member selection and group form, or verification gate if required | Back from member selection or verification gate |
| Follows | People → Follows | Back to Locals |

Returning to Locals restores the selected tab, list position, and focus on +. The search query remains in the inbox. Tapping Retry reloads the current list while preserving the tab. The prototype uses its existing seeded chat, profile, host, QR, and group fixtures.

Under **Locals scenarios**, use **Chat list** to preview Loaded, Loading, or Load error, and **Inbox** to preview the three empty tabs. Select Normal to reset the empty fixture.

## Acceptance criteria and QA

| ID | Preconditions and steps | Expected result | Environment | Result |
| --- | --- | --- | --- | --- |
| AC-01 | Signed in, enter Locals from Discover and switch each tab. Open +. | Identical five items, ordered as specified. Profile and bell are visible. | Windows, Orca Chromium, 393 × 852 CSS px | Pass |
| AC-02 | Open each action from Group and return using Back, sheet dismissal, or Locals tab. | Each opens the existing destination and returns to Group. | Windows, Orca Chromium, 393 × 852 CSS px | Pass |
| AC-03 | Select each load and empty scenario. Open + in each state. Retry after a load error. | All items stay available. Loading displays skeletons, error displays retry, and empty lists show their respective recovery options. Retry restores the rows. | Windows, Orca Chromium, 393 × 852 CSS px | Pass |
| AC-04 | Inspect the menu at 320, 393, and 430 px. Press Escape and click outside. | Menu fits inside the viewport, header title is centered, controls and rows have 44 px targets, and the menu closes. Escape restores focus to +. | Windows, Orca Chromium, mobile viewport simulation | Pass |
| AC-05 | Scroll All to 130 px, enter Scan to Chat, and go Back. | All restores to 130 px with the menu closed and focus on +. | Windows, Orca Chromium, 320 × 700 CSS px | Pass |
| AC-06 | Tap profile and notifications. Simulate an unverified account and select Create Group from Host, then Back. | Profile opens YouPage, bell opens Notifications, and group creation invokes the verification gate. Back returns to Host. | Windows, Orca Chromium, local 3.4.0 | Pass |
| AC-07 | Open the 3.3.0 artifact, switch each tab. | The earlier version retains its legacy contextual actions. | Windows, Orca Chromium, local 3.3.0 | Pass |
| AC-08 | Verify the native menu, QR permissions, focus/VoiceOver/TalkBack, real loading and network recovery, and group creation permissions. | Native implementations match the approved flow. | iOS and Android | Untested |
| AC-09 | Check Scan to Chat, Share My QR and Find Hosts. Search for Lucas and return from each action. | People is centered. The personal referral QR and code appear on a full page. Services lists hosts. Back restores the active tab with the menu closed. | Windows Chrome, 3.5.0 at 320, 390 and 430 px across Host, Group and All. 3.4.0 at 390 px on All. | Pass |

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 2026-12-23 | Approved persistent + entry and moved Follows inside it. | Conversation tabs act as filters, and all conversation actions are available from every tab. | YouApp Product approved the prototype direction. |
| 2026-12-23 | Reuse the People QR, My QR, Hosts, group, and Follows destinations. | Existing flows keep established identity checks and profile sharing behavior. | Mobile Engineering to implement and verify native behavior. |
