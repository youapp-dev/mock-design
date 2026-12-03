# Crypto Receive Notice

**Status** · Prototype for review

**Decision owner** · Maul for product scope, with Engineering to confirm provider coverage

The client wants people to know when funds arrive in a crypto wallet while using YouApp or when they next open it. A confirmed transfer updates the wallet balance and transaction history, then shows **You Received Money** on the current screen with the YouApp app mark, an incoming-transfer illustration, the amount, and the receiving wallet. **View Transaction** opens the matching record. **Not Now** and Escape acknowledge the notice and keep the current screen. Back from the transaction returns to the original screen. Multiple unseen transfers share a notice that opens Transaction History.

Both releases include YouApp Wallet, MetaMask, and OKX Wallet. The 3.3.0 scenarios also include Coinbase Wallet, imToken, TP Wallet, WalletConnect, and a simulated Fiat Wallet deposit in MYR. The existing crypto Receive QR and address flow operates independently. OS push notifications are deferred.

## Scenario setup and acceptance criteria

Open **Features → Receive** in [3.3.0](../../3.3.0/) or [3.4.0](../../3.4.0/) to open **My money**. **Receive scenarios** stays available while navigating to other screens during the preview. Choose a receiving wallet before triggering a transfer. The external-wallet fixtures connect the chosen demo wallet when a transfer is credited. **Reset All** clears the simulated records.

| Setup and action | Expected result |
| --- | --- |
| Select **Receive on Current Screen** from My money or after navigating to Discover | The notice appears over the current screen. The transaction is in History and the amount is credited once. View Transaction and Back go to the matching record and return to the originating screen. |
| Select **Receive in Background**, then **Resume / Reconnect** | The notice waits for the simulated resume. Dismissal keeps the transfer in History. |
| Select **Receive and Reopen App** | The prototype reloads into signed-in Discover and presents the saved unseen transaction. Reopening after acknowledgment does not show it again. |
| Select **Receive on Current Screen** while Scan to Pay review or PIN entry is open | The notice waits until the user leaves the in-progress payment flow. |
| Start a pending transfer and select **Confirm Transfer** or **Fail Transfer** | A pending or failed transfer does not credit funds or show a success notice. Confirmation credits once and shows the notice. |
| Select **Receive Multiple Transfers** | A single notice opens Transaction History with all three incoming transfers. Each row opens the corresponding receipt. Back from the receipt returns to History, and Back from History returns to the originating screen. |
| Select **Send Duplicate Event**, open the record, then select **Replay Viewed Transfer** | Repeating the event does not create a second record, credit, or modal. |
| Select **Receive While Offline**, then **Resume / Reconnect** | The prototype stores the simulated event until network recovery, then credits the funds and shows the notice. |
| Select **Transaction Detail Fails**, then **View Transaction** and **Try Again** | The detail error offers a retry that opens the same transaction. |
| In 3.3.0, select **Fiat Wallet**, then **Receive on Current Screen** | The notice shows **+25 MYR** in **Fiat Wallet**. The simulated deposit appears in the fiat balance and history, with a DuitNow receipt. |
| In 3.3.0, select a crypto provider and trigger a transfer | The notice identifies the selected wallet and displays the USDC amount with its MYR estimate. The receipt identifies the same receiving wallet. |
| In 3.3.0, select **Show Receive Popup With Load Error** directly below the receiving wallet picker | The notice explains that the transfer arrived and its details could not load. **Try Again** restores the amount and receiving wallet in the same popup. **Not Now** acknowledges the notice and leaves the transfer in history. |

## Verification and native dependencies

The focused browser check is `node tools/qa-wallet-reference.cjs --receive-preview <Chrome executable>`. It exercised both release entries, foreground in My money and Discover, Back, pending and failed events, deferral during payment review and PIN entry, resume, cold start, offline recovery, batching, duplicate delivery, and detail retry in headless Chrome on Windows. It checked the modal at 375 px and 320 px. Account switching and native lifecycle behavior need separate verification.

The December 3 check also exercised each 3.3.0 receiving wallet, the fiat balance and receipt, and retrying a notice data failure without applying the deposit twice. The 390 px check compared the popup layout with the supplied reference. The new controls were absent in 3.4.0.

Engineering must confirm how each eligible wallet is monitored, the chain confirmation rule, account-scoped transaction identity and acknowledgment, and how the client reconciles missed events when it resumes. The prototype uses local demo records and simulated lifecycle events. Production provider monitoring, persistence, and iOS and Android builds remain unverified.
