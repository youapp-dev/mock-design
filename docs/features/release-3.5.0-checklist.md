# YouApp 3.5.0 prototype carry-forward

Status &nbsp; Prototype ready for review\
Decision owner &nbsp; YouApp Product

## Scope

On 23 December 2026, Product requested carrying the standard 3.4.0 artifact changes into 3.5.0. The [3.5.0 prototype](../../3.5.0/) uses the shared 3.4.0 renderer and keeps 3.5.0-specific navigation and product behavior enabled by the release identifier.

| Feature | 3.5.0 entry and behavior |
| --- | --- |
| [Campaign](campaign-3.5.0.md) | [3.5.0 (Campaign)](../../3.5.0/?scenario=campaign) or YouPage → campaign banner. Choose RM88 or RM8. Features → Campaign admin opens the [admin panel](../../admin-panel/#campaigns). The F&B scenario uses separate sample data. |
| [Locals actions](locals-actions-3.4.0.md) | Chat → +. Five actions across the All, Host, and Group filters. The header displays Locals with the avatar, bell and +. |
| [Notifications](notifications-3.4.0.md) | Chat → bell. Features → Notifications includes the full catalog, feature and outcome filters and recovery scenarios. Trip updates offer the dedicated Trips page. |
| [Seamless Referral](seamless-referral-3.4.0.md) | Features → Seamless Referral or YouPage → Referral QR. QR links preserve the 3.5.0 path. |
| [Give VIP, Get VIP](referral-vip-3.4.0.md) and [Moon Referral](moon-referral-3.4.0.md) | Invite friends, onboarding, Settings, MoonExe referral confirmation and direct chat, including referral notices and simulated pushes. |
| [Animation](animation-3.4.0.md) | Features → Animation exposes nine motion examples. [3.5.0 (Animation)](../../3.5.0/?scenario=animation) enables motion in the normal app flow. |
| [Feed](feed-3.5.0.md) and [Search](feed-search-3.5.0.md) | Discover, Search, Scan, Trips and Chat remain in the bottom navigation. Search opens the two-column gallery, then the three-tab search. Feed uses the shared 3.4.0 action placement and the approved 3.5.0 booking and owner-management actions. |
| [Host Application](host-application-3.5.0.md) | Discover → shortcuts → Create Service → Become a Host opens the 3.5.0 application for eligible non-hosts. |
| [December 28 updates](december-28-3.5.0.md) | Direct referral rates, automatic MYR and multi-currency Top Up, adding or claiming a listing, and six regular red packet themes. |
| [Wallet](wallet-19nov.md) | Shared Scan and Pay, SWAP, Fiat Wallet, receipt and referral flows retain 3.5.0 recipient labels. Wallet routes preserve the release's existing product behavior. |
| [Top up](../../3.5.0/?demo=topup) | Open Top up from YouPage. The title reads “Top up”. MYR is selected automatically. Show Card, E-wallet, Online Banking and Stablecoin in this order. Stablecoin opens the deposit screen. Show fees on the amount screen. The optional currency picker offers Card only for other currencies. |
| [Trips](trips.md) | Dedicated Trips tab and Leaderboard. There is no separate Inbox shortcut in the Trips header. Chat remains a separate tab. |
| [Nearby People](nearby-people-3.5.0.md) | Search → Nearby opens three concepts. Open a concept, compose a message, retry offline and return to Explore. |
| [Trips · Locals](trip-locals-350-changes.md) | Use **Next Version → 3.5.0 (changes)** for the separate three-tab trip proposal. Try enrollment, daily picks, greetings and the Locals+ limit. |

The [Tech Timeline](../../timeline/) lists 24 areas for prototype review. [Merchant applications and claims](merchant-listings.md), the Christmas packet, direct referral rates and MYR top-ups are web simulations. The changes preview has a three-button bottom bar and a Trips, Locals and Rank header. The standard preview keeps its five bottom tabs and Nearby concepts.

The [3.4.0 release checklist](release-3.4.0-checklist.md) remains the shared feature reference. The standalone Feature Trip artifact and earlier release entry points are preserved.

## Acceptance criteria and QA

| Check | Environment | Result |
| --- | --- | --- |
| Enter Chat from Discover and Trips. Open all five actions from Group, then return. Switch all three tabs and exercise loading, error, retry and empty scenarios. | Windows, Orca Chromium, 393 × 852 CSS px | Pass |
| Inspect the Chat menu at 320 and 430 CSS px. Confirm the title is centered, menu stays in bounds, all rows have 44 px targets and five navigation items fit. | Windows, Orca Chromium, mobile viewport simulation | Pass |
| Open Notifications via the Chat bell. Display 179 catalog examples across 22 feature families and select the seven Trips examples. Open the invitation status, then Open Trips. | Windows, Orca Chromium, local 3.5.0 | Pass |
| Decode invitation QRs for seven sender personas, sign up, exercise signed-in referral eligibility, simulated installation, recovery and repeat-link handling. Check older-release isolation. | `tools/qa-seamless-referral.py`, Windows Chrome, 3.4.0 and 3.5.0 | Pass |
| Open Search from the bottom tab and scenario shortcut. Open Animation and the actual motion variant. Confirm 3.5.0 has five bottom tabs. | Windows, Orca Chromium, 393 × 852 CSS px | Pass |
| Open Feed Book Now to Schedule, Manage Activity and Manage Service for own listings. Verify the share URL contains `/3.5.0/`. Open Create Service as a non-host and enter About you. | Windows, Orca Chromium, local 3.5.0 | Pass |
| Exercise Feed menu across approved hosts and non-hosts. | `tools/qa-wallet-reference.cjs --feed-menu-actions`, Windows Chrome | Pass |
| Verify 3.5.0 scanner prompt, merchant and local-payment labels, wallet QR username and recipient-label color. Reopen 3.4.0 and check its existing labels. | `tools/qa-wallet-reference.cjs --recipient-labels`, Windows Chrome | Pass |
| Verify booking payment success actions and Upcoming bookings presets and destinations. | `tools/qa-wallet-reference.cjs --booking-paid-actions` and `--upcoming-bookings`, Windows Chrome | Pass |
| Verify navigation in prior releases, Feature Trip Inbox, Leaderboard and SWAP receipt. | `tools/qa-wallet-reference.cjs --release-navigation`, Windows Chrome | Pass |
| Open the 3.5.0 Trips, SWAP, Fiat Wallet and Notifications demo URLs. | Windows Chrome, local 3.5.0, 390 CSS px | Pass |
| Native camera, push notifications, payments, platform motion and app links. | iOS and Android builds | Untested |

## Decision

Use the shared renderer for common features, with the release identifier selecting 3.5.0-specific behavior and link destinations. Retain the five-tab navigation, owner-management actions, dedicated search gallery and host application. Product and Engineering will confirm native integration and timing separately.
