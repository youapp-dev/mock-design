# Animation

Status &nbsp; Integrated prototype in review\
Decision owner &nbsp; YouApp Product

## Idea and scope

Review motion in the full 3.4.0 artifact before native implementation. Open [3.4.0 (Animation)](../../3.4.0/?scenario=animation) under **Version → Current**. Each section in **Animation Coverage** links directly to the affected view or overlay. The drawer closes after selection on mobile. The original 3.4.0 entry provides an isolated animation preview for comparing the patterns.

## Implementation coverage

The 3.4.0 shell enables motion in both renderers in the Animation variant. The [shared motion runtime](../../prototype/features/animation/app-motion.js) reads existing render state while each renderer owns navigation, form state, and transaction completion. [Motion styles](../../prototype/features/animation/app-motion.css) handle press and disclosure feedback.

| Pattern | Location and trigger | Implementation |
| --- | --- | --- |
| Tab fade | Discover categories, main navigation, Feed Search, Locals inbox, profile tabs, and Wallet You/Business and Host/Elite/Merchant tabs | The render lifecycle checks active tabs and tab intent. Feed Search also updates results in place. |
| Page push and pop | Listings, Locals conversations, account and profile details, Wallet settings, wallet details, and transaction history | App and Wallet renders use screen changes and history depth. Shell handoffs fade the destination frame. |
| Photo expand | Discover Feed → post photo → fullscreen viewer → Back | The click captures thumbnail geometry. Back uses the restored thumbnail when it is visible. |
| Sheet rise | App Share, Wallet Scan options, payment and recipient sheets, and other standard overlays | Sheets rise on entry and slide away on same-screen dismissal. Centered dialogs fade. The exiting surface is inert. |
| Spring feedback | Feed Like and Save, plus success badges in standard Wallet payment and bill result layouts | Springs apply to selected controls and success badges. Dedicated transaction screens use their existing motion. |
| Press feedback | Enabled buttons, links, role buttons, and disclosure controls in both renderers | Brightness feedback preserves control bounds. |
| Inline expand | Feed Field note and Wallet Send note | Native details with CSS block-size interpolation in supported browsers. |
| Content reveal | Discover and Feed skeletons, Feed Search, merchant loading, App search results, Wallet Send recipient search, and swap quotes | The render hook detects loading exit. In-place updates call the shared result helper. |
| Banner and toast | Locals chat connection status and App and Wallet toast notifications | Animate explicit status changes and toast calls. The owning renderer controls announcements and timers. |

Reduce Motion removes translation and scale, limits eligible fades to 100 ms, and opens disclosures immediately. For new flows, document the real screen, action, and expected motion in this table.

## Scenarios

Open [3.4.0](../../3.4.0/), then **Features → Animation**. Select a scenario in the panel or on the Animation screen. Use the header Back button to return to the previous prototype screen.

| Scenario | Setup and expected behavior |
| --- | --- |
| Tab fade | Switch between Everything and Nearby. The content fades over 200 ms while the controls stay in place. |
| Page push and pop | Open the Locals demo chat and go Back. The content enters from the side and returns in the opposite direction over 260 ms. |
| Photo expand | Open the Feed photo and close it. The photo expands into a modal and returns toward its thumbnail. |
| Sheet rise | Open merchant filters. The sheet rises from the bottom. Choosing a sort applies the selection. Cancel, Escape, or a backdrop tap dismisses the sheet. |
| Spring feedback | Like a post and confirm a demo booking. The Like button and confirmation icon briefly scale. The confirmation text is available immediately. |
| Press feedback | Press and hold the sample button. It darkens and compresses slightly, then returns on release. Reduce Motion retains the color feedback. |
| Inline expand | Open and close a simulated payment fee breakdown in place. |
| Content reveal | Reload the sample transaction history. A skeleton appears briefly, then fades into the transaction row. |
| Banner and toast | Simulate going offline and reconnecting. Simulate copying a link to show a transient confirmation without using the clipboard. |
| Reduce Motion | Enable the scenario-panel checkbox or the operating system setting. Repeat any example. A 100 ms fade replaces movement and scaling. |

## Verification

Local web artifact on Orca for Windows. Verified variant selection and the nine coverage entries, Feed category fade, fullscreen photo and Back, Field note disclosure, Like spring, Feed Search loading-to-results, Locals chat open and Back, Feed Share open and dismiss, Wallet Business tab fade, Scan & Pay fixed DuitNow payment and receipt, and baseline renderer isolation. Checked the embedded App viewport for horizontal overflow at 320 and 390 CSS px. Native transitions and system Back gestures remain pending.

Also checked the Locals Reconnecting transition and toast motion. A simulated reduced-motion media preference produced a 100 ms toast fade without translation.
