# Apply as Host · 3.5.0

Status — In review
Decision owner — YouApp Product

## Decision

Use the selected Hybrid design for the first service. Earlier releases and the approved-host service editor keep their existing screens. The previous checklist showed Not started after saving a draft or submitting a listing. Read the service and verification states independently from the application.

The application has five steps: About you, Availability, Category, Service, and Host details. Host details combines Your experience, Credentials and Meeting point in that order in a single scrollable form before Listing Review. The service editor and its gallery belong to step four. Pricing appears in the Create service and Edit service forms. The location picker belongs to step five.

The About you step uses a compact verified profile card in place of the decorative cover image. The introduction comes first, with writing guidance, a visible step count, a required English bio, a character counter, and optional language tabs. The profile card previews the selected language's bio as the user types. Keep the existing 30-character English minimum and draft behavior.

## Entry and acceptance criteria

In 3.5.0, choose a verified non-host. Open Discover → Feed → shortcuts → Create Service → Become a Host. The Host tab also provides the checklist.

1. Enter at least 30 characters in English. Additional languages are optional.
2. Tap any day in Weekly hours to open its schedule. A day with no windows opens the time form. Add time window saves one window and shows the day's schedule with Add another time and a primary Done button. Add another time opens the form again. Remove deletes a saved window. Back from the additional time form returns to the day's schedule. Back from the schedule or Done returns to Weekly hours, retaining added and remaining windows. The switch pauses or restores a day's saved schedule. Each window is in Kuala Lumpur time, must span at least two hours, and must not overlap another window on the same day.
3. Select one of the three category photo cards, then select a specialty from the revealed list. Changing category clears the previous specialty. Next becomes available when both selections are present.
4. The empty service screen shows the selected category and specialty, the required service details, and a primary Add service action. Choose a gallery photo, enter a title and description, then set the hourly price in the same form. Save service becomes available when all required fields are valid. Pricing displays hourly earnings without a duration selector. For RM100 per hour, show RM100 gross, RM30 fee and RM70 earnings per hour. Editing a service opens the same form with its saved data.
5. Enter a host title and start year, include at least one award and one certificate, then select at least one meeting point. Review listing becomes available when all three sections meet their requirements. Editing any of these sections from Listing Review opens the corresponding section of Host details and allows a direct return to review.

Save & exit returns to the checklist. Reopen the application to continue the draft in the current session. A submitted service shows Pending. Continue to host verification, complete the simulated video and accept the terms. Listing submission alone does not approve a host.

## Verification

Chrome on Windows, prototype only. At 390 and 320 CSS px, exercised the Feed entry, language addition, bio and pricing draft recovery, overlapping hours, service creation, credentials, location, review editing and listing submission. At 390 px, also reached Pending Host Verification. Checked the legacy first step through the Host tab on 3.3.0 and 3.4.0. Camera, location, review decisions and payouts are simulated. No native build or persistent storage verification.

About you UI revision: Pass in Windows headless Chrome through Host tab → Become a Host. At 320 and 390 CSS px, checked content fit and horizontal overflow. At 390 px, verified empty bio validation, character count during typing, profile preview, language addition and switching, Save & exit, draft recovery, and Next to Availability. Visually reviewed the 390 px screen. Native keyboard behavior remains untested.

Inline profile preview revision: Pass on the same Chrome entry point and viewport widths. Verified live English and Malay bio updates, switching back to the English preview, draft recovery, and Next to Availability.

Weekly hours revision: Pass on the same Chrome entry point at 320 and 390 CSS px. Verified direct day selection, adding two consecutive windows without leaving the editor, overlap rejection, removal, Back, Done, toggle pause and restore, draft recovery, and Next to Category. Visually reviewed the weekly list and day editor at both widths.

Day schedule summary revision: Pass on the same Chrome entry point at 320 and 390 CSS px. Verified the empty-day time form, the saved-day summary, Add another time, Back to the summary, Done, continued overlap validation, and draft recovery.

Category revision: Pass on the same Chrome entry point at 320 and 390 CSS px. Verified all three categories, specialty switching and reset, disabled and enabled Next, image loading, content fit, draft recovery, and Next to Host profile. Visually reviewed the selection layout.

Five-step revision: Pass on Windows headless Chrome through Host tab → Become a Host. Verified Category → Service, service photo and pricing with the RM200/RM60/RM140 example, pricing draft recovery, Service → Host details, all combined fields and validation, scrolling at 320 and 390 CSS px, draft recovery, Back, direct review editing for each combined section and Service, and listing submission. Visually reviewed the combined form at 390 CSS px.

Service and Host details revision: Pass on the same entry point. Checked the empty service screen at 320 and 390 CSS px, primary Add service, absence of duration selection on Pricing, hourly RM100/RM30/RM70 calculation and pricing draft recovery, reordered Host details, removal of guest previews, review editing, and submission. Visually reviewed all three screens at 390 CSS px.

Inline pricing revision: Pass on the same Chrome entry point at 390 CSS px. Verified the combined create and edit forms, disabled Save service before entering a valid price, hourly earnings, draft restoration, rejection of a zero price, saving a revised RM80 rate, review editing, and listing submission.
