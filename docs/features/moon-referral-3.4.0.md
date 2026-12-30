# MoonExe referral and chat

Status **Browser prototype for 3.4.0 and 3.5.0**\
Decision owner **YouApp Product and MoonExe campaign administrators**

## Idea and evidence

On 28 December 2026, Product shared MoonExe's updated campaign direction. The campaign aims to start conversations between referred members and MoonExe on YouApp. The team will measure the proportion of confirmed referrals that send a first message, with each account counted once.

## Product definition

1. Accept **MOON** and **MOONEXE** at signup, through an invitation, or in Settings whenever the account has no referrer. Preserve the first valid attribution, invalid-code recovery, and the separate [Give VIP, Get VIP](referral-vip-3.4.0.md) identity verification rules.
2. Show the Malaysia welcome dialog once on a new account's first Home visit. After dismissal, show the MoonExe confirmation banner. An existing member sees the confirmation on successful linking in Settings. The banner says **Your referral is confirmed. Say hi!** with **Open chat** as its action.
3. Open the same direct conversation from the notification, YouPage, Settings or the chat list. The welcome message invites a conversation about Malaysia. Any non-empty message counts as chat activity. Users can respond in their own language. Enter and Send use the same flow. Offline users keep their draft and can retry after reconnecting.
4. MoonExe admins manually choose red packet recipients at random from referred accounts that have messaged MoonExe. A message only records chat participation. There is no automatic award, reservation, wallet activation prompt or claim countdown. The merchant review panel shows **Referral linked** or **Message received** per account. Admin selection and delivery occur separately.
5. Previously settled demo transfers remain in account history. Earlier unclaimed offers and automatic responses are retired. Membership, verification, balances and ordinary red packet conversations keep their own rules.

## Design and implementation

Start at **Features → Moon Referral** in [3.4.0](../../3.4.0/?demo=moon-referral) or [3.5.0](../../3.5.0/?demo=moon-referral). Use **Referral Confirmed**, **Welcome Chat** and **Message Sent** for direct review. The same shared flow applies to Feature Trip and the changes preview.

- The **3.4.0 and 3.5.0** invite flow accepts Moon and prefills a locked referral during new signup. The prototype keeps the first valid attribution captured during signup. A later different referral does not replace it. Either Moon alias resolves to the same attribution. Returning accounts preserve their existing status. Deferred installation is simulated.
- A newly created account with confirmed MoonExe attribution sees **Explore Malaysia with MoonExe.** on its first Home visit. Both campaign aliases and a valid Moon invite qualify. The white YouApp × MoonExe logos sit in the upper left of the campaign illustration. **Start Explore** dismisses the modal and leaves the user on Home. The prototype records the presentation once per account in the browser. Returning accounts, skipped referrals, and other referrals do not open it.

### Selected recipient preview

Choose **Moon Referral → MoonExe Chat → Redpacket** in [3.4.0](../../3.4.0/?demo=moon-referral&scenario=packet) or [3.5.0](../../3.5.0/?demo=moon-referral&scenario=packet). The preview starts after a referred member has sent a message and a MoonExe administrator has separately selected them and delivered a packet. The chat shows the reply followed by a card titled **MoonExe - Red Packet**. Keep the value hidden until the recipient taps **Open**. Closing before opening leaves it available in chat.

Before opening, show the MoonExe gift illustration with the Open seal, the sender's message, the opened count and the Kuala Lumpur travel banner. The travel banner is static. Only the Open seal is interactive in the gift area. Closing the unopened packet returns to the MoonExe conversation. The campaign artwork applies to selected recipients only.

After the claim, the same illustrated packet shows a check mark in place of the Open button. The travel banner disappears. The recipient can view the amount, wallet confirmation and receipt on return.

Opening reveals a simulated 5 MYRT credit and records a single demo receipt in the preview wallet. Reopening the card shows the same receipt. Reselecting the scenario starts a fresh preview. **Message Sent** returns to the ordinary conversation without a packet. This sample amount is specific to the recipient preview. MoonExe controls actual selection, delivery and amounts.

## Attribution and merchant review

The wallet frame stores account attribution and chat messages in the simulated merchant ledger. The app frame renders the same thread in Locals. The admin lists referral groups and whether each account has sent a message. Successive replies retain one user entry. Group reassignment preserves the original campaign. Preview scenarios run in an isolated fixture. The Merchant Referral Admin panel reads the persistent browser ledger. Funding controls remain available for merchant reconciliation. Browser state does not send a payment or contact MoonExe's production systems.

## Acceptance criteria and QA

| Scenario | Setup and expected behavior | Environment | Result |
| --- | --- | --- | --- |
| Signup | Open a MoonExe QR invitation, complete signup, close the welcome, and tap Open chat. The confirmation opens MoonExe directly. | Windows Chrome, browser prototype | Pass |
| Settings | Enter MOON or MOONEXE and confirm. Reopen the linked record and tap Open chat. The existing conversation opens. | Windows Chrome, 3.4.0 and 3.5.0 | Pass |
| Wallet activation | Select Signup · MOONEXE, confirm the referral, dismiss the welcome and tap Activate Wallet on YouPage. Back retains the referral and Open chat. Complete demo verification, create the wallet and return through Go to My Wallet. The balance and MoonExe chat are available. | Windows Chrome, 3.4.0 at 390 px and 3.5.0 desktop, simulated verification and OTP | Pass |
| Wallet recovery | With an approved identity and an inactive wallet, Activate Wallet opens wallet selection. With an expired session, Reconnect Wallet opens the reconnection screen. | Windows Chrome, 3.4.0 and 3.5.0, simulated linked accounts | Pass |
| Chat | Send any question and repeated greetings. Only the sender's messages are added. Check chat data, simulated funding and wallet transfers. | Windows browser and Node.js | Pass |
| Retry | In MoonExe chat choose Offline, type a message and tap Send. Reconnect and send again. The draft survives and the conversation records one message. | Orca Chromium, 3.5.0, 320 CSS px | Pass |
| Existing data | Test totals with an unsettled offer and a completed transfer. Only settled entries affect historical distribution. | Node.js, simulated ledger | Pass |
| Notification catalog | Select Rewards, Cashback, and Referral. Open the MoonExe confirmation and the new-message example. | Windows Chrome, 3.4.0 and 3.5.0 | Pass |
| Layout | Check the confirmation banner at 320, 393 and 430 CSS px. It fits with the avatar and Open chat action visible. | Windows Chrome, 3.4.0 and 3.5.0 | Pass |
| Selected recipient | Choose Redpacket. Close before claiming, reopen, tap Open, return to chat and view the same receipt again. Check the preview wallet for one credit. Switch to Message Sent to clear the delivery. | Windows Chrome, 3.4.0 and 3.5.0, simulated delivery | Pass |
| Native delivery | Confirm real push delivery, app link handoff and production administrator access. | iOS, Android and merchant systems | Untested |

## Decisions and open questions

| Date | Decision | Owner |
| --- | --- | --- |
| 28 Dec 2026 | Confirm the MoonExe referral, invite a message, and leave random recipient selection to MoonExe administrators. This supersedes the previous automatic greeting-based distribution rule. | Product, following the MoonExe call |
| 28 Dec 2026 | Keep standard referral VIP eligibility independent of messaging. | YouApp Product |

MoonExe owns the manual selection process and recipient communication. Engineering and QA own native push routing and delivery verification.
