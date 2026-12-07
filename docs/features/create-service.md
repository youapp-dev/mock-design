# Create Service

Status &nbsp; Prototype ready for review  
Decision owner &nbsp; YouApp Product

## Scope

Update the Host Dashboard Create Service entry in 3.2.0, 3.3.0, 3.4.0, and 3.5.0 using the supplied Create Service export. The existing host eligibility and paid service rules continue to apply.

## Flow and rules

1. Open **Host tab → Create Service** and select a category from Sports, Culinary Experiences, or Local Experiences.
2. Enter a host title. If the host supplies a start year, it must indicate at least three years of experience.
3. Add an optional award and at least one certification. Credential title and description are validated when saved. Saved credentials can be edited or deleted after confirmation.
4. Add at least one paid service. The shared service editor accepts a photo, title, description, duration, and positive hourly price.
5. Tag at least one location. The location picker supports search, selection, and a simulated current location. Duplicate places are prevented.
6. Open **See Preview** to review the public-facing details. **Save** submits the listing for simulated review. Missing requirements display inline, and an offline failure keeps the current draft available for retry.
7. **My Listing** shows new services and activities in creation order, newest first, with their review status. Hosts can reopen saved services, update them, or delete them after confirmation.

The first offering represents a multi-offering service in My Listing. The prototype uses its existing gallery and map assets. Form data, listings, and review outcomes use the current prototype session.

## QA

| Check | Environment | Result |
| --- | --- | --- |
| Host Dashboard → Create Service → Personal Training | Windows headless Chrome, 3.2.0, 3.3.0, 3.4.0, and 3.5.0 | Opened the shared category picker and form in each version. |
| Empty form and credential errors, service photo and price, location save, preview, submit, and reopen | Windows headless Chrome, 3.5.0 | Passed with a listing in review. |
| Award deletion, cancel, resave, and My Listing → See All | Windows headless Chrome, 3.5.0 | Passed. A simulated newer activity sorts ahead of the service. |

Native iOS and Android verification is pending.
