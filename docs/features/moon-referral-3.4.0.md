# Merchant Referral and Welcome Red Packet

Status **Implemented as a browser prototype in 3.4.0. Production integrations are open.**

Decision owner **Client for campaign rules. Product, Finance, and Engineering for settlement and reconciliation.**

## Product decisions

- Moon is the first merchant campaign. Both MOON and MOONEXE link a new signup to @moonexe and qualify that account for one fixed 8.88 MYRT welcome Red Packet. Adding a code through Settings shows the signup-only rule.
- The welcome packet is delivered on wallet activation if the merchant pool has enough available funds. Reconnection restores access to an existing packet. An active wallet is required to open it.
- The existing YouApp Red Packet opening and result screens replace the previous standalone claim flow. The prototype shows no separate signature, PIN, or recipient fee. Opening credits 8.88 MYRT, adds one Received row and one wallet history entry, and hides the YouPage card. Settings shows the dated opened record.
- An empty pool leaves the referral relationship intact and shows an unavailable state. Changing groups leaves the original campaign and one-time reward identity intact.
- The **3.4.0** invite URL accepts Moon and prefills a locked referral during new signup. The prototype keeps the first valid attribution captured during signup. A later different referral does not replace it. Either Moon alias resolves to the same attribution. Returning accounts preserve their existing status. Deferred installation is simulated.

## Merchant setup and accounting

- Operations completes manual KYB before provisioning. The 3.4.0 admin preview models a backend-created merchant account with a real-address or alias field. Product and Operations need to coordinate alias availability, capacity, and cost with Satria. Production sign-in credentials and optional Merchant page setup are outside the browser demo.
- The admin preview records a simulated deposit to YouApp Malaysia against one merchant's internal pool. Funds remain attributed to that merchant. Available funds equal recorded funding less reserved and distributed amounts. Delivery reserves 888 cents. Opening changes the reservation into a completed distribution.
- The prototype stores funding references, group changes, packet status, and a synthetic TxHash in the browser. The admin can filter by referral group and inspect each merchant's funding, reservations, distributions, and available funds. Group changes are recorded with their original and new values, and cannot create a second welcome packet.
- The ledger uses integer cents and Web Locks where available. Production must serialize reservation and payout with persistent, auditable ledger entries and a unique reward identity across retries, devices, and manual group changes. Use a real settlement hash only after the distribution succeeds.

## Review and QA

Open **Features → Moon Referral** in [3.4.0](../../3.4.0/) or [Feature Trip](../../feature-trip/). To inspect the internal ledger, open **Merchant Referral Admin** in the main scenario panel.

Local Chrome on Windows verified the 3.4.0 entry point, MOONEXE lookup, packet and receipt scenarios, admin ledger, and invite capture. The Feature Trip entry and 3.3.0 isolation were also checked.

| Scenario | Expected result and recovery |
| --- | --- |
| Signup · MOON, Signup · MOONEXE, Invalid Code | Both aliases resolve to Moon and show the Red Packet offer. Invalid codes can be edited or skipped. |
| Open Moon Signup Link, Link Applied, Link Restored After Install | Start at signup from the link or preview the applied referral. Signup confirms Moon without manual entry. |
| Link Lost After Install, Invalid Link | Show the recovery message and offer manual code entry or Skip. |
| Moon Link First, Different Referral; Manual Code First, Moon Link Later; Moon Link Opened Twice | Preserve the first attribution. Repeated links to the same merchant do not create another attribution. |
| Returning Account Opens Link, Already Claimed Opens Link | Show the existing-account outcome. The link does not start a second reward. |
| Settings · Enter Code, Settings · Already Linked | Entry shows the signup-only rule. The linked fixture shows a dated welcome packet entry. |
| Wallet Inactive, Wallet Needs Reconnect | Both the wallet balance and campaign cards show the corresponding wallet action. Successful activation delivers the packet and successful reconnect restores access. |
| Red Packet Delivered, Open Red Packet | The eligible user can open the YouApp-themed packet from moonexe. Closing it before tapping Open preserves the pending packet. |
| 8.88 MYRT Received, My Red Packet · Received, Red Packet Receipt | The opening result shows 8.88 MYRT. Received and wallet history show the same record. The receipt shows a synthetic TxHash and links back to the packet. |
| Reward Pool Empty | The wallet stays usable, the packet is unavailable, and the user is still linked. |
| Merchant Referral Admin | Manual KYB confirmation is required for demo provisioning. A simulated deposit changes only the selected merchant's pool. An opened packet moves 8.88 MYRT from reserved to distributed. Changing the referral group preserves the opening record and TxHash. |

Windows Chrome verified signup through wallet OTP and activation confirmation with identity approval preset, opening the packet, Received, Settings, receipt, pool availability, duplicate open prevention after group reassignment, and separate merchant funding. The opening screen was checked at 320 px and 390 px and visually compared at 390 px. The 3.3.0 release was checked for isolation. No native build or actual MYRT payout was exercised.

Windows Chrome also exercised the 3.4.0 invite URL through demo OTP and signup confirmation, link conflicts, install recovery scenarios, existing accounts, and 3.3.0 isolation. Native deep-link routing and deferred install attribution remain untested.

## Open questions

| Question | Owner and next step |
| --- | --- |
| How will YouApp Malaysia deposits be matched to the merchant ledger and reconciled with settlements? | Finance and Engineering. Agree on deposit reference, reconciliation, and adjustment rules. A separate blockchain wallet for each merchant is optional. |
| How and when will funded distributions settle and obtain a real TxHash? | Engineering and Finance. Choose distribution rails, retry and confirmation handling, and record the actual hash on successful settlement. |
| If gas applies, should the pool cover actual gas or 2× gas? | Finance and Product. The recipient sees no fee and receives 8.88 MYRT. The prototype does not debit gas. |
| How will alias capacity, cost, and merchant access be managed? | Operations to confirm with Satria. |
| How should the native notification be sent and opened? | Product and Engineering. The browser simulates the delivery alert in-app. Native push and routing remain untested. |
