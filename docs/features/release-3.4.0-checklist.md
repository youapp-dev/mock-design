# YouApp 3.4.0 release checklist

Status — Proposed engineering scope from the previous 3.4.0 prototype
Decision owner — Engineering release owner, name pending

## Schedule

Deploy Store, Tech Complete, QA & Bugfix start, and QA & Bugfix end are all TBD. The version is Planned. Work items are To Do until engineering confirms delivery state. The calendar receives milestones when dates are entered.

## Scope

The manual [Tech Timeline](../../timeline/) entry contains seven features, 14 user stories, and 32 FE or BE work items. [Feature Trip](../../feature-trip/) preserves the previous 3.4.0 artifact and is the behavior reference for this checklist. The current [3.4.0 prototype](../../3.4.0/) uses the 3.3.0 artifact as its baseline.

| Feature | Entry point and scope |
| --- | --- |
| Trips, Leaderboard & Inbox | Features → Trips. Verify Trips, Plans, Leaderboard, and Inbox entry and return. [Trips decisions](trips.md) |
| Crypto Receive Notice | Features → Receive. Verify YouApp Wallet, MetaMask, and OKX notices, lifecycle recovery, and duplicate handling. [Receive spec](crypto-receive-notice.md) |
| Moon Referral & Welcome Red Packet | Features → Moon Referral. Verify referral attribution, signup and install recovery, wallet state, and the one-time welcome claim. [Moon Referral spec](moon-referral-3.4.0.md) |
| Merchant Referral Admin | Merchant Referral Admin scenario panel. Verify merchant funding, pool isolation, and distribution reconciliation. [Moon Referral spec](moon-referral-3.4.0.md) |
| SWAP | YouPage → Swap. Verify quote, approval, receipt, and the Scan to Pay shortfall path. [Wallet decisions](wallet-19nov.md) |
| Fiat Wallet & Transaction History | Jump to → Activate Fiat Wallet, or YouPage → See all currencies. Verify activation and recovery, searchable history, and deposit entry. [Fiat Wallet spec](ewallet.md), [wallet decisions](wallet-19nov.md) |
| Red Packet Lucky Draw | Inbox → Group → Packet Testing. Verify claim limits, claim and fully claimed states, and history. [Lucky Draw spec](red-packet-lucky-draw.md) |

The checklist includes three prominent feature entries plus the supporting admin and carried-over QA flows above. Release-specific City Feed work is tracked in the [3.5.0 Feed spec](feed-3.5.0.md).

## Verification

| Scenario | Environment | Result |
| --- | --- | --- |
| Inspect Trips, Receive, Moon Referral, and Merchant Referral Admin entry controls. | Local Windows Chrome, 3.4.0 artifact | Pass |
| Verify the shared board hierarchy and all four TBD milestones. Exercise the Calendar with an unscheduled version. | Local Windows Chrome, shared snapshot | Pass |
| Verify production integrations and native behavior for the release candidate. | iOS and Android builds | Untested |
