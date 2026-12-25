# Fiat Wallet (MYR e-money account)

**Status:** Automatic opening and paid activation debut in 3.3.0 and remain available in 3.4.0. Scan to Pay and crypto Send/Receive are available in all three releases. Existing provider details remain under Open questions.
**Renderer:** Wallet 2.0, `prototype/wallet2/ewallet.js`.

## Problem

Receive (in ringgit), Bill payment and Mobile reload run on MYR rails. YouApp needs to burn the user's MYRT and credit ringgit to a Fiat Wallet in the user's name at the moment of use. Opening that account normally costs RM50. Verified users with more than RM100 in successful MYRT activity qualify for automatic free opening. Most users only scan and pay, so they should never be asked to open it or pay for it.

## Decisions

| Topic | Decision | Source |
| --- | --- | --- |
| When to activate | Only when the user wants Receive (to the Fiat Wallet), Bill payment or Mobile reload. Scan to Pay and wallet activation are unchanged | Douglas, 24 Nov chat |
| RM50 | One-time **account opening fee**. Not added to the Fiat Wallet balance. History shows "−RM50.00 · Fiat Wallet opening fee". Its receipt shows the amount paid from the existing MYRT balance and the amount covered by the selected top-up method when applicable. | Kevon, 24 Nov chat; Maul |
| Opening fee funding | Apply existing MYRT and collect any shortfall with the selected top-up method. The fee does not become a wallet balance. | Maul |
| Bill and reload funding | Use Fiat Wallet MYR first, then MYRT at 1:1, then the existing card top-up for the remaining amount. Disclose the card charge, biller amount, and any rounded remainder credited to YouApp Wallet. Both payment paths require PIN at RM100 or more. | Maul, Fiat Wallet review follow-up |
| Receive | Every wallet detail screen has Receive. Crypto wallets (YouApp Wallet, connected MetaMask/OKX) show their address and QR with no Fiat Wallet needed. The Fiat Wallet shows its DuitNow QR and account number and needs activation | Maul |
| KYC | Existing approved KYC covers the Fiat Wallet. Use the existing identity flow when verification is missing or rejected. Pending verification blocks activation | Maul |
| Product name | **Fiat Wallet** across the feature. The activation page is **Activate Fiat Wallet** | Leadership feedback, confirmed by Maul |
| My money | Fiat Wallet appears under **Wallets**. Its active MYR balance counts once in **All**, **Total balance**, and **Ringgit**. The balance bar groups amounts by wallet and shows the wallet name and RM amount on hover or tap. | Maul, 1 Dec 2026 |
| Wallet navigation | In 3.3.0 and 3.4.0, tapping an active wallet in **My money** opens its own detail page. **All** marks the combined overview, and Back returns to it. Fiat Wallet uses the shared wallet balance card with its DuitNow account information and actions below. | Maul, 1 Dec 2026 |
| Automatic opening | Starting with 3.3.0, cumulative successful MYRT activity over RM100 waives the fee. Failed, refunded, and pending activity is excluded. Reuse verified identity and a saved verified number. An eligible account without a verified phone verifies it once and continues without a fee in the prototype | Leadership feedback and Maul, 24 Nov 2026 |
| Phone number | Paid activation verifies a phone number by SMS code **before** the RM50 is charged, so a wrong code never costs money. Any country (default Malaysia +60): a Country field opens a full-screen Choose country list (flag, name, dial code, search), like the system phone setup. Profile and Fiat Wallet share the saved verified number. Later paid activation reuses it. Change it in Edit profile › Mobile Number with a new SMS code | Maul, 24 Nov |

## Automatic opening

On the first Bill payment, Mobile reload, Fiat Wallet Receive, or explicit wallet activation request, an inactive wallet checks eligibility. RM100.00 stays on the paid path. RM100.01 qualifies. An eligible user sees a short opening status, then continues to the biller list, network list, DuitNow Receive details, or wallet details according to the original action. Bills and reloads keep their existing payment confirmation. If automatic opening fails, Try again uses the same destination and Back returns to the previous screen. The automatic path creates no opening-fee transaction or balance deduction.

The prototype sums its simulated history and available Wallet 2.0 MYRT Scan to Pay and top-up records. Production must use authoritative transaction and account records across all supported transaction types and prevent duplicate account creation or duplicate payment on retry.

## Paid activation and follow-on flow

1. YouPage: **Bill payment** and **Mobile reload** tiles sit below Top up and Rewards.
2. Tapping Bill payment, Mobile reload or Fiat Wallet Receive while the Fiat Wallet is not active opens the **Activate Fiat Wallet** sheet: illustration, why, one-time RM50 activation fee, and identity and phone verification statuses. Approved identity and verified phone numbers show **Completed**. An unverified phone number shows **Pending**. Below RM50 of MYRT, the sheet shows the exact shortfall and explains that users can top up on the next step. Buttons: Continue, Not now. Continue opens payment directly when the profile already has a verified number.
3. **Phone number**: country code picker (search, any country, +60 default) and number. Send code is enabled once the length fits that country. A number already linked to another Fiat Wallet shows an error under the field.
4. **Verify phone number**: a modal card over the phone-number screen, like the login OTP: "Code sent" toast, 6 boxes on the number keypad, Resend Again after 30 s, Cancel back to the number. Checks automatically at 6 digits. Wrong code shows tries left; 5 wrong codes lock for 10 minutes. Resend after 30 s, Change number goes back. A correct code opens the payment step.
5. **Activate Fiat Wallet** shows the verified phone number and a breakdown of the RM50 opening fee. With enough MYRT, it shows the activation fee once, identifies YouApp Wallet MYRT as the payment source, and shows **Pay RM50.00 & activate**. With insufficient MYRT, it shows the existing MYRT contribution, the required top-up, and the amount charged to the card if selected. The primary action shows the top-up amount. **Change** opens **Choose Top-Up Method** for debit or credit card, MYRT, USDT, and USDC. The activation review shows the MYRT contribution and the remaining charge in the fee breakdown. The method picker repeats the MYRT contribution and top-up amount for context. Both screens explain where the fee appears in history. **Use this method** applies the choice. Back discards the draft. If a card is declined in the simulated low-balance flow, the review shows the error and keeps the breakdown. The wallet stays inactive and MYRT remains available. **Try again** retries the payment. **Use another method** opens the picker.
6. **Fiat Wallet activated**: RM50.00 with “Account opening fee paid.” History shows the −RM50.00 debit. Details include account number (copy), phone number, paid with, reference, date. One primary action resumes Bill payment, Mobile reload, or Receive. Done from My money opens Fiat Wallet details. This supersedes the 25 Nov return-to-origin decision.
7. Bills and Mobile reload follow the existing W6 flows (biller or network, number, fetched or chosen amount, PIN at RM100+, Paid, Receipt). The review and receipt show the same funding split, including the card charge and remainder if a top-up is needed. A confirmed payment updates balances and history once.
8. **My money** shows **All** first, followed by active **Fiat Wallet**, **YouApp Wallet**, and connected wallets. When Fiat Wallet is inactive, it appears after **YouApp Wallet**. The inactive Fiat chip says **Activate** and starts the existing activation flow. The active chip shows its balance and opens **Fiat Wallet** details (balance, account number and name, Top Up, Receive, and history. Pay bills and Mobile reload appear in Payments below the card). **Connect other wallet** is the final item in the rail.
9. **Receive to Fiat Wallet**: DuitNow QR, account number with Copy, Share QR.

## States

| State | Behavior |
| --- | --- |
| Not activated | The Fiat Wallet chip has a gray background and icon badge with an **Activate** action. It contributes RM0 to All. Eligible verified users open automatically from an activation trigger. Other users see the existing activation sheet |
| Activating | Button shows "Opening your Fiat Wallet…" and is disabled |
| Active | The Fiat Wallet chip shows the balance, including RM0.00. Bills and Reload open directly |
| Opening failed before charge | No fee or wallet debit. Retry keeps the verified phone and payment method. |
| Paid opening pending | Check status revisits the same simulated attempt. The prototype commits the fee once when opening succeeds. |
| Opening payment reversed | The simulation shows a confirmed reversal and leaves balances unchanged. Retry is available after reversal. |
| MYRT short | Warning plus card top-up on the activation screen; Top Up & Pay on bills (existing) |

## Edge cases

| # | Scenario | Expected |
| --- | --- | --- |
| 1 | User only uses Scan to Pay | Never sees the activation sheet or the fee |
| 2 | User taps Not now | Sheet closes, nothing charged, stays on the same screen |
| 3 | MYRT below RM50 | Short amount shown, user chooses a top-up method, then activates |
| 4 | Opening fails | Show whether the attempt failed before charge, remains pending, or has a confirmed reversal. Allow retry after a terminal failure. |
| 5 | Activation started from Bills | The success action continues into the biller list. No bill is paid by activating. |
| 6 | Receive from a crypto wallet | Opens that wallet's address QR, no Fiat Wallet gate |
| 7 | Rapid taps on Pay & activate | Only one activation runs |
| 9 | Phone number already linked to another Fiat Wallet | Error under the field, no code sent |
| 10 | Wrong SMS code | Error with tries left, boxes clear; 5 wrong codes lock for 10 minutes |
| 11 | Back from the payment step after verifying | Closes activation and keeps the verified number. Reopening paid activation goes straight to payment |
| 12 | Change the verified phone number | Edit profile › Mobile Number saves the new number after SMS verification. Fiat Wallet uses the updated number |
| 8 | Account in an unavailable market | The prototype shows an unavailable state before opening or payment. Production eligibility must come from the provider and must not be inferred from the phone country code. |

## Open questions (Kevon) — prototype assumptions

| # | Question | Assumption used |
| --- | --- | --- |
| 1 | Is opening instant? | The prototype offers immediate success and a paid pending scenario. Confirm authoritative status, refresh and notifications with the provider |
| 2 | What are the account details (DuitNow ID, account number, DuitNow QR)? | Account number plus DuitNow QR |
| 3 | Is the fee refunded if opening fails? | Simulated no-charge failure and confirmed reversal. Confirm settlement and reversal timing, funding-source behavior, and any separate ledger entries |
| 4 | Where does received MYR go, and does it pay bills directly? | The prototype applies Fiat MYR before MYRT. Payments must confirm ledger and conversion timing with the provider |

## Conflicts with earlier PRDs

- Wallet 2.0 W6 had Bills and Reload paid straight from Travel Balance (MYRT). They now run through the Fiat Wallet, with MYRT burned at the moment of use.
- Wallet 2.0 T3 Receive MYRT is unchanged for crypto wallets. Receiving ringgit is new and needs the Fiat Wallet.

## Prototype controls

Open **Features → Fiat Wallet** in [3.4.0](../../3.4.0/) or **YouPage → See all currencies** in [3.3.0](../../3.3.0/) to reach **My money**. Select the Fiat Wallet chip under **Wallets** to reach activation or wallet details. **Fiat Wallet scenarios** appears in My money and while the activation, details, bills, reload, or Receive flow is active.

Fiat Wallet › Not activated clears the shared verified phone so the first-time verification flow can be tested again.

Fiat Wallet: Not activated / Active / Fails next. Fiat Wallet balance: Default / RM125.50 (simulated). Select Active to include that amount in My money. MYRT balance: RM50 or more / RM12.40 / RM0.00. With no MYRT and no free-opening eligibility, the paid activation review requires a full RM50.00 top-up. Prior successful MYRT activity: None / RM100 (includes unsuccessful records to exercise exclusions) / RM100.01. Jumps: Mobile reload, Activate Fiat Wallet (paid screen preview).

### Review follow-up

Use **3.4.0 → Jump to → YouPage**, then **See all currencies → Fiat Wallet**, **Bill payment**, or **Mobile reload**. Under **Fiat Wallet scenarios**, choose **Paid opening pending** or **Paid opening reversed** while My money or a Fiat Wallet screen is active. **Check status** resolves the existing simulated attempt. **Unavailable market** exercises the market gate independently of the OTP country code. **Receive** can share or download a demo QR file.

Before native handoff, Product and Payments should confirm Malaysia account eligibility, the missing-phone policy for free opening, provider account identifiers, and authoritative payment and reversal states across app relaunches. Engineering needs to verify provider idempotency, OTP autofill, assistive technology and QR sharing on iOS and Android.

Measure activation starts and completions by paid versus free eligibility, drop-off at the fee and verification screens, completion of the original action after activation, and repeat Fiat Wallet use within 30 days. Count fee payments separately from successful first bills, reloads or received transfers.

## My money acceptance criteria

- Compare **All** with an active Fiat Wallet at RM0.00 and with a simulated RM125.50 balance. The positive balance adds RM125.50 to **Total balance**, **All**, and **Ringgit**. Ringgit details show Fiat Wallet separately from crypto holdings and link to Fiat Wallet details.
- Hover over a funded wallet's balance segment to show its name and RM amount. Tap or activate the segment with the keyboard to keep the label open. Tap the segment again, tap outside the bar, or press Escape to clear the selection.
- A wallet with no balance has no segment. Hiding balances masks the Fiat chip amount and hides the bar.
- Tap an active Fiat Wallet, YouApp Wallet, or connected wallet chip to open the matching detail page. Back restores **My money** with the combined total and currency list.
- Check that Fiat Wallet uses the shared balance card, action row, and Transaction history as crypto wallet details. The card shows the copyable DuitNow account number, Top Up, and Receive. Top Up reuses the simulated card flow for MYR and credits Fiat Wallet. Payments below the card opens Pay bills and Mobile reload. The balance card shows the account name. The balance card identifies the MYR balance, and Transaction history previews up to three recent Fiat Wallet records. See all appears when history contains more than three records.

## QA

- Current 3.4.0, local headless Windows Chrome. From YouPage, a RM50 reload used a RM125.50 Fiat balance with zero MYRT, leaving RM75.50 and no card charge. A subsequent RM156.80 bill required PIN before charging RM90.00 to the simulated card and leaving RM8.70 in YouApp Wallet. Verified matching receipt and one history record per payment. Checked unavailable-market entry, reversed opening with no retained charge, and reopening a pending attempt before resolving it once and continuing to Bill payment.
- The focused Fiat Wallet regression also exercised OTP text entry and keypad recovery, free opening and retry, paid split fee, wallet totals, copyable DuitNow details and simulated card top-up. Checked My money at 375 px and Fiat Wallet details at 400 px. Native SMS, provider settlement, native share sheets and assistive technology still require verification.

- Wallet detail navigation passed in local headless Windows Chrome through the 3.3.0 and 3.4.0 release entries. Inactive Fiat still opened activation. Active Fiat, YouApp Wallet, and MetaMask opened their respective detail pages, and Back returned to the combined overview. The Fiat balance card used 16 px side gutters at 400 × 813 px.

- 1 Dec 2026, local Windows Chrome, headless. The focused `--fiat-wallet` suite passed through the 3.3.0 and 3.4.0 release entries. My money checks covered the inactive and zero-balance chips, the simulated RM125.50 increase across Total balance, All, and Ringgit, the Fiat Wallet link from Ringgit details, crypto filtering, hidden balances, desktop hover and click, and emulated touch at 400 × 813 px. The 375 × 844 px layout check verified the wallet rail and currency list fit the viewport. Native iOS, Android, and provider behavior remain unverified.

- The focused `--fiat-wallet` suite verifies release availability, the 3.3.0 Features entry, the 3.4.0 Jump to entry, the RM100 boundary, wrong and correct OTP, low-balance top-up prompt, one paid fee debit, DuitNow Receive, automatic opening failure and retry at RM100.01, and Scan to Pay independence in local Windows Chrome. The 375 px check covers the feature drawer and My money layout. Provider and native iOS and Android remain unverified.

- Merge verification passed in local Windows Chrome at 430 px on 3.2.0 and 3.3.0. Covered invalid and valid SMS codes, verified-number reuse after backing out, changing the shared number from Edit profile, the RM50.00 paid confirmation and single negative history debit, and free opening with no additional charge.

- 24 Nov 2026, local static server at `/mock-design/`, headless Chrome on Windows at 1440 × 1024. Passed on both 3.2.0 and 3.3.0: RM100 boundary with refunded, failed and pending activity excluded, paid phone and SMS flow, the new title, a single RM50 paid opening charge, free opening with no deduction or history entry, automatic return to Bills, failed free opening and retry into Mobile reload, and wallet details and DuitNow Receive after qualification from simulated transaction records. Provider and native iOS and Android verification are pending.

- `node tools/qa-wallet-reference.cjs` passes all 7 groups, including a new check: Bill payment opens the activation sheet, activation succeeds, the −RM50 fee appears in history, and Continue opens Bills.
- Manual run at 375 and 320: YouPage tiles, activation sheet, activation (MYRT enough and short), activated, Bills confirm, PIN, paid, receipt, My money (off and on), Fiat Wallet details, Receive to Fiat Wallet, YouApp Wallet and MetaMask details with Receive, opening failed.

## Payment methods (23 Nov 2026, app-wide)

Apple Pay, DuitNow Transfer and Online Banking (FPX) are removed as payment and top-up methods in both renderers. Bank and card methods are **Debit or Credit Card** only. Stablecoins stay. E-wallet and Other ways stay on the Top up screen, and E-wallet stays on booking checkout, pending confirmation. DuitNow QR (Scan to Pay) and DuitNow receiving into the Fiat Wallet are rails, not payment methods, and stay.

The Wallet Top up screen lists **DuitNow Transfer** first for MYR, ahead of Debit or Credit Card. It is not offered for other currencies or at payment checkout.
