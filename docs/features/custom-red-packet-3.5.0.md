# Custom Red Packet in 3.5.0

Status **In review**

Decision owner **YouApp Product**

## Product definition

The requester asked to expose the existing Custom Red Packet flow from Features and cover both sides of delivery. Open [Features → Custom Red Packet](../../3.5.0/?feature=custom-red-packet). It opens the same editor available from **Create packet → Custom**, including when starting from a chat attachment. The app uses the verified demo wallet for the quick scenarios.

## Scenarios and recovery

Profile photos and uploads use the same circular gold seal in the center of the envelope. The photo fills the circle with a centered crop and keeps its original proportions. The packet color, flap and seal remain visible. Choose a preset or select **Custom color** beside **Packet color** to change the envelope without losing the photo. **Use profile photo** resets only the image. Sent packets retain the design applied at confirmation.

| Side | Scenario | Expected behavior |
| --- | --- | --- |
| Sender | Edit design | Change the color, upload PNG, JPG or WebP artwork up to 5 MB, or return to the profile design. Enter an optional message of up to 50 characters and check the live preview above the envelope. **Use this design** applies the design and message to the draft. Close discards edits. Invalid files keep the previous design available for retry. |
| Sender | Ready to send | Review a purple RM2.00 draft and confirm through the existing send flow. Cancel the PIN sheet to edit. A confirmed send creates a packet and records one demo debit. |
| Sender | Sender chat | View the outgoing packet in the conversation with Lara. Tap the card to see the sender details and recipient progress. |
| Sender | Sent packet details | Inspect the same packet and its sharing actions. Viewing the details creates no extra debit. |
| Recipient | Recipient chat | View the incoming card in the chat with Elsa. Tap the card to open the envelope. After claiming, the card reads **Opened** and returns to the receipt. |
| Recipient | Open my latest packet | Confirm a Custom packet with the demo PIN first. Open that packet as Lara, then use Back to see it in chat. Until a send succeeds, the shortcut is disabled. |
| Recipient | Unopened packet | Read Lara's greeting above the green envelope. Open the packet and check that the same greeting appears on the receipt. Watch the status change from Adding to YouWallet to Added to YouWallet. The claim records a single demo credit. Reopen it from Received history to see the same claim. Reselect the scenario to start a fresh example. |
| Recipient | Already opened | Inspect the credited receipt. Opening the example creates no credit or personal history entry. |
| Recipient | Expired packet | See the expired state with the claim unavailable. Close returns to the app. |

The two chat scenarios share a sample packet until the first confirmed custom send. After that, both chats and sent details use the latest custom packet in this session. Switching roles preserves the token, artwork, message, available amount and opening status. Lara can claim once. The demo shows her receipt and updates sender details without crediting the sender?s balance. The chat previews are isolated from the personal inbox.

Use `?feature=custom-red-packet&scenario=unopened` to open the recipient directly. The panel remains available on the Custom draft, details and receipt. The actual send and claim actions use the browser prototype ledger. Fixtures, authority and balances are simulated.

## Acceptance and QA

The custom editor shares the existing Create packet message. An empty message uses the usual greeting at send time. Chrome on Windows, 3.5.0: checked the character limit, live preview, draft sync, cancel and reopen, PIN-confirmed send, sent details and both sides of the recipient opening animation. Checked wrapping at 320 px with a 50-character unbroken message.

In Chrome at 320, 390 and 430 px, verified that the check mark is centered on each of the six presets. Reviewed the profile crop without the original white padding and tested a wide upload with a centered target.

**Use this design** updates the preview, Custom thumbnail and message in the existing Create packet form as the sheet slides down. Closing the sheet or pressing Escape discards unapplied edits. Reduced motion skips the transition.

Windows Chrome, 3.5.0. Tested the Features shortcut and reopening Custom from Create packet. Verified the same form and amount field stayed mounted, both scroll positions stayed fixed and the amount survived repeated changes. Checked reduced motion, cancel, Escape and the simulated send and claim with the saved message.

Chrome on Windows, 3.5.0. Checked the six swatches, upload and profile reset at mobile widths from 320 to 430 px. Confirmed a landscape image rendered inside the seal, changed the color, applied the design, reopened the editor and cancelled a reset. The receipt retained the original uploaded design after PIN confirmation.

**Custom color** expands inside the sheet in place of the presets. Drag across the field for saturation and brightness, adjust the hue slider or enter six hexadecimal digits. The preview updates before confirmation. Tap **Custom color** again to return to presets. Chrome tests covered touch emulation, keyboard input, hex entry, applying and reopening the design and containment inside the phone preview.

Windows Chrome on 3.5.0. Verified the Features entry and six scenarios, the RM2.00 PIN-confirmed send, the RM1.00 claim, the recipient deep link and reopen from history without a second credit. Checked the editor at 320, 390 and 430 px and the mobile Features panel at 390 px. Native wallet movements and sharing to another device remain untested.

Windows Chrome on 3.5.0. Checked the sample chat deep link and both chat cards at 390 px. On desktop, confirmed a custom RM2.00 send, compared tokens in both chats, opened as Lara, returned to the chat, reopened the receipt and checked the sender details. The sender wallet delta stayed at -RM2.00. A second RM3.00 send replaced the previous packet in both chats and the latest shortcut. The two sends produced a combined delta of -RM5.00.

Windows Chrome, 3.5.0. Opened the incoming card from Recipient chat at 320, 390 and 440 px. The sender avatar, envelope and Open button shared the same horizontal center. The avatar had 8 px above and below it. Opening the packet reached the receipt.

The custom sender portrait uses the envelope seal's crop for the padded host asset. Inspected the rendered portrait in Windows Chrome and checked alignment at 320, 390 and 440 px. Confirmed the latest sent packet uses the crop and Lara's sample still opens with her own avatar.
