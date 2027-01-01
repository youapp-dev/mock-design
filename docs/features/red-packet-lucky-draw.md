# Red Packet · Lucky draw

Status **Prototype review. December 2 recipient-limit revision documented for review.**

Source **Cing, November 19, 2026**, relaying Florence's request

## Product rules

- Lucky draw is the first option and is selected by default when a new form opens. The sender sets a budget starting at 1.00 MYRT. The budget is subject to the available MYRT balance and existing per-transaction and monthly limits. The December 2 revision adds an optional recipient limit.
- Each person gets one draw per red packet. The prize amount is calculated when the packet is opened. All links, QR codes, and chat cards for the same packet share one budget.
- The default prizes are whole amounts from 1 to 10 MYRT, each with a 10% chance. When the remaining budget is below the maximum prize, the draw includes only prizes it can cover. Eligible prizes keep their relative weights.
- The budget is held when the sender confirms. Any unpaid amount is returned exactly once if the packet is canceled or expires. If the remaining budget falls below the minimum prize of 1 MYRT, the packet closes and the remainder is returned immediately. There is no fee.
- **Luckiest** marks the largest claim so far. If two claims tie for the largest amount, the earlier claim gets the badge.
- Random and Equal split still use a recipient count. All three modes support **Never expires**, presets, and **Custom** durations in hours or days.

## Claim access screens in 3.4.0 and 3.5.0

The regular Red Packet claim flow uses the packet scene and a dedicated illustration for each access requirement. The sign-in screen explains how the user returns to the same packet. The verification screen explains the Badge Verification and active YouWallet requirements. Both buttons use the existing recovery flow. Sending a packet and the MoonExe reward retain their own access screens.

Open **Features → Red Packet access**, then select **Signed out** or **Verification required** while the packet is open. Each preview starts with an eligible demo account so completing the simulated step returns to the same unopened packet. For an actual wallet activation requirement, the app still opens the existing YouWallet activation flow.

Chrome on Windows verified both previews and their return to the packet on 3.4.0 and 3.5.0, including Feature Trip and 3.5.0 Changes. The tested phone widths were 320 and 390 CSS px. A non-simulated profile with KYC unstarted reached the existing verification entry in both base releases. Native sign-in and verification were outside this prototype check.

## December 2 revision · Optional Lucky draw recipient limit

Source **December 2 request and two Create packet reference screenshots.** Status **Implemented in the browser prototype.**

- Place **Limit number of recipients** below the **Total** and funding card in **Create packet → Lucky draw**. The switch starts off for a new draft.
- **Off.** Hide the **How many people** stepper and omit the recipient count from the header. Each eligible person can draw once while the packet is active and can cover a prize.
- **On.** Show **How many people** below the switch with minus and plus controls. Update the header with the selected count, for example **To nugay · 3 recipients**. Keep the entered total as the Lucky draw budget.
- The configured limit is shared across every link, QR code, and chat card for the packet. Count each distinct recipient once after a successful payout. Once the limit is reached, additional recipients cannot draw or receive money, even when budget remains. A repeated claim never consumes an additional place or issues a second payout.
- The prototype defaults to 3 recipients when enabled, bounded by the existing group size and 100-person limit. Claims after the cap show **Red packet fully claimed** with a recipient-limit explanation. Unused budget stays available for the existing refund on close or expiry. Confirm these defaults for production handoff.
- The production cap check and payout must be atomic so concurrent claims cannot both take the last place.

**Randomization · Engineering follow-up.** Mario's technical notes are the reference for randomization. The notes have yet to be incorporated here. Review them with Mario and record the agreed production rules before any randomization changes. The distribution and admin behavior below describe the existing prototype.

| Acceptance scenario | Expected result | QA |
| --- | --- | --- |
| Open a new Lucky draw and switch the limit on and off | Off hides the stepper and header count. On shows both. The total stays the same. | Passed in Chrome on Windows, 3.4.0 at 390 × 844, through Group Chat → Attachments → Red Packet. |
| Set a limit and claim while funds remain | Only the configured number of distinct successful claims receive a payout. Further claims receive no payout. | Passed for a limit of 2 with simulated claims in the browser store. PIN, delivery, and history were checked through the prototype UI. Link and QR entry were not exercised in this run. |
| Two eligible recipients claim the final place concurrently | Exactly one claim is paid. A repeat claim does not change the recipient count or balance. | Untested |
| Leave the limit off, or run out of funds before reaching the cap | With the limit off, the count does not block claims. With the limit on, funds can run out before the cap is reached. | Untested |

## November 20 design update

- Creation, chat cards, and receiving screens use the Red, Raya, Deepavali, Birthday, and YouApp artwork from the supplied November 20 reference. The selected design travels with the packet. Older packets use Red.
- **Create packet** uses the selected design’s colors for the mode tabs, message suggestions, and Send. The header shows the destination chat. In a group, Random and Equal split start with a slot for each other member, up to 100. The header updates as the sender edits the count. Lucky draw allows one draw per person while funds last, with the optional cap described in the December 2 revision.
- In a chat, open **Attachments → Red Packet** to create or share a packet. PIN confirmation posts a new packet to that conversation and plays the send animation. Wallet and History entry points offer chat, link, and QR sharing after confirmation.
- Verified users who need wallet activation or reconnection enter the shared wallet screen. Completing it returns to the same Red Packet draft or incoming packet.
- The opening sequence lifts the envelope flap and card, plays the existing bills and coins burst, and counts up to the recorded payout in the result sheet. Reduced motion shows the settled result directly.
- **Say thanks** drafts a message in the originating chat when available. **Send one back** starts a new packet for an available conversation with the sender. Completed Random and Lucky draw packets use the winner recap, while Equal split uses a neutral summary.
- The form shows the amount input and the YouWallet balance in RM. **Change** opens the wallet picker. YouWallet funds Red Packets, and connected wallets appear as unavailable in the picker. Random distributes its configured total across the chosen slots. The compact leftover-money row opens the expiry controls and shows the applicable refund timing.
- **Change → Add wallet** opens the same provider picker as Stablecoin Top Up. The owner chooses a provider, approves the connection, signs the sample message and taps **Done**. The refreshed sheet lists the new wallet once. Back keeps the current connections. After a cancellation, choose **Try again** or **Close**, then Back to the sheet. The amount, theme, message, split, expiry and scroll position stay with the draft. The picker hides Add wallet at five external wallets. All connections and signatures in this flow are simulated.
- **Write a message** opens an optional editor with a live 50-character count. **Done** keeps the note visible in the form, and **Edit message** reopens it. Choosing a preset replaces the current note.

### History theme coverage

My Red Packet shows each packet's theme name and artwork on both Sent and Received. The prototype includes sample entries for Red, Raya, Deepavali, Birthday, and YouApp on both tabs.

Opening a history entry carries the packet theme into the detail screen. Sent details use the theme for the header or completion recap, artwork, and progress accents. Received details use the theme for the claim result, artwork, and payout amount.

For visual QA, verify matching left and right edges for cards, content, and footers. Check that the primary action uses the selected packet theme, that sharing actions have visible separation, and that the last action scrolls fully clear of the bottom edge. An active Sent detail uses the packet's own first destination for its direct resend action when that chat is still available.

Local Windows Chrome verification covered 390 px phone viewports in 3.2.0 and 3.3.0, plus 320 px in 3.2.0 and 375 px in 3.3.0. The checks covered Create and its wallet, expiry, and message controls, PIN, Ready to share, sharing, Sent detail and cancellation refund, all five themes on both history tabs, opening and claiming, the fully claimed state, and the chat card.

Windows Chrome passed the detail theme checks at an 828 × 928 browser window in 3.2.0 and 3.3.0. Every sample entry on both tabs loaded matching artwork and a matching detail gradient. Received payouts used the corresponding theme accent. Back returned to the originating history tab.

Windows Chrome passed the History checks in 3.2.0 at 778 px and in 3.3.0 at 375 px. All five thumbnails loaded on both tabs. Every Sent row opened its details, every Received row opened its themed claim result, and the empty-history scenario remained empty on both tabs.

### November 20 browser verification

Passed the Chrome prototype suite through `/mock-design/` on Windows at desktop widths and at 390, 375, and 320 px. The suite exercised all five themes, the three mode layouts, custom messaging, both expiry units, the PIN summary, delivery to a group chat, repeat-claim protection, a cancellation refund, and reduced-motion opening. It also checked the invalid, expired, and fully claimed receive screens. The 390 px Random creation and receive captures were compared with the supplied reference.

The Leftover money summary fit at 390, 375, and 320 px. At 390 px, **Change → Top up YouWallet → Back** returned to the open chat draft, and the theme preview respected reduced motion.

The custom message editor was exercised from Lara's chat in Chrome on Windows. In emulated dark appearance at 390, 375, and 320 px, the light field, focus ring, and 50-character limit held. Editing in the middle of the note kept the caret in place. Closing and reopening preserved the draft. Choosing a preset replaced it.

Desktop Chrome verified Back to chat from activation, YouWallet OTP activation returning to the sender draft, and PIN reconnection returning to the same incoming packet. At 390 px, the simulated external-wallet activation also returned to the sender draft.

## Prototype and QA

Open **Red Packet → Create → Lucky draw**. To test as a recipient, open **Lucky draw from Lara** or the **Try your luck!** card in Lara's chat. Use **KYC Approved** and **Wallet Active**.

| Scenario | Chrome result |
| --- | --- |
| Send a 100 MYRT Lucky draw with a custom duration of 2 hours | Passed. The form has no recipient count field. The duration appears on the PIN screen and is saved. The MYRT balance decreases by 100. |
| Open a new form and claim Lara's card with the lowest possible draw | Passed. Lucky draw is the first option and selected by default. The minimum prize is 1 MYRT. Opening the card again adds no credit. |
| Draw a prize and draw again to exhaust the budget | Passed. The balance, remaining budget, number of openings, and Luckiest badge update. |
| Win the minimum prize and leave less than 1 MYRT in the budget | Passed. The minimum prize is 1 MYRT, and the remainder below the minimum is returned once. |
| Cancel before any claims and let a partially paid packet expire | Passed. The refund matches the remaining budget. Rendering again does not issue a second refund. |
| Equal split of 5 MYRT × 6 and Random with 5 MYRT for 6 people | Passed. Equal split distributes 30 MYRT. The Random validation rejects the entered amount. |
| 375 px viewport | Passed. All three options are tappable. Lucky draw has no recipient count field. |
| Compact stepper on desktop and at 375 px and 320 px | Passed. The plus and minus buttons have 44 px tap targets. Manual entry and validation messages remain usable. |
| Publish custom rates and reopen the browser | Passed. The editor rejects a total of 101%, shows a mean prize of 1.25 MYRT with a 75% chance of 1 MYRT and a 25% chance of 2 MYRT, and saves the new version. |
| Create packets before and after changing the rates | Passed. The first packet keeps version 1 and its 10 MYRT maximum. The second packet uses version 2 and its 2 MYRT maximum. |
| Make two quick successive requests to open a packet with 4.20 MYRT remaining | Passed. The highest available prize is 4 MYRT. The account gets one payout, and the packet closes with 0.20 MYRT remaining. |

## Packet Testing group

Open **Locals → Group → Packet Testing** in 3.2.0 and 3.3.0, or **Inbox → Group → Packet Testing** in 3.4.0. Use **KYC Approved** and **Wallet Active** for the standard claims.

Red, Raya, Deepavali, Birthday, and YouApp each have the same twelve cards. The four interactive claim cases are Lucky draw, Random, Equal split with the last slot, and Lucky draw with a 1.20 MYRT budget that closes after a 1 MYRT payout. The remaining cards cover already opened, fully claimed, expired, cancelled, invalid link, simulated sign-in, simulated verification, and the sender details view.

Tap **Open** to exercise the theme's opening artwork, celebration, payout count-up, and result. Close and reopen the same card to check that it shows the settled payout without crediting the wallet again. Reload the prototype for fresh claims. Use the wallet scenario controls to exercise activation and reconnection entry from any theme card.

Windows Chrome at 390 × 844 passed all 60 card scenarios in 3.2.0, including the opening artwork, celebration, payout count-up and single balance credit across 20 interactive claims. In 3.3.0, one claim per theme passed with reduced motion and the celebration hidden. Both versions passed wallet activation entry and Back for inactive and locked scenarios across all five themes. These are browser prototype results.

## Prize distribution and admin panel

Feedback from YY via Cing on November 19, 2026. With default rates, a 100 MYRT budget and 10 openings yield an average prize of 5.50 MYRT per opening and an expected payout of 55 MYRT. The chance that all ten openings yield 10 MYRT is `0.1^10`, or 1 in 10 billion. The example assumes an uncapped packet.

In the prototype panel, open **Quick scenario → Lucky draw rates**. Admins can set the maximum amount and the probability of each prize, review the average prize, and select **Publish rates**. Probabilities must total 100%, and the table must include a 1 MYRT prize. The panel shows version history. The browser stores published rates, and each packet saves the version and its table at creation.

## Handoff decisions

- The minimum prize is set to 1 MYRT. The default distribution and manually configured rates are available in the prototype for review before handoff.
- The production engine needs to enforce one claim per account and handle expiry checks, draws, budget debits, credits, and refunds on the server. The prototype keeps data in the browser session, schedules expiry, and checks elapsed packets again before a claim. The wallet reads the resulting balance movements. iOS and Android builds are untested.
