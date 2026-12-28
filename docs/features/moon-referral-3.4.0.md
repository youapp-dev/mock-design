# Merchant Referral and Welcome Red Packet

Status **Implemented as a browser prototype in 3.4.0. Production integrations are open.**

Decision owner **Client for campaign rules. Product, Finance, and Engineering for settlement and reconciliation.**

## Campaign decisions and flow

MoonExe referrals also qualify for [Give VIP, Get VIP](referral-vip-3.4.0.md). The referred user's KYC approval triggers the separate VIP award for each eligible account. Sending Hi and opening a packet only affect the welcome red packet.

The [MoonExe welcome angpao PRD](https://claude.ai/artifact/PEzLV2wGTwTdZGnhpnuY6M) is the primary reference for the reward flow. On 22 December 2026 the requester confirmed the chat flow, reply rule, unavailable copy and deadline below. These decisions supersede the earlier signup-only restriction and automatic delivery on wallet activation. The first-Home campaign modal is a separate prototype enhancement requested for new signups.

1. Link the eligible account to @moonexe at signup, by invite, or through Settings → Referral code while the account has no referrer and has not made its first payment. MOON and MOONEXE resolve to the same merchant. Adding a referral later never resets account age.
2. Create one MoonExe conversation. The sample chat notification opens it directly. The prototype presents the alert after the first-Home modal closes, or after the Settings link succeeds. When the alert clears, Open chat remains available on YouPage and in the linked referral record until payout. Locals also lists the conversation.
3. The welcome message asks for a reply containing the word **Hi** anywhere, ignoring case. Spaces, punctuation and emoji can surround it. “Hi MoonExe!”, “Well, HI 👋” and “hi” qualify. “this”, “high” and “hello” stay in chat without triggering a reward. Only messages sent in this direct conversation count. An offline send retains the draft for retry.
4. On a matching reply, check original attribution, active campaign, first reward and available merchant funds. Reserve funds once and send the existing Red Packet bubble in the same chat, even if the wallet is inactive. Subsequent replies, device retries or group changes cannot issue a second packet.
5. Tap the packet. An active wallet can open it immediately. Otherwise, complete identity verification and activation or reconnect, then tap Open on the same packet. Back or closing before Open preserves the reservation until the deadline. No extra claim signature or recipient fee applies.
6. Successful opening credits **8.88 MYRT** once, adds one Received entry and one wallet transaction with a demo receipt, and marks the bubble opened. Settings shows the dated opening. Returning to the bubble shows the existing result.

### Deadline and recovery

The welcome packet uses the YouApp and MoonExe lockup and the navy, blue, and gold palette from the mobile referral mockup. The Malaysia campaign image follows the packet content in the scroll area, keeping the opening count and deadline readable.

The deadline is the account creation timestamp plus **168 hours**. A reply six days after signup leaves 24 hours to open the packet. At or after the deadline, reject new reservations and openings, release any unused reservation to the merchant, and preserve the referral and completed payments. Linking through Settings, a second reply, activation and reconnect cannot extend the window. Production must use server timestamps and atomic settlement.

- **Pool empty.** MoonExe replies in the existing chat bubble with a bold first line, “Sorry, all red packets have been claimed.” The body reads “Thanks for joining us! Stay tuned for our next event.” No packet or charge is created. A new qualifying reply may retry if the pool is replenished before expiry.
- **Campaign closed.** Show “This event has ended.” and the next-event message. Keep the conversation and referral.
- **Expired.** Show the expired state without a claim action. Wallet activation after expiry cannot restore the reward.
- **Existing accounts.** An invite cannot overwrite an existing referral. A previously unlinked account may add the code in Settings under the existing payment rules. The Settings demo account is two days old. Real signups in the browser retain their original signup timestamp.

### Invite and first Home

- The **3.4.0** invite URL accepts Moon and prefills a locked referral during new signup. The prototype keeps the first valid attribution captured during signup. A later different referral does not replace it. Either Moon alias resolves to the same attribution. Returning accounts preserve their existing status. Deferred installation is simulated.
- A newly created account with confirmed MoonExe attribution sees **Explore Malaysia with MoonExe.** on its first Home visit. Both campaign aliases and a valid Moon invite qualify. The white YouApp × MoonExe logos sit in the upper left of the campaign illustration. **Start Explore** dismisses the modal and leaves the user on Home. The prototype records the presentation once per account in the browser. Returning accounts, skipped referrals, and other referrals do not open it.

## Merchant setup and accounting

- Operations completes manual KYB before provisioning. The 3.4.0 admin preview models a backend-created merchant account with a real-address or alias field. Product and Operations need to coordinate alias availability, capacity, and cost with Satria. Production sign-in credentials and optional Merchant page setup are outside the browser demo.
- The admin preview records a simulated deposit to YouApp Malaysia against one merchant's internal pool. Funds remain attributed to that merchant. Available funds equal recorded funding less reserved and distributed amounts. The browser uses the PRD example of 0.06 MYRT actual gas and a 2× gas policy. A qualifying reply reserves 9.00 MYRT. Opening settles the 8.88 MYRT reward plus 0.12 MYRT merchant gas charge. The 9.00 MYRT is a demo cost and varies with actual gas in production. Pre-existing settled demo entries retain their original debit.
- The prototype stores funding references, group changes, packet status, and a synthetic TxHash in the browser. The admin can filter by referral group and inspect each merchant's funding, reservations, distributions, and available funds. Group changes are recorded with their original and new values, and cannot create a second welcome packet.
- The ledger uses integer cents and Web Locks where available. Production must serialize reservation and payout with persistent, auditable ledger entries and a unique reward identity across retries, devices, and manual group changes. Use a real settlement hash only after the distribution succeeds.

## Review and QA

The unopened packet floats up 5 px and tilts slightly, returning after 1.8 seconds. A 0.6-second glint follows on the seal. The cycle repeats every five seconds. A press compresses the seal and release gives a 200 ms bounce. Reduced Motion keeps the pressed color change and skips the movement. The banner and deadline stay still.

Windows headless Chrome, 28 December 2026. Checked the float and glint timing, seal feedback and simulated redemption through Activate, Reconnect and direct Open in both 3.4.0 variants with normal and reduced motion. All twelve paths passed.

28 December 2026. The claimed welcome packet now uses the same campaign illustration as the unopened packet. The Malaysia banner appears before claim only. A non-interactive check replaces Open on the gold seal. The result retains the credited amount, wallet confirmation and recipient actions.

Windows headless Chrome, 3.4.0, MoonExe welcome reward, Red Packet Delivered. Opened the chat packet and simulated a claim. Checked the 8.88 MYRT result at 440 x 928, 390 x 844 and 320 x 640. Confirmed the banner is absent after claim at all three sizes. Native checks remain open.

On 28 December 2026 the requester selected Option C for the unopened MoonExe welcome packet. The same artwork and illustrated Malaysia banner appear before and after activation. The gold seal shows Activate, Reconnect or Open according to wallet state. Ready packets show the opening count and expiry. The banner opens Discover. The existing claim result and receipt remain separate.

Browser QA on Windows, headless Chrome, 28 December 2026. Open Features → Moon Referral → Red Packet Delivered and tap the packet in chat. Direct Open → 8.88 MYRT received passed in 3.4.0 and 3.4.0 (Animation). In 3.4.0, checked the Open layout at 440 × 928, 390 × 844, 375 × 667 and 320 × 640 CSS px. Also exercised Wallet Inactive → Activate → Open, Report, close and reopen, the Reconnect label and the campaign banner → Discover. Native iOS and Android checks remain open.

**22 December 2026 · Windows Orca browser · 3.4.0 prototype.** Passed simulated signup from the Moon invite through demo OTP, chat reply, identity verification, wallet activation, return to the original packet, opening and re-opening. Repeated greetings produced one 8.88 MYRT history entry. The admin pool reserved 9.00 MYRT before activation and recorded one 9.00 MYRT deduction afterward. Settings linking and the scenario states below were checked in the browser. Run `node --test tools/moon-referral.test.cjs` for reply matching, eligibility, accounting, duplicate settlement, and the exact seven-day boundary. Native notifications, production settlement and store builds remain untested.

Open **Features → Moon Referral** in [3.4.0](../../3.4.0/) or [Feature Trip](../../feature-trip/). To inspect the internal ledger, open **Merchant Referral Admin** in the main scenario panel.

Local Chrome on Windows verified the 3.4.0 entry point, MOONEXE lookup, packet and receipt scenarios, admin ledger, and invite capture. The Feature Trip entry and 3.3.0 isolation were also checked.

Orca on Windows verified the campaign welcome in the simulated signup flow at embedded widths of 320 and 390 CSS pixels. It appeared after Continue with Moon, fit within Home, stayed dismissed on a Home revisit, and did not appear for the SCAR88 referral.

| Scenario | Expected result and recovery |
| --- | --- |
| Features → Moon Referral → Signup · MOONEXE | Select Moon and tap Continue with Moon. Home opens with the campaign welcome modal. Check that both white logos are visible above the people in the illustration. Tap Start Explore and revisit Home to verify that the modal does not repeat. |
| Signup · MOON, Signup · MOONEXE, Invalid Code | Both aliases resolve to Moon and show the Red Packet offer. Invalid codes can be edited or skipped. |
| Open Moon Signup Link, Link Applied, Link Restored After Install | Start at signup from the link or preview the applied referral. Signup confirms Moon without manual entry. |
| Link Lost After Install, Invalid Link | Show the recovery message and offer manual code entry or Skip. |
| Moon Link First, Different Referral; Manual Code First, Moon Link Later; Moon Link Opened Twice | Preserve the first attribution. Repeated links to the same merchant do not create another attribution. |
| Returning Account Opens Link, Already Claimed Opens Link | Show the existing-account outcome. The link does not start a second reward. |
| Settings · Enter Code, Settings · Already Linked | Link MOON on the unlinked account. Open chat and reply Hi. No first-Home popup appears. The linked fixture shows the original opening date. |
| Welcome Chat | Send a nonmatching message, then “Hi MoonExe!” twice. Only one packet appears. Open it from the conversation. |
| Day 6 / Reply Hi | Send “HI 👋”. The packet expires one day later. |
| Day 7 / Expired | Tap the expired bubble. Opening is unavailable and the released reservation does not reduce the pool. |
| Campaign Ended, Reward Pool Empty | Inspect the merchant reply after a qualifying greeting. No packet is sent. |
| Wallet Inactive, Wallet Needs Reconnect | Tap the chat packet, activate or reconnect in the simulation, then tap Open. The same reservation survives both steps. |
| Red Packet Delivered, Open Red Packet | The first scenario opens the chat with the existing packet and the second opens the receipt flow before claim. Close and reopen without losing the packet. |
| 8.88 MYRT Received, My Red Packet · Received, Red Packet Receipt | The opening result shows 8.88 MYRT. Received and wallet history show the same record. The receipt shows a synthetic TxHash and links back to the packet. |
| Merchant Referral Admin | Manual KYB confirmation is required for demo provisioning. A simulated deposit changes only the selected merchant's pool. An opened packet moves 8.88 MYRT from reserved to distributed. Changing the referral group preserves the opening record and TxHash. |

Earlier Windows Chrome checks covered signup through wallet OTP and activation confirmation with identity approval preset, opening the packet, Received, Settings, receipt, pool availability, duplicate open prevention after group reassignment, and separate merchant funding. The opening screen was checked at 320 px and 390 px and visually compared at 390 px. The 3.3.0 release was checked for isolation. No native build or actual MYRT payout was exercised.

Windows Chrome also exercised the 3.4.0 invite URL through demo OTP and signup confirmation, link conflicts, install recovery scenarios, existing accounts, and 3.3.0 isolation. Native deep-link routing and deferred install attribution remain untested.

## Open questions

| Question | Owner and next step |
| --- | --- |
| How will YouApp Malaysia deposits be matched to the merchant ledger and reconciled with settlements? | Finance and Engineering. Agree on deposit reference, reconciliation, and adjustment rules. A separate blockchain wallet for each merchant is optional. |
| How and when will funded distributions settle and obtain a real TxHash? | Engineering and Finance. Choose distribution rails, retry and confirmation handling, and record the actual hash on successful settlement. |
| How will gas be estimated at reservation and reconciled at settlement? | Finance and Engineering to confirm how actual gas is collected and how adjustments under the 2× policy are handled. |
| How will alias capacity, cost, and merchant access be managed? | Operations to confirm with Satria. |
| Do the submitted store builds support the complete flow? | Engineering and QA to verify that system-generated merchant messages trigger existing chat push notifications, route to the right thread and render the packet on iOS and Android. |
