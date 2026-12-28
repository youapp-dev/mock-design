# YouApp 3.5.0 · December 28 design updates

Status **In review**
Decision owners **Douglas and Product**
Implementation **Browser prototype, 28 December 2026**

## Idea and evidence

Douglas requested new referral rates, a simpler top-up method list and a way for business owners to add or claim a listing from merchant search. Product supplied the December 26 screenshots and the team’s Christmas HTML showing the unopened, crediting and credited states. Product confirmed automatic MYR as the default, a selectable currency alternative, a listing review flow and the new receipt for all regular themes.

## Product definition

Use the [3.5.0 prototype](../../3.5.0/). Its **Features** panel has four entries. The goal is to make the correct payment choices and referral rate easy to find, avoid duplicate merchant listings and show what happened to a packet without an extra tap. Review task completion, time to find a payment method and duplicate claim attempts with users before release.

| Entry | Normal route | What to check |
| --- | --- | --- |
| Referral rates | YouPage → Invite friends | Free 0.05%, VIP 0.2%, SVIP 0.4% of eligible direct referral payments. The effective tier drives the rewards calculations, comparisons and upgrade copy. At RM90,000 the sample earnings are RM45, RM180 and RM360. Payment fees, indirect Elite rates, cashback and free VIP months are unchanged. |
| Top Up | YouPage → Top Up | Open directly in MYR. Switch to **Choose a currency** in the panel to try MYR, USD, SGD, JPY and GBP. **Automatic MYR** clears the selected foreign currency. Explicit funding requests for a foreign balance retain their currency and show the selector. |
| Add or claim a listing | Search → search field → Merchants | Use the action beside the result heading or on an empty result. Search by name or address. Open the existing self-registration form for a new business. Select a branch to request verification for an existing listing. |
| Christmas red packet | Chat → Lara → Merry Christmas! | Preview the same opening experience in Red, Raya, Deepavali, Birthday and YouApp. MoonExe referral messages open a conversation. |

## Design and implementation

- **Funding.** Reuse the wallet list. Show exactly three MYR methods in order. **Card** supports Visa and Mastercard. **E-wallet** lists DuitNow QR, Boost, Touch ’n Go and ShopeePay. **Online Banking** lists FPX and FPX B2B. Other currencies offer Card only. Omit standalone DuitNow Transfer, Other ways and Stablecoins from both versions of this picker. Hide fee badges on the list. Show the fee and total in the amount review before confirmation. Back preserves the current draft. The card-only Fiat Wallet flow and payment checkout are separate. This supersedes the earlier FPX exclusion in [Fiat Wallet](ewallet.md) for 3.5.0 MYR top-ups only.
- **Merchant requests.** Services and Activities have no listing action. Keep the original search query and scroll position on return. Closing the registration form returns to the business list. A claim requires a valid work email and an ownership or authorization declaration. Missing fields block submission. When offline, retain the draft and allow retry. Done returns to merchant results. Reopening a submitted branch shows **In review**. Duplicate requests are blocked in the current prototype session. No ownership changes or emails are sent.
- **Packets.** Keep the envelope visible and the Open button below it. Show openers, remaining availability and expiry where applicable. Preserve the sender’s custom message. Apply a theme greeting when empty. The sender distinguishes **Random amounts**, **Random split** and **Equal split**. Only the wording and presentation change. Existing [amount limits and distribution rules](red-packet-lucky-draw.md) remain in force.
- **Receipt.** Open once, show the amount immediately, then change **Adding to YouWallet…** to **Added to YouWallet** in place. The browser simulates settlement after one ledger entry. Returning to the same packet never creates a second credit. Show three rows initially and expand the rest inline. Highlight **Luckiest** only after a non-equal packet is fully claimed, with earliest claim winning a tie. Say thanks opens a draft. Send one back opens the creator with the same theme. Neither action sends automatically.
- **Review scenarios.** The rate buttons change the sample membership. Top-up modes are available on the funding list. The merchant buttons cover registration, claim selection and no match. Packet previews cover all six themes, adding, credited, complete, creation and chat. Each new packet preview is a separate sample. Reopen the same chat card to test idempotency.

## Acceptance criteria and QA

Windows Chrome, 28 December 2026, local 3.5.0 shell. Run `node tools/preview-server.cjs` and then `python tools/qa-december-350.py` with Playwright and Chrome. Additional visual and recovery checks used the local files with a simulated origin.

| ID | Setup and action | Expected result | Result |
| --- | --- | --- | --- |
| AC-01 | Open Invite friends. Switch between Free, VIP and SVIP. | Rates and RM90,000 sample totals match the table. | Pass |
| AC-02 | Start from YouPage, try five currencies, switch back to MYR, open all three methods and confirm simulated FPX. | No fee badges in either list. Correct method filtering, MYR reset and review total. | Pass |
| AC-03 | Open Search from the bottom tab. Change tabs and search for an unknown name. Add a business and close the form. | Owner action limited to Merchants. Empty results lead to the self-registration form. | Pass |
| AC-04 | Choose Kedai Kopi Lima. Try blank fields, offline submission, retry, Done and reopen. | Validation, recovery and a single pending review. Original query preserved. | Pass |
| AC-05 | Open Lara’s card twice. Expand recipients, say thanks, send one back, test all themes and all-opened state. | One wallet credit, inline receipt, correct draft and final ranking. | Pass |
| AC-06 | Check Christmas with motion and reduced motion, custom greeting, MoonExe chat and 3.4.0 isolation. | Custom text survives theme changes. MoonExe chat handles replies independently. Earlier release retains five designs and currency selection. | Pass |
| AC-07 | Check 320 × 640, 393 × 853 and 430 × 932 layouts. | Top Up, listing entry, business results and packet states fit horizontally. Long content scrolls vertically. | Pass |
| AC-08 | iOS and Android builds, live payment providers, verified ownership and actual wallet settlement | Native integration, accessibility, safe area, keyboard, network and ledger checks | Untested |

## Decisions and open questions

- **28 December 2026, Product.** Automatic MYR, a second multi-currency preview, claim review and the regular packet scope are confirmed.
- **Payments.** The browser reuses the simulated bank fee of RM0.10 for FPX. Confirm provider pricing and availability before native implementation. Native review must use the provider quote.
- **Merchant operations.** Work email and declaration are proposed review inputs. Confirm required evidence, reviewer permissions, rejection and resubmission. Production needs a server-side branch identifier, ownership check and duplicate prevention.
- **Engineering.** Both mobile clients need authoritative effective-tier earnings, idempotent claim and settlement status, offline recovery, reduced motion and accessible status announcements. No production balances, eligibility rules or historical payments were migrated.
