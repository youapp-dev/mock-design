# Wallet refresh 19 Nov

## Send without recipient history or friends in 3.5.0

Open **Features → Send · No recipients** to preview the wallet’s Send screen with both recipient lists empty. The user can enter or paste a wallet address or scan a QR code. Clearing the address restores the empty state. Opening Send from the wallet starts the populated demo again.

Chrome prototype QA verified the scenario entry, QR picker, external address selection, clearing the address, and reopening the populated Send screen.

## Wallet Swap in 3.3.0

**Amount editor QA.** Windows Chrome, 3.5.0. Opened the editor through Top up > Stablecoin > USDT. Checked entry from an empty amount, prefilled values, decimal entry, clear, delete, keyboard input, excess precision and insufficient balance. Checked Cancel, Escape and backdrop dismissal. Done updated the estimate and the simulated confirmation reached the receipt. Measured the sheet at 320, 375 and 430 px with no overflow.

**Convert review update.** Open YouPage > Top up > Stablecoin and choose USDT under In your wallet to convert to MYRT. The shared screen shows the exact debit and estimated credit in one card. Edit opens the Amount bottom sheet with the sending asset, the current amount, available balance and a decimal keypad. The sheet holds a separate draft. Done validates the amount and requests an updated quote for a change. Cancel, Escape and tapping the backdrop discard edits. Swap & Pay keeps the payment amount fixed. Tap a token icon to choose a different asset when the pair is editable. The arrow reverses an editable pair. Top-up pairs stay fixed and Swap & Pay keeps its payment context and recovery actions.

The details show the Ethereum network, Sera.cx, the unit rate, the demo gas fee (zero) and the next refresh time. A visible, active quote requests a new estimate every 30 seconds. Confirmation is disabled while it loads. An expired quote still needs manual refresh. Confirm Swap starts the simulated transaction. Cancel returns to the previous screen.

**QA, Windows Chrome, 3.5.0.** Used Top up ? Stablecoin and the Swap scenarios. Checked USDT to MYRT, Edit, Max, pair selection, reversal, timer refresh, expiry, retry, receipt and cancellation. Inspected the layout at 320, 375, 390 and 430 px. The timing, gas fee, prices and settlement are prototype data.


Douglas requested conversion between currencies on December 1, 2026. The follow-up confirmed that each payment debits one balance and that conversion and payment settle in two stages.

- **YouPage → See all currencies → Wallet details → Swap** opens token selection, amount entry, and the quote on one screen. After amount or token changes, the quote section shows skeletons until the demo quote is ready. Active estimates refresh every 30 seconds. Quotes expire after two minutes without a refresh and require a new quote before confirmation. Confirm swap plays the shared transaction animation before the receipt. Swap is available in YouApp Wallet and connected external wallet details. A simulated external swap updates the selected wallet and its transaction history. The demo supports both directions between assets with configured rates, including pairs without MYRT.
- **Scan & Pay** offers Swap & Pay or Top Up when the selected YouApp balance cannot cover the payment. Swap fills the Ringgit shortfall. After the swap, the user reviews and pays the full amount from Ringgit. Top Up can fund Ringgit directly or another asset to swap after the user returns to payment. A failed payment leaves the swapped funds available. A pending payment is checked through its original record. An expired QR requires a new scan.
- **Windows Chrome QA** passed from the local 3.3.0 shell on desktop and at 375 px. The checks covered USDT to USDC, precision validation, quote refresh, History, single-balance funding, failed and pending Pay after Swap, Top Up to Swap, and expired QR recovery. Run the focused suite with `node tools/qa-wallet-reference.cjs --convert <Chrome executable>`. The full wallet suite stopped at its external-wallet transfer-action assertion.
- Quotes, card top-up, authorization outcomes on the existing Pay flow, and settlement use prototype data. Swap records and balances are session data. Live providers, external-wallet conversion, native authorization, and recovery across app restarts require separate verification.

The [My Money 3.3.0 spec](my-money.md) covers overview presets, recovery rules and browser QA.

### SWAP scenario panel

Open the [3.3.0 prototype](../../3.3.0/) and select **Features → SWAP**. This opens the same form as **YouApp Wallet details → Swap**. The **SWAP scenarios** section follows the active Swap form, including Swap & Pay, the token picker, and processing. It hides on receipts, History, payment review, and other screens. On narrow screens, a selection closes the drawer.

| Preset | Setup and expected behavior | Recovery or next action |
| --- | --- | --- |
| Default | USDT to USDC with no amount. Confirmation is disabled. | Enter an amount. |
| Token picker / No tokens found | Open the source picker with a blank search or a query with zero matches. | Select a token, clear the query, or close the picker. |
| Reverse pair / Invalid pair | Reverse swaps the displayed assets and empties the amount. Invalid pair seeds the same asset on both sides and blocks confirmation. | Select distinct supported assets. |
| Wallet required | Open the existing **Activate Wallet** screen on **Identity Confirmed!** with Create YouApp wallet selected. Opening the screen leaves the current demo wallet status intact. | Choose an activation option or use Back to return to Swap. |
| Invalid decimals / Amount too small / Insufficient balance / Max amount | Try `4.0000001` USDT, `0`, an amount above the 57 USDT preview balance, or the full available balance. The first three block confirmation. Max requests a quote. | Correct the amount or select an asset with sufficient balance. |
| Quote loading / Quote ready | Hold the quote skeleton or show a valid quote and a 30-second refresh countdown. | Edit the amount to request a fresh quote or confirm the valid quote. |
| Quote expired / Quote changed | Seed an expired quote or reject a stale quote at confirmation. Neither makes a balance movement. | Select **Refresh quote**. |
| Quote failed | Simulate a failed quote request with an inline error and refresh action. | Select **Refresh quote** to try again. |
| Processing | Hold the Swap transaction animation without settlement. | Reopen the panel and select another preset or reopen SWAP for the regular form. |
| Success | Settle a 4 USDT to 4 USDC preview. The receipt shows a copyable demo transaction hash under Details. The full hash is included when downloading or sharing the receipt. | Use Back, Download, or Share. Real-session demo swaps remain accessible from regular wallet History. |
| Swap failed | Simulate one execution failure with the same balances and History count. | Select **Retry swap** while the quote is valid, or refresh it after expiry. |
| Ringgit shortfall / Top up instead | Seed an RM25 merchant payment with RM5 in the wallet. Swap covers the shortfall including applicable fees, or the Top Up preset opens the existing funding flow. | Continue to payment from the Swap receipt, or return from Top Up. |
| Ringgit covers payment / QR expired | Seed sufficient MYRT, or an expired QR that blocks the swap. | Select **Continue to payment** or **Scan again**, respectively. |

The panel uses a disposable copy of the wallet session for each preset. It retains preview balances and records on the associated receipt, History, or payment continuation. Reopening SWAP, switching presets or routes, or resetting restores the normal demo data. The quote and execution failures are browser simulations. Existing Pay controls cover downstream failed and pending payments.

| Acceptance check | Environment and result |
| --- | --- |
| Open SWAP from Features and YouPage, apply all presets, retry errors, inspect and copy the receipt hash, check balance isolation and Back | Pass in local headless Windows Chrome at 1440 × 1024. |
| Match the supplied Activate Wallet and Swap receipt references, with the demo hash under Details and Download and Share in the receipt footer | Checked in local headless Windows Chrome at 352 × 769 with the prototype controls dock. |
| Open from the drawer, apply a quote preset, verify drawer dismissal and focus, reset, and switch to 3.2.0 | Pass in local headless Windows Chrome at 375 × 844. The 3.2.0 panel omits the SWAP entry. |
| Exercise the ordinary swap and payment paths, including failure, pending, top-up, and rescan | Pass in the focused `--convert` suite on local Windows Chrome at desktop and 375 px. |
| Verify live quote providers, settlement, and native behavior | Untested on iOS and Android. |

Run the panel checks with `node tools/qa-wallet-reference.cjs --swap-scenarios <Chrome executable>`.

Status **Prototype review**  
Design source **Design_update_19nov**, November 19, 2026

## Redesign from the reference HTML

The prototype uses the layout, illustrations, colors, logos, and icons from `Design_update_19nov/youapp-wallet-screens/index.html`. Open **YouPage** with **KYC Approved** and **Wallet Active** to try the design. On the **Free** tier, **YouPage** shows the SVIP referral banner from the reference.

| Section | Updated screens | What to try |
| --- | --- | --- |
| 0 | YouPage | View YouWallet Balance, swipe to Booking Balance, hide balances, see referrals and the last transaction, and view the profile with interest chips. |
| 1 and 1b | Scan to Pay, Pay, Pay with, approval, Paid, Receipt, and Connect a wallet | Use open-amount or fixed-amount QR codes, choose a funding source, approve in an external wallet, test expired quotes, pending payments, failures and retries, and reopen a receipt from History. |
| 2 through 2c | Top up, card, stablecoin, My money, and Connect a wallet | Choose a currency and method, check the fee, confirm a demo top-up, view balances by currency, and filter by wallet. A **Connect a wallet** prompt appears when no external wallet is connected. |
| 3 | Choose your plan | Compare Free, VIP, and SVIP. Get VIP opens Confirmation directly. Choose Monthly or Yearly on that screen. SVIP uses the existing application flow. |
| 4 | Rewards and Invite friends | View empty and populated states, filter referrals and cashback, check which friends have yet to verify, open the QR code, and share the link. |
| 5 | Settings | Open Transactions, Connected wallets, PIN, Limits, referrals, and Coupons. Preferences and the waitlist work within the demo session. |

### Upcoming bookings on YouPage

In 3.5.0, place an **Upcoming** preview directly below **Last payment** on YouPage. Read the signed-in user's active service and activity bookings, show up to three cards, and omit the section when there are no pending or accepted bookings. Completed and canceled bookings are not upcoming. Each card identifies its type, date and start time, place, price, and current booking state; activity cards also show the guest count. Respect Hide Balance for displayed prices.

**See All** opens the shared **Plans** screen on Pending and includes both service and activity bookings, with a type label on each plan. This keeps mixed bookings visible together instead of filtering the destination to the first card's type.

### Upcoming booking scenarios

Open **Features → Upcoming** to enter the normal YouPage screen with a mixed service-and-activity sample. The **Upcoming booking scenarios** controls appear only while YouPage is active. Each preset replaces the simulated booking list; **No bookings** restores the empty state, and **Restart** clears all demo bookings.

| Preset | Setup and expected behavior | Recovery or next action |
| --- | --- | --- |
| No bookings | Clears the booking list; Upcoming is hidden. | Select any booking preset. |
| Service | Adds one pending service booking; one Service card appears. | Select another preset or open the card through Plans. |
| Activity | Adds one accepted activity booking; the card includes its guest count. | Select another preset or open the card through Plans. |
| Mixed bookings | Adds one service and one activity plus a second service; Upcoming shows three cards and See All opens their combined Plans list. | Select another preset or Restart. |
| Completed only | Adds a completed booking; Upcoming remains hidden. | Select another preset. |

| Acceptance check | Expected result |
| --- | --- |
| Open YouPage with no bookings, then with only completed or canceled bookings | The Upcoming section is absent. |
| Add one or more active bookings | Upcoming appears below Last payment and shows up to three previews. |
| Add mixed service and activity bookings, then select See All | Plans opens on Pending and shows the active bookings from both types. |
| Hide balances while an upcoming booking is present | The booking remains visible and its price is masked. |

**Prototype QA.** Passed `node tools/qa-wallet-reference.cjs --upcoming-bookings` in local headless Windows Edge. Exercised the Features entry and all five presets, empty and completed-only visibility, mixed service/activity previews, the three-card limit, Hide Balance, and See All to the combined Plans screen at 320 px and 403 px. Also checked the populated layout in the integrated 403 × 882 browser prototype. Native iOS and Android behavior remains untested.

The profile name, transactions, currencies, balances, and referral statistics reflect the prototype account and scenario. Annual VIP stays at RM120 to match the existing checkout. Ringgit payments from YouApp Wallet use the existing PIN rules. Booking Balance has its own card and is excluded from My money.

**Your profile** follows the order and spacing of the reference HTML. The name, username, and interests reflect Edit Profile. **My Activities** is under **Discover → Activities → Manage Activity**.

**Top up** uses the headings and order from the reference. Currency options sit in a single swipeable row with a hidden scrollbar. Each payment method displays its fee. When there is no YouApp Wallet, the method list is replaced by **Create YouApp Wallet**.

**December 1, 2026 decision.** Remove **Swap existing balance** from the Top up method picker and rename **E-wallet** to **Fiat Wallet**. The payment method keeps its existing providers and 2.5% demo fee. For Scan & Pay, return to payment to use **Swap & Pay** when Ringgit is short.

**December 1, 2026 prototype QA.** Passed from **YouPage → Top up** in local 3.4.0 on Windows Chrome at 1440 × 1024, 429 × 883, and 375 × 850. Verified the method label, providers, fee, row and footer alignment, absence of the Swap button, navigation to amount entry and back, and the USD deposit note after switching currencies.

**December 2, 2026 prototype update.** The Top up method picker omits the deposit note.

**December 29, 2026 · Top up.** In 3.4.0 and both 3.5.0 previews, the standard MYR flow lists Card, E-wallet, Online Banking and Stablecoin in that order. Stablecoin opens the existing Ethereum (ERC-20) deposit screen. Online Banking covers FPX and FPX B2B. Fees appear at amount entry. The Five currencies scenario and requests for a specific foreign currency show the currency selector; non-MYR top-ups offer Card only. The dedicated 3.4.0 DuitNow Transfer review is separate from the default list.

**My money** follows the reference order for balances, wallets, currencies, and transactions. Wallet filters sit in a single swipeable row with a hidden scrollbar. Selecting a wallet adds its name to the balance heading. Hiding balances also hides the chart. **Recent** lists transactions consecutively with their icons and statuses. The SVIP fee banner was removed from this screen to keep the list focused on transactions.

**Currency details** show the balance in the selected currency, an estimated value in RM, and subtotals by wallet. The list shows token icons and distinguishes token quantities from estimated RM values. Tap the subtotal or chevron in a wallet header to open that wallet. Token rows are read-only.

**Wallet details** place the wallet controls directly below the balance card. The asset list starts with the wallet's current holdings by estimated RM value, followed by the rest of the Sera token registry with zero balance. The prototype uses the November 20, 2026 Ethereum mainnet registry snapshot and demo holdings. [Sera token registry documentation](https://docs.sera.cx/api-reference/)

**Assets and transaction history.** Maul requested a collapsible asset list and wallet-specific history on December 1, 2026. Open **My money**, then select a wallet. Assets starts expanded. The header button toggles the preview and its See all action. The expanded state is remembered independently for each wallet in the demo session.

Wallet details show up to three items in each section. Assets uses the holdings order above, and Transaction history shows the latest transactions first. **See all** appears when the section contains more than three items and opens the corresponding wallet list. Full lists show the first 20 items, then append another batch near the bottom until all items are visible. Back restores the wallet preview. Returning from a receipt restores the full transaction list's loaded rows and scroll position.

**3.3.0 See All redesign.** On 1 December 2026, Maul approved a clearer hierarchy for the two wallet-specific lists. Assets shows the token name above its symbol and searches the entire list by name or symbol, including items beyond the first batch. Funded assets appear by highest estimated RM value, followed by supported zero-balance tokens. Transaction History groups rows by local date, newest first, and shows the type, asset or currency when recorded, time, signed RM amount and relevant status. Type and status filters combine and only offer values present for the selected wallet. Both lists show their result count and a recovery action when a search or filter has no matches. An empty wallet history has no filter controls. Opening a receipt and returning preserves active filters, the loaded rows and scroll. Sort controls were deferred because the default order serves the primary task on each list.

**Search and filter refinement.** Assets uses an integrated search field with a clear action, retaining balance-value order. Transaction History groups sort direction, status and type in a single expandable control with selection chips. Newest first is the default. The collapsed control summarizes active choices. Date separators are quiet, and pending and failed rows pair a labeled status with a distinct color.

**2 December 2026 transaction history update.** Open **YouPage → See all currencies → YouApp Wallet → See all transactions** in 3.3.0 or 3.4.0. The **Transaction history** title appears above the wallet name. The wallet name, search field and filter button stay visible while the list scrolls. Rows are grouped by local calendar month and show the date, time, type, recorded currency, signed amount and applicable status. Search covers transaction titles, types, currencies and statuses across the full wallet history. The horizontal month selector expands below Search as the user scrolls down and collapses when they return to the very top. With reduced motion enabled, it opens and closes immediately. Select a month to filter the list or **All months** to restore the results across months. An active month appears as a removable chip in the results, including when the selector is collapsed.

The **Sort & Filter** bottom sheet uses the selected wallet's recorded types and statuses. It accepts an inclusive date range and supports newest-first and oldest-first order. **Apply Filters** commits the draft. **Reset** restores sheet defaults for the draft. Closing the sheet discards edits. Search, month, and applied filters combine. With no matches, **Reset Filters** clears them. A wallet with no transactions shows the empty state. Returning from a receipt preserves search, filters, loaded rows and scroll position. The activity references supplied the search, month grouping and filter-sheet patterns. The screen uses YouApp styling and the existing prototype transaction data.

**Prototype QA.** Local headless Windows Chrome covered 3.3.0 via YouPage and My money. Checks included month visibility before and after scrolling, month selection and clearing, search and no-match recovery, sort order, draft dismissal, date range validation, and receipt return with the active query and status filter. Screenshots were reviewed at 375 × 844, and sheet content and actions fit at 320 × 650. The 3.4.0 YouPage check confirmed the month reveal and sheet opening. The Fiat Wallet regression suite passed, including empty history, batched history, and receipt return. Native iOS and Android verification is pending.

**Redesign QA.** Local headless Windows Chrome passed through **3.3.0 → Features → My money → YouApp Wallet**, then both **See all** entries. Desktop checks covered name and symbol search, clearing a query, no results and reset, date grouping, oldest-first sorting, combined type and status filtering, and returning from a receipt with the status filter active. At 375 × 844, both lists and the expanded filter panel fit the viewport and their controls met the 44 px minimum target. Native iOS and Android remain unverified.

Transaction history stays visible below Assets and shows records for the open wallet. Simulated successful sends are recorded against the selected sending wallet. Rows with an available receipt open it, and Back returns to the wallet. A wallet with no records shows **No transactions yet**. Hidden balances also mask transaction amounts. Connected-wallet and Fiat Wallet activity use prototype records.

Local headless Windows Chrome QA through **My money** checked Fiat Wallet, YouApp Wallet, MetaMask, OKX, imToken, TP Wallet, and Other wallets. The checks covered the asset toggle on Fiat and MetaMask, the five-item previews, the single-currency and empty Fiat lists, all 41 MetaMask assets and 25 seeded MetaMask transactions loaded in batches, the empty state, the Fiat opening fee, and wallet isolation and receipt navigation after simulating MetaMask transfer completion. MetaMask was compared against the screenshot at 390 px content width. Native iOS and Android behavior and live wallet activity remain unverified.


**Wallet settings** contains **Set as main** on every wallet. It cannot be turned off while the wallet is the only connected wallet. Each balance card shows a shortened address beside a copy icon. The icon copies the full address and confirms when copying succeeds.

**External wallets** offer **Disconnect wallet** with confirmation. Turning off **Set as main** switches to YouApp Wallet if available, then another connected wallet. If the last wallet is external, create a YouApp Wallet before disconnecting it.

**Reconnect Wallet** is a separate scenario for an expired wallet session after identity approval. It uses the activation layout and shows the last Main wallet in a single read-only card. The button reconnects that wallet. YouApp Wallet uses the existing PIN prompt. An external Main wallet uses simulated approval in its wallet app, with Cancel and Try Again. Successful reconnection restores access and preserves the wallet list, balances, and Main setting. **Quick Scenario → Wallet → Reconnect** opens the preview. Actual session expiry and provider reauthorization require iOS and Android verification.

**Choose your plan** keeps the reference illustrations, tabs, and benefit order. Cards adapt to the screen width so all four benefits, requirements, and buttons remain readable. The **Current** label reflects the account tier. Annual VIP displays RM120 to match prototype checkout.

Each plan card places an ID icon and a **Required to join** row above the primary action. Free and VIP show **ID check**. SVIP shows **ID check + proof of income**. Windows Chrome checks confirmed that the icon loads and the requirement row and button fit and align at 390 px in 3.2.0 and 3.3.0 and at 320 px in 3.3.0. The VIP billing sheet opened from the plan card.

Wallet providers, quotes, top-ups, and payments use demo data. The stablecoin QR code is labeled as a demo. **Withdraw to bank** and **Back up wallet** open information about their flows. Preference changes apply within the prototype session. Native permissions and gateway connectivity require iOS and Android QA.

**Chrome QA** covers entry through YouPage, hiding balances, Booking Balance, single and multiple wallets, MetaMask and OKX connections, open-amount and fixed-amount QR codes, internal and external debits, quote refresh, pending payments and retries, card top-ups, stablecoin selection, opening a receipt from Settings, VIP checkout, Rewards and referral filters, preference changes, and the waitlist. At 375 px, QA checked access to the referral QR code, My money, currency selection, and the top-up keypad. Prototype controls sit outside the Wallet screen on mobile.

The Chrome comparison on the Free tier checked avatar size, card corner radius, chip spacing, and profile order against the reference HTML. QA also checked banners in Free and SVIP, the name after **Save Changes**, access to wallet actions, and verification text at 320 px.

**Chrome QA passed** for the uninterrupted Recent list, **See all**, and the empty MetaMask transaction state. From **My money → US dollar**, QA opened YouApp Wallet, MetaMask, and OKX Wallet from their header buttons and confirmed that token rows had no chevrons. At 375 px, QA also opened MetaMask from its header and checked Back navigation.

Chrome QA on Windows verified that Wallet settings precede Assets for MetaMask, OKX, Coinbase, imToken, TP Wallet, and WalletConnect at 390 px. It also covered all MetaMask asset pages on desktop, keyboard pagination at 390 px, and pagination in a wallet with no holdings at 320 px.

Chrome QA checked **Reconnect Wallet** from Quick Scenario and the expired YouPage banner. The desktop run set YouApp Wallet and OKX as Main in turn and verified that each appeared as the sole wallet card. It covered PIN dismissal and confirmation, OKX cancellation and retry, and preserved wallet IDs, Main setting, and balances. At 375 px, the reconnect button stayed visible and PIN confirmation restored access.

The HTML audit corrected the position of the **Pay with** bottom sheet and restored **Top up to use** with the currency preselected. Wallet and friend filter rows keep their swipe position when the selection changes. Referral history shows initials only. Settings shows the wallet count when more than two providers are connected.

## Batch 1

The first batch made Scan to Pay easier to reach and aligned amounts across Pay and History. The notes below document the design and testing for that batch before the HTML redesign above replaced those screens.

- **YouPage** places the balance, Scan to Pay, Top Up, and Rewards above referrals and activities. The YouApp Wallet balance shows the MYRT available for payments. **View Wallets** opens the wallet list, and Booking Balance is available in **Wallet and Activities**.
- **Scan to Pay** uses the existing tier and PIN rules. Fixed-amount QR codes have no keypad. Pay shows the recipient amount, fee, any applicable rebate, and total debit separately.
- **Paid**, **Receipt**, and **History** use the same record. A pending payment holds funds until the status is updated. A failed payment releases the reserved funds and lets the user retry. Funds from a completed top-up remain available.

## Acceptance criteria

| ID | Action | Expected result |
| --- | --- | --- |
| AC-01 | Open YouPage, use **Hide Balance**, then open Booking Balance | Scan to Pay is the primary action. Amounts on YouPage are hidden. Booking Balance is separate from the payment balance. |
| AC-02 | Choose an open-amount QR code, enter RM25 on the Free tier, and pay | The recipient gets RM25.00. Pay and Receipt show the RM1.50 fee and RM26.50 total debit. History opens the same reference. |
| AC-03 | Choose a fixed-amount QR code, then tap **Back** | The amount is read-only. **Back** returns to the scanner without creating a transaction. |
| AC-04 | Pay in the **Pending Next Attempt** scenario, then select **Check Payment Status** | The status is Pending before resolution. After resolution, the reference stays the same and the balance changes only once. |
| AC-05 | Pay in the **Fail Next Attempt** scenario, then select **Try Again** | The failed attempt creates no debit. The review screen retains the recipient and amount. The next payment creates its own successful record. |
| AC-06 | Pay with a low balance or an amount that requires a PIN | **Top Up & Pay** covers the shortfall. An incorrect PIN shows feedback and allows a retry. |

### Card, E-wallet and Online Banking receiving wallet

**December 29, 2026 · Product request.** In 3.4.0 and both 3.5.0 previews, open **YouPage → Top Up** and choose **Card**, **E-wallet** or **Online Banking**. The amount screen shows **Receive to** above the fee summary. The separate Fiat Wallet top-up and payment shortfall flows keep their fixed destinations.

**Card entry · December 29, 2026.** Product confirmed that the payment provider collects the card number in its WebView. The mobile amount screen omits saved cards, the Change action and card inputs. The prototype simulates payment confirmation without opening a live provider page.

**Amount entry · December 29, 2026.** All top-up methods using the amount screen omit the green line repeating the amount, including the dedicated Fiat Wallet flow. Where available, **Receive to** follows the amount directly. The fee summary and payment total stay visible. Windows Chrome QA confirmed that entering RM222 by card still shows a 2% fee of RM4.44 and a total of RM226.44.

| Setup | Expected behavior and recovery |
| --- | --- |
| One connected wallet | Show its name and shortened address without a picker. |
| YouApp Wallet and MetaMask connected | A new top-up defaults to YouApp Wallet. Open **Choose Receiving Wallet** and select MetaMask. Keep the amount and fee. Cancel keeps the previous selection. Going back and changing methods keeps the same destination within the draft. |
| Confirm a top-up | Show the wallet and shortened address before confirmation. Credit only the chosen demo wallet. Completion, history and the receipt identify the same destination. |
| Disconnect the selected wallet before confirming | Reject a stale confirmation without crediting another wallet. Return to amount entry to review the available wallet, or go back to methods if none remain. |

**Windows Chrome prototype QA, December 29.** `--topup-destination` passed for Card on 3.5.0 at 390 × 891 and 390 × 854, E-wallet on 3.5.0 Changes at 375 × 812 and Online Banking on 3.4.0 at 320 × 640. Checks included single and multiple wallets, cancellation, mock credits and receipts. Card also covered removal of the card selector, spacing below the amount, wallet disconnection and switching methods. Fresh YouApp Wallet and dedicated Fiat Wallet credits passed separately. The broader `--fiat-wallet` suite stopped at its 3.3.0 wallet list expectation, which omits Booking Balance. Native builds, provider WebView and settlement remain untested.

### Top up by payment method in 3.4.0 and 3.5.0

**MYR amount breakdown.** Card, E-wallet and Online Banking show Transaction fee, You receive and You pay in that order. Display the calculated fee once as a ringgit amount. In Windows Chrome at 390 px on both releases, checked that RM20.00 yielded totals of RM20.40 for Card, RM20.50 for E-wallet and RM20.10 for Online Banking. Each confirmation matched its summary. Cancel returned to the amount entry screen.

**Card amount entry.** In YouPage → Top up → Card (MYR), start at RM0.00. Digits enter sen first. Typing 1, 0, 0, 0 shows RM0.01, RM0.10, RM1.00 and RM10.00. Delete reverses one digit at a time. Show Transaction fee as an amount only, You receive and You pay in that order. The Top up button shows the amount credited. Confirmation shows the total including the fee. Keep the RM20 minimum.

**Chrome on Windows, browser prototype.** Verified the keypad, deletion, fee and minimum in 3.4.0 and 3.5.0. In 3.5.0, cancelled and reopened confirmation at RM100, then confirmed the simulated top-up and saw 100.00 MYRT credited. Checked that E-wallet still accepts a manually entered decimal amount.

**30 December 2026 · Product correction.** Restore the December 29 MYR method order and the three distinct payment logos in 3.4.0 and both 3.5.0 previews. Open **YouPage → Top up** with an active YouApp Wallet. Use **Top Up scenarios** for the currency preview. In 3.4.0, open **Online banking · FPX** or **DuitNow Transfer** for the dedicated review flows. Back returns directly to **Default MYR** from either amount screen. **Five currencies** keeps the currency selector and selection through Back within that top-up. The 3.5.0 scenario panel also offers balance and swap presets.

| Setup | Expected result and recovery |
| --- | --- |
| Open Top up in MYR | Show Card with Visa and Mastercard, E-wallet with Boost, Online Banking with FPX, then Stablecoin with Sera branding. Omit the green footer. Show fees on amount entry. Back returns to the methods. |
| Enter RM100 by card | Show the receiving wallet, RM2 fee and RM102 payable. Keep the amount when changing wallets. The saved demo card is limited to payment recovery scenarios. Cancel returns to edit. Confirm credits the chosen demo wallet once. |
| Choose Stablecoin with only YouApp Wallet | Show Coin and Wallet. Open Wallet to see the selected wallet and Add wallet. Back from the connection screen keeps the coin, wallet and QR. Copy uses the unformatted demo address. Share includes the selected coin, wallet and address. |
| Select Add wallet or switch wallets | After simulated verification, return to the deposit with the new wallet selected and the original coin. Selecting a wallet updates the QR, address and any preview balances. The header back arrow returns to methods. |
| Change payment method from Stablecoin | Use Back to return to the main Top Up list. Selecting Card or E-wallet opens amount entry with the same receiving wallet. |
| Use an existing balance | Select a balance scenario in either 3.5.0 preview to swap to MYRT. The quote, retry and expiry scenarios below still apply. |

**30 December 2026 · Windows Chrome QA.** Compared the 390 × 848 prototype with the supplied screenshot. Verified the three logo assets, method order, receiving wallets and simulated payments at widths of 320, 375 and 390 px. The 3.4.0 currency, FPX and DuitNow review links passed. The 3.5.0 deposit, balance swap, expiry and retry checks passed. No live deposits or native builds were exercised.

**30 December 2026 · Product decision and QA.** Keep Wallet visible with one receiving wallet so users can add another from the deposit screen. Chrome on Windows, 3.4.0, Default MYR passed at 320, 375, 390 and 430 px. Both rows and Add wallet fit. Back preserved the USDT address. Completing the MetaMask simulation kept USDT selected and changed the address. Switching back restored the YouApp Wallet address.

### Stablecoin Top Up and existing balances in 3.5.0

**Coin picker, 3.5.0.** The selected Coin row shows the coin icon, symbol and indicative rate on one line. The open list excludes the selected coin. Each alternative shows its currency name and amount below the rate, for example US dollar &middot; 57.00. When balances are hidden or unavailable, keep the name alone. Selecting a new deposit coin returns the previous one to the list.

**30 December 2026 · Product decision for the MYR Coin picker.** From YouPage → Top Up → Stablecoin, choose a coin with a visible positive balance in the receiving wallet to open Convert. Prefill the full available coin amount, start the simulated quote and allow edits. Use the existing MYRT destination for other stablecoins. For MYRT itself, use the standard editable MYRT to USDC pair. Only Confirm Swap submits the simulated transaction. Back restores the original deposit coin and wallet. A zero, hidden or unavailable balance keeps the deposit flow with the selected coin and QR. The separate In your wallet list still starts with an empty amount.

**Picker QA · Windows Chrome 159, headless.** The 3.5.0 Top Up entry and 3.5.0 Changes feature shortcut passed EURC 12.40, XSGD 30.00, USDT 57.00, MYRT 1,240.50 and deposit selection for USDC, JPYC and TGBP. Checked picker overflow at 320, 390 and 430 px. In the 3.5.0 single-balance scenario, edited 3.35 USDT to 1.25, confirmed the demo swap and reopened the picker after the receipt. The next quote used the remaining 2.10 USDT. Zero and unavailable balance presets kept deposit selection available.

**Browser QA.** Windows Chrome, 3.5.0. Checked all seven coins at widths of 320, 375, 390 and 430 px. Each selection left six distinct alternatives. Keyboard selection restored focus to the header. Checked for overflow, hidden amounts and currency names on rows without an amount.

**29 December 2026 · Browser prototype · Decision owner — Product**

Product removed the alternative payment shortcut and its bottom sheet from 3.4.0 and both 3.5.0 previews. The default deposit screen ends with the QR card. The main Top Up list retains all four MYR funding methods. Show fees at amount entry. The address label reads **Your Ethereum address** regardless of coin. Keep the selected coin and its simulated rate in the Coin row. The QR payload and shared text still identify the demo.

Open **YouPage → Top Up → Stablecoin** with an active wallet. In both 3.5.0 previews, **Features → Stablecoin Top Up** opens the same [deposit screen](../../3.5.0/?demo=stablecoin-topup). Select **Current balances** or a preset such as the [single balance example](../../3.5.0/?demo=stablecoin-topup&balance=single) to review swaps. Balance presets use a disposable YouApp Wallet session. Select **Deposit only** to restore the normal layout.

| Scenario or setup | Expected behavior and recovery |
| --- | --- |
| Deposit only (default) | Show Coin, Wallet, the Ethereum warning, QR, address, Copy, Share and provider branding. Hide In your wallet and View all. |
| Current balances or Multiple balances | Show up to two positive supported stablecoin balances in the selected wallet, excluding MYRT. View all opens the full list. Choosing a row sets the source and fixes the destination to MYRT. Cancel returns to the same wallet and deposit token. |
| 3.35 USDT | Enter an amount or use Max. Show the selected wallet, rate, network, provider, fee, estimated MYRT and expiry. Only Confirm swap starts processing. The receipt identifies the wallet. Back shows refreshed balances. |
| MYRT only | Hide the existing balance section and keep the deposit controls available. |
| Below minimum | Disable the row and show the smallest input that produces one MYRT cent at the simulated rate. |
| Balances unavailable | Allow deposits while the balance lookup fails. Retry restores the demo balances. |
| Expire quote or Fail next swap | Enter a valid amount and wait for the quote before applying either scenario. Refresh an expired quote. A failed confirmation preserves the amount and balance for Retry swap. |
| Multiple wallets | Change Receive to. Update balances, address, QR, Copy Address and Share together. A swap debits and credits only the selected wallet. |

Keep 16 px side margins and allow vertical scrolling on compact displays. Deposit tokens are independent of existing balances. The external deposit screen makes no promise of automatic conversion. Product and Engineering must confirm provider settlement, supported pairs, minimums, fees and quote validity before native handoff. The prototype reuses the two-minute demo quote and simulated zero fee. Wallet approval, live Sera settlement and native iOS and Android behavior remain unverified.

**30 December 2026 · Windows Chrome QA after shortcut removal.** Verified that the QR card is the last item in the default 3.5.0 view at 390 × 849. Back returned to the main list, where RM20 produced simulated totals of RM20.50 by E-wallet and RM20.40 by Card. The Changes preview passed switching between deposit and current balances. The 3.4.0 checks covered the deposit layout at 320, 375 and 390 px, keeping MetaMask on E-wallet amount entry after Back, simulated copy and share, and the unavailable-wallet state.

**QA · Windows Chrome 159, headless.** Passed the normal YouPage path in 3.5.0 and the Features shortcut in 3.5.0 Changes. Checked mobile widths of 320, 375, 390 and 430 px. At 390 × 844 verified the single USDT example through Max, expiry, refresh, simulated failure, retry, receipt and Back. A separate MetaMask simulation debited 1.25 USDT from 100 and left the YouApp Wallet balance unchanged. The desktop suite at 1440 × 960 in `tools/qa-december-350.py` passed, including the balance presets and restoration. The 3.4.0 `--stablecoin-topup` and 3.3.0 `--convert` regressions in `tools/qa-wallet-reference.cjs` passed.

### Earlier stablecoin top-up receiving wallet layout

Open **YouPage → Top Up → Stablecoin** with KYC approved and a wallet active. The screen uses the in-app Top Up illustration supplied as a reference and the existing token icons. The selected token and Ethereum (ERC-20) appear directly above the QR card. The screen ends with the QR card. Use the header back arrow to return to the method picker.

| Setup | Expected behavior and recovery |
| --- | --- |
| One connected demo crypto wallet | **Receive to** shows its name and shortened address. The deposit card shows the full address and its demo QR. |
| Multiple connected demo crypto wallets | **Receive to** opens **Choose Receiving Wallet**. A fresh flow defaults to YouApp Wallet when available, then the main eligible crypto wallet. Cancel keeps the selection. Choosing a wallet updates the QR, address, Copy Address, and Share together. Changing tokens keeps the wallet selection. |
| The selected wallet becomes unavailable | The screen falls back to an eligible wallet. If none remain, it hides the QR and address actions and directs the user back to the method picker using the header arrow. If clipboard access fails, the address can be selected manually. |

The prototype uses fixture addresses. The QR encodes demo text with the selected wallet's address, and Share includes the demo notice, wallet, token, network, and address.

**Prototype QA passed** in headless Chrome on Windows for release 3.4.0 at 390, 375, and 320 CSS px. Checks covered the normal Top Up entry, single and multiple wallets, cancel, token and wallet changes, simulated Clipboard and Share calls, the unavailable-wallet state, and return to the method picker. QR codes decoded to the expected demo addresses for YouApp Wallet and MetaMask. The Fiat Wallet regression suite also passed. Native builds and live deposits remain untested.

### Scan to Pay camera controls

**Product decision.** The upload arrow was hard to identify as a way to select a saved QR. Place **Show QR** on the left, **Pay** in the center and the gallery icon on the right. Label the gallery action **Choose QR from gallery** for screen readers.

**Browser QA.** Passed in the 3.4.0 prototype from YouPage in Windows Chrome at 439, 390, 375 and 320 px. Checked footer order, gallery access, retry after an unreadable sample photo, My QR and Pay. The gallery uses simulated photos.

The scanner shows the DuitNow and PayNow logos side by side below the title. The bottom row has icon buttons for **Upload from photos** and **Show QR**, with a **Pay** button and wallet balance between them. Upload opens the existing sample photo picker, Pay opens the sample QR chooser, and Show QR opens **My QR**. PayNow artwork appears in the scanner. In 3.5.0, the camera prompt covers YouApp, local-payment, and merchant QR types. The sample chooser covers merchant and personal DuitNow QR codes, a local-payment QR, and a YouApp wallet QR for Send.

### Recipient labels by QR type in 3.5.0

Recipient identity follows the scanned QR type across Scan and Pay, merchant details, and merchant insight:

| QR type | Recipient label |
| --- | --- |
| YouApp wallet QR | The recipient's `@username` |
| Non-YouApp local payment QR, including the Touch 'n Go demo sample | **Local payment** |
| Merchant QR or business account | **Business account** |

In 3.5.0, these recipient labels use text color `#6B6785`.

The payment confirmation in 3.5.0 also identifies the payment network and merchant partnership. A YouApp partner shows **YouApp Merchant**, an external merchant shows its network followed by Merchant, and the local-payment fixture shows **Payment via DuitNow**. Merchant details and insights retain their Business account label. Cross-border confirmation shows Payment via PayNow.

The Touch 'n Go row is a prototype fixture for checking the local-payment label and uses the existing simulated Pay flow. It does not represent live Touch 'n Go QR scanning or settlement. Website links and other unsupported QR data remain errors. This wording change is scoped to 3.5.0; earlier releases keep their existing labels.

**Prototype QA passed.** Local headless Windows Chrome at 1440 × 1024 checked the `#6B6785` recipient label color on merchant Pay, local-payment Pay, YouApp Send, Merchant Detail, and Merchant Insight. It also checked the merchant and local QR text, the QR icon, and the YouApp handle. A 3.4.0 check confirmed its existing merchant username label remains unchanged. The Scan to Pay regression passed at 390, 375, and 320 px for its logos, footer actions, sample-photo recovery, Show QR, and Pay entry. Native iOS and Android behavior and live local-payment provider integration remain untested.

## Decisions for the next batch

- Confirm the combined balance definition, funding source per transaction, supported assets, quote lifetime, and external wallet network fees.
- Confirm top-up methods by currency and country and the settlement rules.
- Finalize SVIP pricing and the limits that apply across plan selection, Settings, and payments before handoff.

## Send flow

Both versions keep crypto Send and Receive. Send starts with the recipient, then shows the source wallet, token, available amount, fees, and total. The external-address check shows the full address and Ethereum network. A connected wallet uses provider approval. YouApp Wallet requires PIN when the total debit, including fees, is equivalent to RM100 or more.

Each crypto wallet detail shows **Send** and **Receive** side by side on the balance card. Send preselects the open wallet as the source. Receive opens that wallet's address QR. Windows Chrome verified matching sources and addresses, equal button widths, and Back navigation for every configured demo wallet at 390 px in both versions and at 320 px in 3.3.0.

The Send recipient screen groups search, Scan QR, and Paste address together, with recent recipients and YouApp friends below. Search shows a brief skeleton while the query settles, announces the result, and keeps focus in the search field. No results offers another way to find the recipient. Incomplete and own-wallet addresses have separate messages. Friends without an active wallet remain visible as unavailable. Clearing the query restores the default lists.

Send uses the Pay layout and visual styles for the amount, summary card, keypad, and primary action. The amount screen shows the source wallet, token, available balance, Max, fees, total, and optional note. Send starts processing or opens the required authorization directly. An external recipient requires an address check, and a source wallet with insufficient ETH opens the network-fee recovery options.

Windows Chrome verified direct PIN and provider approval, optional note retention, the external-address check, and low-ETH recovery at 390 px in 3.2.0 and 3.3.0 and at 320 px in 3.3.0.

On the same browser and viewports, the shared PIN rule passed the RM99.99 and RM100 boundary checks. A small Send completed in simulation without PIN, and a larger Send opened the PIN screen.

Windows Chrome verified the redesigned screen at 390 px in 3.2.0 and 3.3.0 and at 320 px in 3.3.0. Coverage included alignment, touch targets, recent and unavailable recipients, loading, no results, handle and phone search, address validation, and the amount-screen handoff from simulated paste and QR scan.

Reference patterns were checked against [MetaMask Mobile](https://support.metamask.io/managing-my-tokens/moving-your-tokens/how-to-send-tokens-from-your-metamask-wallet/) for account, token, network and fee review, [Phantom](https://help.phantom.com/articles/5530158379539) for recipient and QR selection, and [Trust Wallet](https://trustwallet.com/blog/academy/como-enviar-e-receber-criptomoedas-na-trust-wallet) for the address, network and amount check.

## Verification coverage

Local Windows Chrome checks passed for 3.2.0 at 320 px and 3.3.0 at 375 px. Coverage included Fiat Wallet routing, address validation, simulated clipboard permission and paste, fee-aware Max, PIN and animated success, low-ETH recovery, simulated connected-wallet approval, and QR routing.

- **Passed in Chrome on desktop and at 375 px.** AC-01 through AC-06 were exercised by clicking through the prototype, including retrying an incorrect PIN successfully, using a personal QR code, testing an invalid QR image, and opening the same receipt from History in both YouPage and Settings.
- **Simulated.** The scanner, top-ups, and settlement in this flow are simulated. Payment records live in the prototype session.
- **Native builds are untested.** The camera, native PIN flow, transaction contracts, backend idempotency, and app lifecycle when returning from the gateway need verification on iOS and Android.

## Expired VIP on YouPage

App Review reported that the reviewer could not access the subscription purchase flow and requested a demo account with an expired subscription. The YouPage design gives former VIP members a place to see their status and resubscribe.

- **State and placement.** An approved member on Free with an expired VIP subscription sees an illustrated card immediately above Invite Friends. Free members without expired VIP history and active VIP or SVIP members do not see it.
- **Resubscribe.** Tap the expiry notice to open **Free Tier Benefits**, which explains the move to Free and the benefits of VIP. **Dismiss** hides the notice for the session. **Renew VIP** in the benefits dialog opens the existing plan picker on VIP. Successful checkout restores VIP and removes the card.
- **Preview.** In prototype controls, select **VIP end date → Expired**, then open **YouPage**. The scenario sets the account to Free.
- **QA.** Chrome passed in shell 3.2.0 at a 1440 px browser viewport and 3.3.0 at 375 px. Checks covered visibility by state, placement, card width, entry to VIP, cancelling the period picker, and successful simulated monthly checkout. Native subscription behavior and demo-account access remain unverified.

### Expired VIP in Settings

**YouPage → Settings** shows a compact **Membership** row directly below the profile. It displays **Free plan**, **VIP active**, or **SVIP active** according to the account tier. Free members with expired VIP history see **VIP expired**, a pale gold crown, **You’re on the Free plan.**, and **Renew**. The action opens the existing VIP plan picker. Back returns to Settings. Dismissing the YouPage reminder leaves the Settings action available. Successful renewal changes the row to **VIP active**.

**Scenario.** In 3.3.0, select **Features → Expired VIP** to seed a former VIP on the Free plan and open Settings. **Expired VIP scenarios** appears directly below the feature shortcuts. Switch among **Expired**, **Free**, **VIP active**, and **SVIP active** while Settings is open. The selected button reflects the current state. Use **Renew** in the expired state to preview plan selection and renewal.

Settings shows the account tier in Membership. Tapping the Free, VIP, or SVIP row opens its Tier Benefits sheet. Free shows standard fees and rewards. VIP shows the simulated expiry date, 30 days from the current date by default or three days away in the reminder scenario. SVIP shows lifetime membership for the paid tier or access through Elite for an active Elite grant. Native expiry dates must come from the account entitlement.

**QA.** Local headless Windows Chrome on 3.3.0 verified the feature shortcut at 375 px, membership states, the expired row and its alignment, direct entry to VIP plan selection, cancellation back to Settings, and successful simulated renewal. The App Store review build and native purchase remain unverified.

### Three-day VIP reminder

Active VIP members see an illustrated renewal reminder above Invite Friends three days before expiry. **Renew VIP** opens the VIP plan picker. A successful simulated renewal clears the reminder. Preview it by selecting **VIP end date → In 3 days** before opening YouPage.

## Membership lifecycle design handoff

**Status** Draft for product and design review. **Decision owner** YouApp Product Lead (proposed). This covers the YouPage reminder, plan selection, checkout and recovery, and the downstream effects of a tier change.

| Effective account state | YouPage treatment | Action and outcome |
| --- | --- | --- |
| Free without VIP history | Existing Free plan treatment | Existing plan discovery |
| Active VIP with more than three days left | Existing VIP treatment | Renewal remains available from plan details |
| Active VIP in the final three days | Illustrated reminder above Invite Friends. Show the actual end date and use a day count that updates through the last day | **Renew VIP** opens VIP plan selection. A successful renewal extends from the existing end date |
| Former VIP, now on Free | Illustrated expiry card in the same position. Explain the current tier and the benefits of returning | **Renew VIP** opens VIP plan selection. Successful purchase starts a new VIP period |
| Active paid SVIP | Existing SVIP treatment. Show permanent membership in plan details | Lifetime purchase has no renewal date |
| Active Elite-granted SVIP | Existing SVIP treatment while the grant is effective | Elite status is managed through the existing Elite flow |
| Elite grant revoked | Existing Elite cancellation notice and **Contact Admin**. YouPage reflects the resulting effective tier | If a paid tier is still valid, retain it, subject to PRD question Q11. Show a VIP reminder only if restored VIP is within the three-day window. Confirm the expiry-card eligibility for previously paid VIP that expired during the grant |

Use the same illustrated card and position for both timed VIP states. The plan picker, tier details, checkout, and result should agree on the effective tier, expiry date and whether the action extends an active period or starts a new one. Back and Cancel preserve the current membership and return to the prior screen. Interrupted, pending or failed purchases preserve the last confirmed entitlement and provide the checkout flow's recovery action. Keep Top Up available when funds are insufficient and refresh the balance before retrying. For paid SVIP applicants, keep the existing in-review, declined with retry, and approved with Continue to Payment states. If a renewal crosses the expiry boundary, refresh the entitlement and confirm the applicable terms before charging if the terms changed.

| Acceptance criteria | Verification |
| --- | --- |
| Check VIP at D-4, D-3, D-2, D-1 and the local expiry boundary, including reopening the app | Prototype covers D-3 and expired scenarios. The server-driven dates, intermediate countdown and native reminder delivery need verification |
| Complete or cancel VIP renewal and resubscription. Exercise pending, failed and retried purchases | Prototype covers cancellation and simulated success. Verify native entitlement refresh, charged terms and duplicate-order handling |
| Verify active paid SVIP, Elite-granted SVIP, and grant revocation with paid VIP, paid SVIP, and no valid paid tier | Verify effective tier, displayed status and available actions. Grant fallback needs product confirmation under Q11 |
| Verify effective tier changes are reflected in the badge, plan picker, payment fees and limits, and referral rates. Check existing payment-limit entry points | Pending cross-flow and native verification |
| Sign in with the expired VIP demo account and reach the native purchase sheet from YouPage | Pending iOS build verification and App Review Information credentials |

If SVIP is moving to a fixed term, the Product Lead needs to confirm which purchases or grants expire, whether existing lifetime purchases are grandfathered, and which tier and benefits apply afterward. Design can then define its reminder, expiry and repurchase states.

**Prototype gaps found in review.** The Tier Benefits sheet labels all SVIP as permanent, including Elite grants. The Elite revoke scenario always switches to Free. The Tier Benefits renewal shortcut opens checkout directly, while the YouPage card opens the picker. Review the sheet copy by entitlement source and align the renewal entry points so the user chooses a period before checkout.

### Compact reminder placement

The latest design uses a floating notice near the bottom of YouPage for both VIP states. It sits outside the scroll content. The balance, payment actions and Invite Friends retain their original order and spacing. The member can dismiss it or open VIP plans directly. They can return to the same action from the tier badge. In the prototype, dismissal lasts for the session and changing the tier or VIP end-date scenario resets it.


## Transaction receipt layout

- **Decision.** Use the supplied Scan to Pay receipt as the shared layout for transaction details in both prototype renderers. Keep the status and amount above the Payment and Details sections, with Download and Share at the bottom. Show the rows recorded for each transaction and keep existing recovery and follow-up actions available.
- **History.** Successful bill and membership payments add records to the prototype history, retaining the amounts and payment methods used at checkout. Top-up records created before this change can still open, with fee and total shown when recorded. A full transaction hash opens the configured explorer in a new tab and can be copied separately. Placeholder and abbreviated hashes are omitted.
- **Chrome prototype QA.** The 393 px receipt check opens Scan, Top Up, Swap, Bill, VIP, Red Packet and booking details through history, including returning from Wallet 2.0 to App 3.0 history. It checks the full explorer URL with a seeded hash, copies the hash, and downloads the receipt as text. The swap suite separately exercises payment recovery and the 375 px layout. Native builds and the native share sheet were not exercised.

## Singapore PayNow scenario in 3.4.0

Open **Scan → Pay → PayNow QR · Singapore**. The fixed sample pays Sandbox CFC Hawker SGD 50.00. The Pay screen shows the demo exchange rate (1 SGD = RM3.1954) under the recipient amount, followed by the MYR conversion, gas fee, payment fee and total. The wallet debit and payment limits use MYR. Review the payment and enter the usual wallet PIN when prompted.

In **Transaction History**, open the Sandbox CFC Hawker sample to review the original SGD amount, exchange rate and MYR breakdown. The sample does not affect wallet balance. Completing the scenario adds a separate record. The rate and payment are simulated.

Prototype QA passed in headless Windows Chrome at 1440 × 1024. Checked the scanner sample, Pay screen rate and total, PIN, completed receipt, sample history receipt, and return to history. Native builds and provider settlement remain untested.

Choose **PayNow QR · Enter amount** to try an open-amount SGD payment. The Pay screen offers 50, 100, 120 and 240 in the recipient currency and a numeric keypad for custom amounts. The MYR conversion, fee and total update with the amount. Fixed QR codes keep their locked amount.

In **YouPage → Settings**, the profile card shows the current plan. A separate Membership section shows the plan status and a Renew button for expired VIP. Windows Chrome prototype checks covered fixed and editable SGD, the amount presets, keypad entry, expired VIP, and the Discover search tile.
