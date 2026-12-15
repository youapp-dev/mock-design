# YouApp 3.3.0 release checklist

Status — Developer handoff received, release verification pending
Decision owner — Engineering release owner, name pending

## Scope and schedule

The browser prototype also previews the 3.5.0 Discover Feed in 3.3.0. Open **Discover** in the bottom navigation or **Features → Discover** in the scenario panel. Discover and Search scenarios appear inside **Features** while their corresponding screens are active. Shared post links target the release they were generated from. This preview does not update the developer release scope below.

Open **Features → Locals** to preview the shared chat behavior. The contextual scenarios cover the All, Host, and Group empty states, group roles, voice notes, and the People QR layouts. Chrome QA verified the inbox entry, empty states, QR layout selection, and simulated voice note gestures and playback. Native audio and haptics remain unverified.

**Features → Voice notes** goes directly to the YouApp Products chat. **Features → Upcoming** opens YouPage with mixed bookings and exposes the No bookings, Service, Activity, Mixed bookings, and Completed only presets. Chrome QA verified both shortcuts, all five booking presets, and the transition from Upcoming to Plans.

The developer's What's New list defines the manual release scope in [Tech Timeline](../../timeline/). The release contains 10 features, 21 user stories, and 46 FE or BE work items. The work items are in review. This status records the developer handoff and leaves release verification open.

| Milestone | Date |
| --- | --- |
| QA & Bugfix | 10–13 December 2026 |
| Tech Complete forecast | 12 December 2026 |
| Deploy Store | 14 December 2026 |

The Tech Complete forecast falls inside the requested QA window. No release blocker or store deployment has been confirmed.

## Artifact comparison

| Area | Artifact evidence and follow-up |
| --- | --- |
| Discover & City Feed | The 3.3.0 shell has a Discover entry. The detailed Feed behavior, Local Language title, and Field Note are documented in the 3.5.0 Feed spec. Verify these items on the 3.3.0 target build before treating them as available there. [Feed spec](feed-3.5.0.md) |
| Scan & Pay, Wallet & My QR, Security, VIP | The wallet decisions and 3.3.0 artifact provide prototype entry points. The VIP artifact documents dismissal for the session, while the developer notes specify dismissal until the next day. Check the target build for that behavior, provider labels and payment reliability, camera permission prompt, WalletConnect behavior, and Payment PIN OTP handling. [Wallet decisions](wallet-19nov.md) |
| Chat and Notifications | The artifact baseline identifies the chat and settings routes. Verify the developer-listed rendering changes, group notification preferences, and booking reminder routing on the target build. [Artifact baseline](../../ARTIFACT_BASELINE.md) |
| Red Packet & Rewards and Language | Verify live settlement states, Cashback history classification, and the ten-language copy matrix on the target builds. [Artifact baseline](../../ARTIFACT_BASELINE.md) |
| Web3 Send & Receive | The 3.3.0 Receive scenarios provide simulated transfer coverage. Verify actual Sera send and receive on the target builds. [Crypto Receive Notice](crypto-receive-notice.md) |

The [3.3.0 artifact](../../3.3.0/) also lists SWAP, Fiat Wallet, and My money in its Features panel. Confirm with the release owner whether these need separate public release notes. The manual board follows the developer list supplied for this update.

## Verification

| Scenario | Environment | Result |
| --- | --- | --- |
| Open /3.3.0 and inspect the Features panel and Discover and Scan entries. | Local Chrome on Windows | Pass. Entry controls are present. |
| Load the shared 3.3.0 release and verify the 10 features, 21 stories, and 46 work items. Open Calendar and check the milestone labels. | Local Chrome on Windows using hosted board configuration and the shared snapshot | Pass |
| Verify each developer-listed behavior and its recovery paths on the release candidates, including live providers, notifications, and localization. | Native iOS and Android | Untested |
