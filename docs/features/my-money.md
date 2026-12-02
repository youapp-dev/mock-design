# My Money in 3.3.0

Status &nbsp; In Review  
Decision owner &nbsp; Wallet Product Manager  
PM and Designer &nbsp; Wallet product and design  
Engineering and QA &nbsp; Wallet teams

## Idea and evidence

On 1 December 2026, the requester asked for a My money entry under Features with all meaningful page conditions available for review. The [wallet decisions](wallet-19nov.md) establish the balance, currencies, Recent activity and external-wallet behavior. The [Fiat Wallet decisions](ewallet.md#my-money-acceptance-criteria) define rail order, activation and RM aggregation. The goal is for reviewers to reproduce each overview state with one preset selection and exercise the relevant recovery or destination.

## Product definition

- Use [3.3.0 → Features → My money](../../3.3.0/) or **YouPage → See all currencies**. Both open the same overview. **My money scenarios** is available while the overview is active and returns when the reviewer goes Back from a destination. The mobile drawer closes on selection and returns focus to its trigger.
- Calculate the estimated RM total from the connected wallets and active Fiat Wallet, counting each holding once. Group currencies across wallets, omit zero holdings and omit zero-value chart segments. Booking Balance stays on its own screen. Within My money, privacy mode masks the amounts in the total, wallet rail, currencies and Recent, and removes the balance chart and its amount labels.
- Show at most four recent transactions from the wallets included in the overview. Open the matching receipt from a row. The history icon and **See all** open account transaction history, which may include records from previously connected wallets. Pending, failed and cancelled records carry their existing status when present.
- Wallet chips open their corresponding details. **Connect other wallet** is always the last item in the wallet rail and opens the provider picker. When only YouApp Wallet is active, the order is **All**, **YouApp Wallet**, **Fiat Wallet (Activate)**, then **Connect other wallet**. Inactive Fiat opens activation. Currency rows open aggregated holdings. Top up opens the existing YouApp Wallet flow. If only an external wallet exists, show **Create YouApp Wallet** in place of Top up. Allow up to five connected external wallets and use the existing connection limit on the provider picker.

## Scenario setup and recovery

| Preset | Expected result and recovery |
| --- | --- |
| Current wallet setup | Restore the normal session and show its current balances, connections and privacy setting. |
| YouApp Wallet only | Fiat is inactive. Tap **Connect other wallet** after the Fiat Wallet chip to choose a provider, or tap the Fiat chip to start activation. |
| Connected wallets | YouApp, MetaMask and OKX are available. Tap a wallet chip or currency row and use Back to return to the combined overview. |
| Five connected wallets | YouApp and five external wallets fill the horizontally scrollable rail. Open **Connect other wallet** to see the limit on a remaining provider. Disconnecting an external wallet frees a slot. |
| External wallet only | MetaMask contributes to the estimate. Create YouApp Wallet restores access to Top up within the preview. |
| Active Fiat · Zero balance | Fiat opens its detail page and shows RM0.00 on its chip. It contributes no value or segment to the total. |
| Active Fiat · Funded | The simulated RM125.50 appears once in the total, All and Ringgit. Fiat contributes a labeled chart segment. |
| Balances hidden | Privacy mode masks amounts. Restore the current wallet setup to leave the preset. |
| All balances zero | Total is RM0.00, the chart is hidden and Currencies is empty. Recent activity and funding actions remain available. |
| No recent activity | Currencies remain populated and Recent shows an empty message. The account history remains available independently. |

Each preset runs against a disposable browser session. Back from detail preserves the preset. Returning to YouPage, selecting another preset, opening a different feature from the shell or resetting discards preview wallet changes. Connection, activation, payment, address and provider approval outcomes are covered by their downstream flows. A user without an activated wallet enters the existing activation flow from YouPage. The availability presets simulate app behavior without network calls. iOS and Android should apply the same balance and recovery rules and use their normal Back behavior. Engineering still needs to confirm how the data source reports freshness and provider failures.

## Acceptance criteria and QA

The four availability scenarios are covered in the [Redesign Home spec](redesign-home.md#my-money-availability).

Run `node tools/qa-wallet-reference.cjs --my-money <Chrome executable>` from the repository root.

| ID | Observable result | Environment and result |
| --- | --- | --- |
| MM-01 | Both entry points show the overview and its scenarios. Detail and history hide the controls. Back restores the active preset. | Pass, local headless Windows Chrome, desktop. |
| MM-02 | All presets render their expected state. Test wallet and currency destinations, provider limit, Fiat detail, Top up, history and retry. | Pass, local headless Windows Chrome, desktop. |
| MM-03 | External wallet creation, preset changes and leaving the feature restore underlying data. | Pass, local headless Windows Chrome, desktop and 375 × 844. |
| MM-04 | The drawer closes on preset selection and returns focus. The wallet rail scrolls within the viewport. The entry is absent from the standalone 3.2.0 and 3.4.0 releases. | Pass, local headless Windows Chrome, 375 × 844. |
| MM-05 | Native navigation, accessibility announcements and actual connectivity and provider recovery. | Untested, iOS and Android. |

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 1 December 2026 | Keep missing and incomplete balances distinct from a confirmed zero. | An incomplete amount would make the combined balance misleading. Provide retry before showing money actions. | Wallet Product Manager and Engineering to confirm the freshness contract before native handoff. |
| 1 December 2026 | Keep presets local to the release and the overview. | Reviewers can discover wallet conditions from the normal route and exercise downstream flows from their real controls. | Wallet Product Manager. |
