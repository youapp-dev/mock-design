# Nearby People · 3.5.0

Status &nbsp; Prototype in review  
Decision owner &nbsp; YouApp Product

## Idea and scope

Leadership asked how YouApp could make it easier for locals to discover and befriend one another. Three alternative concepts were selected for review on 23 December 2026. The 3.5.0 Search destination includes an Explore and Nearby switch. Explore retains the existing post grid. Nearby displays the selected concept.

Open **3.5.0 → Features → 3 Options for Nearby** to enter Search → Nearby. Choose Shared Interests, Anyone Up For…?, or People You Might Vibe With under Nearby concepts. The last selected concept survives a return from Explore during the current prototype session.

| Concept | Main interaction | Expected outcome |
| --- | --- | --- |
| Shared Interests | Tap a person in Pickleball, Photography, or Local food | Opens an editable introduction based on that interest. |
| Anyone Up For…? | Tap I'm interested on an idea | Opens an editable introduction about the proposed activity. |
| Anyone Up For…? | Share an idea, enter text, and post | Adds the idea to the sample list in the active session. |
| People You Might Vibe With | Tap Next, then Say Hi | Cycles through sample matches and opens an introduction using the displayed conversation starter. |
| Introduction | Send, cancel, or retry offline | Send shows Message sent on the person. Back cancels. Offline preserves the draft for retry. Guests use the existing sign-in sheet. |
| Existing Search | Switch to Explore or tap the search field | Explore opens the post grid. Catalog search uses the existing results and Back returns to Nearby. |

The prototype uses sample people, city labels, interests and ideas. Sending a message and posting an idea are simulated in the current session. Product review will determine the final concept and rules for discoverability, consent, contact requests, matching and location. Native behavior is pending.

## QA

Orca on Windows exercised the 3.5.0 Features entry, Search → Nearby, all three concept selections, Next, sending an introduction, posting an idea, Back from the composer, returning to Explore, retaining the selected option, catalog search and Back. All three views fit at embedded widths of 320 and 390 CSS pixels without horizontal overflow.

Verified the offline introduction error preserves the draft, an online retry returns to Nearby, and a guest attempting Say Hi receives the existing sign-in sheet.

UI refinement on 23 December: standardized Nearby actions to 48 CSS px and Shared Interests person targets to 60 CSS px, with at least 8 px between adjacent controls. Used YouApp's primary gradient for the main action, light lavender for secondary interest actions, neutral surfaces for grouping, and readable secondary text. The match card uses additional clearance above the floating Scan control. Orca verified all three layouts at 320 and 390 CSS px, checked the introduction button height, and confirmed the sent state. Native touch targets remain subject to platform QA.
