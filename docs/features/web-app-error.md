# In-app web app error

The requester selected A3 for the YouApp webview. The app owns the close control, illustration, message and retry button, so they remain available when the form fails to load. Product owns the copy and retry behavior.

Open **Jump to → Web app error** in [3.4.0](../../3.4.0/?app=app30&jump=webAppError), [3.5.0](../../3.5.0/?app=app30&jump=webAppError) or [3.5.0 Changes](../../3.5.0-changes/?app=app30&jump=webAppError). The preview simulates one failed Elite application launch. Reopening the scenario repeats the failure.

| Action | Expected behavior |
| --- | --- |
| Open an Elite or Merchant application while its page is unavailable | Keep the embedded page hidden until the expected form loads. Show **Temporarily unavailable** on a navigation error, an unexpected document or a 15-second timeout. |
| Select **Try again** | Reopen the same form with its original parameters. A repeated failure returns to A3. A successful retry opens the form for review. |
| Close with **×** or Escape | Return to the previous screen. Ignore late responses and cancel the timeout. |

Chrome prototype QA passed for the scenario, retry and close in all three previews. On 3.5.0, browser checks also covered a simulated 503, aborted connection, unexpected HTML, timeout, closing during retry and restoring the Merchant application name. Reviewed widths of 320, 375, 390 and 430 px. Native webview callbacks and external provider outages require separate platform verification.
