# Crypto Receive Notice

**Status** · Prototype for review  
**Decision owner** · Maul for product scope, with Engineering to confirm provider coverage

The client wants people to know when funds arrive in a crypto wallet while using YouApp or when they next open it. A confirmed transfer updates the wallet balance and transaction history, then shows **You Received Money** on the current screen with the YouApp app mark, an incoming-transfer illustration, the amount, and the receiving wallet. **View Transaction** opens the matching record. **Not Now** and Escape acknowledge the notice and keep the current screen. Back from the transaction returns to the original screen. Multiple unseen transfers share a notice and open a list of those transfers.

The prototype includes YouApp Wallet, MetaMask, and OKX Wallet. The existing crypto Receive QR and address flow still works independently of the notice. Fiat Wallet deposits and OS push notifications are outside this scope.

## Scenario setup and acceptance criteria

Open **Features → Receive** in [3.3.0](../../3.3.0/) or [3.4.0](../../3.4.0/) to open **My money**. **Receive scenarios** stays available while navigating to other screens during the preview. Choose a receiving wallet before triggering a transfer. The external-wallet fixtures connect the chosen demo wallet when a transfer is credited. **Reset All** clears the simulated records.

| Setup and action | Expected result |
| --- | --- |
| Select **Receive on Current Screen** from My money or after navigating to Discover | The notice appears over the current screen. The transaction is in History and the amount is credited once. View Transaction and Back go to the matching record and return to the originating screen. |
| Select **Receive in Background**, then **Resume / Reconnect** | The notice waits for the simulated resume. Dismissal keeps the transfer in History. |
| Select **Receive and Reopen App** | The prototype reloads into signed-in Discover and presents the saved unseen transaction. Reopening after acknowledgment does not show it again. |
| Select **Receive on Current Screen** while Scan to Pay review or PIN entry is open | The notice waits until the user leaves the in-progress payment flow. |
| Start a pending transfer and select **Confirm Transfer** or **Fail Transfer** | A pending or failed transfer does not credit funds or show a success notice. Confirmation credits once and shows the notice. |
| Select **Receive Multiple Transfers** | A single notice opens the list of three incoming transfers. Each row opens the corresponding details. |
| Select **Send Duplicate Event**, open the record, then select **Replay Viewed Transfer** | Repeating the event does not create a second record, credit, or modal. |
| Select **Receive While Offline**, then **Resume / Reconnect** | The prototype stores the simulated event until network recovery, then credits the funds and shows the notice. |
| Select **Transaction Detail Fails**, then **View Transaction** and **Try Again** | The detail error offers a retry that opens the same transaction. |

## Verification and native dependencies

The focused browser check is `node tools/qa-wallet-reference.cjs --receive-preview <Chrome executable>`. It exercised both release entries, foreground in My money and Discover, Back, pending and failed events, deferral during payment review and PIN entry, resume, cold start, offline recovery, batching, duplicate delivery, and detail retry in headless Chrome on Windows. It checked the modal at 375 px and 320 px. Account switching and native lifecycle behavior need separate verification.

Engineering must confirm how each eligible wallet is monitored, the chain confirmation rule, account-scoped transaction identity and acknowledgment, and how the client reconciles missed events when it resumes. The prototype uses local demo records and simulated lifecycle events. Production provider monitoring, persistence, and iOS and Android builds remain unverified.
