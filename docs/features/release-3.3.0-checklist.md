# YouApp 3.3.0 release checklist

Status — Deploy. Submitted to App Store on 13 December 2026 WIB, as reported by the requester.
Decision owner — Engineering release owner, name pending

## Scope and schedule

The browser prototype also previews the 3.5.0 Discover Feed in 3.3.0. Open **Discover** in the bottom navigation or **Features → Discover** in the scenario panel. Discover and Search scenarios appear inside **Features** while their corresponding screens are active. Shared post links target the release they were generated from. This preview does not update the developer release scope below.

Open **Features → Locals** to preview the shared chat behavior. The contextual scenarios cover the All, Host, and Group empty states, group roles, voice notes, and the People QR layouts. Chrome QA verified the inbox entry, empty states, QR layout selection, and simulated voice note gestures and playback. Native audio and haptics remain unverified.

**Features → Voice notes** goes directly to the YouApp Products chat. **Features → Upcoming** opens YouPage with mixed bookings and exposes the No bookings, Service, Activity, Mixed bookings, and Completed only presets. Chrome QA verified both shortcuts, all five booking presets, and the transition from Upcoming to Plans.

The [Tech Timeline](../../timeline/) includes the developer's What's New list and the Android changes on `dev-3.3.0` from 12–13 December WIB. The version, all 15 features, and all 68 work items are in Deploy across 32 user stories. Release progress shows 68/68 for the App Store handoff. Native QA is tracked in the Verification table below. App Store approval, availability, and inclusion of the weekend additions in the submitted iOS build are unverified.

| Milestone | Date |
| --- | --- |
| Tech Complete | 13 December 2026 |
| QA & Bugfix | 10–13 December 2026 |
| Deploy Store | 13 December 2026 |

The version's Tech Complete uses the latest scoped Android commit, `d4dd370a` at 20:51 WIB. QA & Bugfix uses the recorded release start of 10 December and ends on the submission date. Feature dates use related Android commits and estimated QA windows within that release schedule. The exact QA execution dates are unverified. Security uses the shared QA window and has Tech Complete set to TBD because the release-specific Payment PIN reset OTP update could not be dated from the Android branch.

| Feature | Tech Complete (Dec 2026, WIB) | QA & Bugfix (Dec 2026, WIB) | Android evidence |
| --- | --- | --- | --- |
| Discover & City Feed | 13 | 10–13 | `5f3cd4e3`, `99379a10`, `d4dd370a` |
| Scan & Pay | 13 | 10–13 | `06c52d1e`, `42255e4d`, `9dea406f` |
| Wallet & My QR | 11 | 10–11 | `c424c5fa`, `06898ba8` |
| Security | TBD | 10–13 | Release-specific OTP update undated |
| VIP Membership | 11 | 10–11 | `289323d0`, `6ad5fda5` |
| Chat | 2 | 10–13 | `ead0518d`, `23f5009d` |
| Notifications | 4 | 10–13 | `eba6a421`, `4846556a` |
| Red Packet & Rewards | 13 | 10–13 | `efeb0d5b`, `88a50796`, `00be1ff8`, `3b6400ce` |
| Language & Polish | 13 | 10–13 | `b3dcd768`, `37934798`, `9dea406f` |
| Web3 Send & Receive | 12 | 10–12 | `5cfac4a2`, `ff31fd4c` |
| Explore Search | 13 | 13 | `2b8446aa`, `3211ed8b`, `667e2f9b`, `c32d5d26` |
| Merchant Owner Dashboard & Outlets | 13 | 13 | `9dea406f` |
| Merchant Photo Gallery | 13 | 13 | `c9f3b0c8`, `f8cbb440` |
| Paydibs Top-Up | 13 | 12–13 | `293c5143`, `c874771e`, `25ef4f49`, `58bcd3aa` |
| Self-Paid External Wallet Transfers | 12 | 12 | `b0495aab`, `ff31fd4c` |

Deploy Store is 13 December for every feature row.

## Weekend verification scope

| Entry point | Expected behavior and recovery |
| --- | --- |
| Discover → Explore | Search merchants, services, and activities. Check location allowed and denied, retry after a loading error, and show popular merchants when there are no nearby results. The prototype flow is documented in the [3.5.0 Explore Search spec](feed-search-3.5.0.md). |
| Discover → City Feed | Open a booking action from an eligible post. Switch to Nearby with and without local results and confirm the other-area preview appears only when the local feed is empty. |
| Merchant owner profile → Dashboard | Switch outlets and date ranges, review the float pool and ledger, and retry a failed request. Check the empty outlet state and the cashback estimate on a supported Scan & Pay checkout. |
| Merchant details → Photos | Open the photo viewer, navigate with the filmstrip, zoom, and dismiss. Check single-photo and multi-photo listings. |
| Wallet → Top Up → Paydibs | Review the fee, amount received, and total. Confirm the first top-up asks for wallet proof, cancel and retry signing, and compare the receipt and history at the minimum supported amount. |
| Wallet → Send → External wallet | Submit a self-paid transfer and check its fee on the review, result, and receipt. Recover after an insufficient ETH balance or an interrupted signing attempt. |
| Scan → Scan & Pay | Switch wallets and confirm the amount persists. Retry with a new scan after expiry. With an insufficient balance, verify Convert and Pay opens before Top Up and Pay where applicable. |
| Red Packet → Send and Chat | Check funding wallets and balances and the send and claim animations. Open an expired packet in Chat and verify that its card shows Expired and prevents reopening it. |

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
| Load the original 3.3.0 baseline and verify 10 features, 21 stories, and 46 work items. Open Calendar and check the milestone labels. | Local Chrome on Windows using hosted board configuration and the original snapshot | Pass |
| Open 3.3.0 in the updated snapshot. Verify Deploy and all 15 feature rows, expand Explore Search with the keyboard, check 68 work items in Kanban, inspect History, and open the version Timeline from its Deploy Store event. | Orca browser on Windows at 1440 and 390 CSS px, using the same embedded snapshot as Pages | Pass |
| Verify all 68 work items show Deploy in Scope and Kanban, the Deploy lane shows 68, In Review shows zero, and version progress shows 68/68. | Orca browser on Windows at 1440 and 390 CSS px, using the same embedded snapshot as Pages | Pass |
| Verify each developer-listed behavior and its recovery paths on the release candidates, including live providers, notifications, and localization. | Native iOS and Android | Untested |
| Repeat the weekend verification scenarios on release candidates and confirm build inclusion on each platform. | Native iOS and Android | Untested |
