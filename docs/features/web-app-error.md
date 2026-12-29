# YouApp error states

Status &nbsp; In review

Decision owner &nbsp; YouApp Product

## Idea and evidence

A failed in-app page can expose a provider error with no way to resume. During a payment, that can leave the customer unsure whether to pay again. The requester initially selected A3 for web failures and then supplied `youapp-error-screens.html` with 12 recovery states. The current previews use the latter artwork, adapted to the YouApp type, color, icon, and button styles.

## Product definition

The shell keeps the failed document hidden. It explains what is known, offers an appropriate next step and preserves the original destination for retry. A payment with an unknown result stays uncredited. A confirmed failure permits retry.

Open **Features → Error states** in [3.4.0](../../3.4.0/?feature=error-states), [3.5.0](../../3.5.0/?feature=error-states) or [3.5.0 Changes](../../3.5.0-changes/?feature=error-states). The default simulates an Elite form launch failure. Reopen the controls on mobile to switch cases. **Jump to → Web app error** opens the same example. Deep links accept an optional scenario, for example [Checking payment](../../3.5.0/?feature=error-states&scenario=checking).

## Design and implementation

| Scenario | Setup and recovery |
| --- | --- |
| Server error | Open an Elite or Merchant application. A failed navigation, unexpected HTML, 5xx response or 30-second timeout discards the frame. Try again loads the original form with its input parameters. Get help shows the reference and copy action. |
| No internet | Launch the form offline or choose the example. Retry manually or reconnect to reload the form. Closing the overlay cancels automatic recovery. |
| Maintenance | Choose Maintenance. Check again reopens the form. The time is illustrative. |
| Page not found | Choose this case or simulate HTTP 404 or 410. Return to the previous screen or open Discover. |
| Checking payment | Start the card top-up example. The customer can leave, view Checking in Transactions and reopen the row. A repeat card attempt opens the current status. If unresolved after 60 seconds, the open screen changes to Still checking. |
| Still checking | Open directly or wait. OK opens history. Get help explains how to use the reference. Under **Simulate result**, Paid credits the sample once and opens success. Not paid clears the pending attempt and offers recovery. |
| Not paid | Try again opens the sample amount. Pay another way returns to funding choices. |
| Card declined | Choose another saved demo card or return to funding choices. |
| Card service down | Select DuitNow transfer, e-wallet or stablecoins to open that funding flow. Try card again opens the card amount screen. |
| Payment cancelled | Continue with the sample amount or leave the payment unfinished. |
| Deposit delayed | View the pending stablecoin transfer in history or open help. Simulate **Deposit received** to credit 100 USDT once. |
| Unreadable QR | Open **Scan to pay → Upload from photos** and pick an invalid image. Scan again returns to the scanner. Upload a photo reopens the picker. The first image is a valid demo QR. |

Each payment scenario starts a fresh in-memory example. Opening another payment scenario replaces the previous pending example. The prototype uses a timer and explicit result controls to stand in for provider checks. Only the simulator can settle these examples. Help displays local guidance. References, balances, maintenance times and card details are sample data.

## Acceptance criteria and QA

| ID | Steps and expected outcome | Environment | Result |
| --- | --- | --- | --- |
| AC-01 | Open Features, select Error states and switch between the 12 illustrations, messages and recovery actions. | Chrome on Windows, 3.5.0 | Pass. All 12 rendered with their actions and detail rows. Reviewed desktop and mobile layouts including 320, 375 and 390 px. |
| AC-02 | Open the error feature and retry into Elite. Open the card service scenario and switch to transfer. | Chrome on Windows, 3.4.0, 3.5.0 Changes and 3.5.0 | Pass. Form and transfer amount screens opened. |
| AC-03 | Simulate 503, connection abort, 404 and offline. Retry and reconnect. | Chrome on Windows, 3.5.0 | Pass. The shell hid provider content and restored Merchant form data. |
| AC-04 | Advance the checking timer 60 seconds, leave, reopen history and simulate outcomes. | Chrome on Windows, 3.5.0 | Pass. Checking remained visible, card retry led to status, Paid recorded one top up, Not paid enabled retry, and deposit completion showed 100 USDT. |
| AC-05 | Upload an invalid image from the scanner, reopen the gallery and select a valid QR. | Chrome on Windows, 3.5.0 | Pass. Error, picker and payment confirmation opened. |
| AC-06 | Exercise native navigation callbacks, provider session startup, payment polling, offline recovery, push delivery and delayed deposit reconciliation. | iOS and Android | Untested. Requires native builds and service integration. |

## Decisions and open questions

YouApp Product selected the supplied 12-screen reference in place of the earlier single A3 mock. Engineering owns native navigation and provider integration. The prototype covers embedded registration form failures and the scanner's invalid gallery input directly. Payment outcomes, maintenance and deposit delays are scenario controls. Production confirmation, late notifications, reference logging, the 10-second provider startup check and refund handling require service integration.
