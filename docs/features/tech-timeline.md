# Tech Timeline

Status — Prototype verified with sample data
Decision owner — Engineering leadership, named owner pending
Reviewers — Product, Design, Tech Lead, and QA

## Idea and evidence

Leadership requested one place to see version-level engineering deadlines, forecast completion, QA and bugfix windows, and the reasons for schedule changes. The Tech Lead needs to correct the same board that stakeholders read, while continuing to pull updates from Plane.

## Product definition

The entry point is [Tech Timeline](../../timeline/). The Features panels for 3.2.0 through 3.5.0 and the Admin Panel also link to it. Expand a version row to see its features in place, then expand a feature to see its user stories and FE/BE work items. Scope and Kanban read the same data. Version and feature schedules show Tech Complete, the QA & Bugfix window, and Deploy Store in that order. Deploy Store uses green text. Feature dates are independent of version dates. Unscheduled milestones show TBD. History records manual updates with the displayed editor and time in WIB.

The board opens **3.4.0** in Scope. Expand **History** for earlier versions, newest first, or **Next Version** for later versions, earliest first. Each group opens independently and keeps its state when switching views. A calendar selection opens the matching group and release timeline. The History tab inside a release shows its change log.

The [3.4.0 checklist](release-3.4.0-checklist.md) includes current work and the original engineering scope. Archived Trips and referral administration previews use Feature Trip. The [3.5.0 checklist](release-3.5.0-checklist.md) covers the five-tab layout and shared features. [Trips and Locals](trip-locals-350-changes.md) opens the separate changes preview. The earlier [3.3.0 checklist](release-3.3.0-checklist.md) retains its deployment history.

A preview check confirms the browser opened a feature entry point. The progress bar counts engineering work items marked Done or Deploy. Native QA, production integrations and store submission require their own evidence. Payments, referrals and location scenarios use simulated outcomes.

The Tech Lead can create, edit, move, and remove scope and change statuses, owners, and dates. Changing an existing milestone requires a reason. The edit form previews its old and new dates and flags a forecast beyond the deadline. Tech Ready requires all active work items to have status Done. Deploy is available on versions, features, and work items. The version's deployment note can record the store submission. Done and Deploy work items count toward progress. Cancelled work is excluded. Select Blocked on a version to see its open blockers, or select Blocked on a work item for its own reason. Both roles can open the dialog. Product handoff and release sign-off are outside this engineering workflow.

Active Version is a per-version setting, independent of phase. The lead can activate several versions at once from Edit Version. Active Only filters the version list for both roles. Activity changes are recorded in version History and survive an incoming Plane refresh.

The [Calendar](../../timeline/#calendar) uses the same schedule as the board. It shows Deploy Store dates, Tech Complete forecasts, and each day of the QA and bugfix window. Events show the version number and its assigned color. Both roles can navigate by month, jump to today in WIB, filter to active versions, and open a version's Timeline from an event. Narrow screens show the same month's events as an agenda.

The local prototype's Tech Lead and Viewer switch demonstrates access differences. Local preview changes are kept in browser storage. The published board reads a shared Git snapshot and uses repository access to authorize workflow submissions.

## Update the shared board on GitHub

Open the [Update Tech Timeline workflow](https://github.com/youapp-dev/mock-design/actions/workflows/timeline.yml) and select **Run workflow** on the default branch. In **Action**, choose Add Version, Edit Row, or a scope action. **Title**, **Version phase, feature release status, or work item status**, **Version activity**, **Deploy Store date**, and **Tech Complete date** are direct form inputs. For edits, find the row's `id` in [published.json](../../timeline/published.json). When adding scope, use the parent's `id`. Use `{"deploymentNote":"Submitted to App Store"}` in Additional fields to record the submission on a version. The public board hides operational metadata.

Use the direct Tech Complete and Deploy Store inputs for versions and features. Additional fields are optional JSON. Use `{"qaStart":"2026-12-21","qaEnd":"2026-12-22"}` for a version or feature QA window, or `{"owner":"Mobile","blocker":"Waiting on API"}` for a work item. To move a row, set `parent` to the destination row ID. For Follow Plane, pass the field names as an array, for example `["status"]`. Changing a schedule on an existing row requires a reason. Clearing a date requires an explicit empty string in Additional fields.

Submitting the form starts the workflow. It validates and writes `timeline/published.json` on `main`. The Pages workflow starts after a successful run and loads the latest snapshot. Repository write permission is required to submit the form, and repository rules must permit the Actions bot to write the data commit. The history shown in the board records the GitHub actor. New deployments start with an empty shared board until a version is added or imported.

For GitHub-hosted Plane sync, add `PLANE_API_KEY` as an Actions secret and set the repository variable `TIMELINE_ALLOW_PLANE_PUBLISH` to `true` once the import data is approved for the site's audience. Select **Sync Plane** in the same workflow form. GitHub Actions must be able to reach Plane. Both the published page and its data file follow the site's visibility. Repository files also follow repository visibility.

When Releases is unavailable, **Import Plane Summary** accepts an array of version numbers with completed and total work item counts, for example `[{"version":"3.0.1","done":20,"total":20}]`. Counts come from version-named Plane modules, excluding cancelled items. An approved import can also include an `items` array with a stable key, title, and status for each work item. The titles appear under Scope and Kanban. The import preserves existing version fields and leaves deployment dates, assignees, descriptions, and comments in their original systems.

## Plane feed

Start the repository preview server with Node and open `http://127.0.0.1:8080/timeline`. The static build opens in Sample Workspace mode. For the live connector, set `PLANE_API_KEY` and `PLANE_WORKSPACE` on the preview server process before starting it. Set `PLANE_PROJECT_ID` when using project releases, or omit it for workspace releases. The key requires read access to the selected releases. In Sync Settings, choose Live Plane Feed and keep the default same-origin `./api/plane` URL. Select Sync Plane to import. The board also refreshes every five minutes while visible in Tech Lead mode with the editor closed.

For the self-hosted YouApp project, set `PLANE_BASE_URL=https://plane.workingants.dev`, `PLANE_WORKSPACE=youapp`, and `PLANE_PROJECT_ID=36340b99-b0ca-4686-bd86-36dc84284b80`. Provide the personal access token as `PLANE_API_KEY` in the Node server environment or hosting secret store. GitHub Pages serves the static preview. A shared live board requires a server behind an authenticated route that can reach the Plane instance.

The adapter reads the Plane v2 releases and release work items, follows cursor pagination, and normalizes data before returning it to the board. Release membership is identified by the release ID and Plane work item ID. Modules supply feature groupings, the parent work item supplies the story, and FE/BE and platform labels supply track and platform. Missing mapping data appears under Unassigned. The first module supplies the feature when an item belongs to several modules. A ticket in two releases is represented once in each release.

The import refreshes fields by stable ID. Manual edits take precedence per field until the lead explicitly chooses Follow Plane Again. Removed rows remain hidden locally across syncs. Rows absent from the latest successful feed are retained and identified as missing in the work item source or version timeline. A failed sync keeps the last successful snapshot. The feed performs reads only. Validate the actual workspace mapping and API permissions in the pilot.

## Acceptance criteria and QA

| Scenario | Steps and expected result | Environment | Result |
| --- | --- | --- | --- |
| Open release board | Visit /timeline and inspect the default selected version, its hierarchy and blocker. Review desktop and narrow layouts. | Chrome headless on Windows at 1440 and 390 px | Pass. Both layouts inspected and the narrow page stayed within its viewport. |
| Plane status and override | Edit FE-143 to Blocked. Simulate Plane Update. The owner updates and the item stays in the Blocked lane. Follow Plane Again for Status and confirm it moves to Done. | Chrome, sample workspace | Pass |
| Change schedule | Change Tech Complete, attempt save without a reason, then supply a reason and inspect History. Reload to verify persistence. | Chrome, sample workspace | Pass |
| Inspect blockers | Open a version's blocker list and a single item's blocker. Add a second blocker without a reason and verify the empty reason text. Close with Escape or Close. Open the list as Viewer on a narrow screen. | Chrome at 1440 and 390 px, sample workspace | Pass |
| Run versions in parallel | Filter to the two active sample versions. Activate a third version, sync, reload, and verify all three remain active. Deactivate it and verify the original two remain. | Chrome, sample workspace | Pass |
| Browse release calendar | Open Calendar from the header. Verify labeled version colors, QA window days, the Active Only filter, and next-month navigation. Select an event and verify it opens the corresponding version's Timeline. Check the narrow agenda for horizontal overflow. | Chrome at 1440 and 390 px, sample workspace | Pass |
| Change scope | Move Swap to another version, sync, and inspect its new scope and history. Add a local version and feature. | Chrome, sample workspace | Pass |
| Sync recovery | Fail Next Sync, confirm the prior snapshot remains visible, then retry. Check version count and Viewer edit controls. | Chrome, sample workspace | Pass |
| Weekly focus | Open 3.4.0 and follow the ten weekly entries with their scenario links. Confirm the wallet restriction carries its pending status. | Windows Chrome, locally embedded snapshot | Pass. The ten entries appear above the other 15 features. |
| Published release groups | Open the embedded snapshot, expand both groups by keyboard, select earlier and later versions, reload, and follow a calendar event. Verify that 3.4.0 opens first and the page fits each viewport. | Windows Chrome at 1440, 390 and 320 px | Pass on 2026-12-28. History contains 14 versions and Next Version contains 3.5.0. |
| Feature preview links | Open each preview URL from the published scope and check that the prototype loads. | Local Windows Chrome, desktop | All 45 entry points loaded on 2026-12-28 across 20 features in 3.4.0 and 24 in 3.5.0. |
| Connector setup | Request the preview feed without workspace credentials. | Local Node preview | Pass, configuration error returned |
| Connector paging | Read a release, follow a work item cursor, and map both pages to the same feature and story. | Node with mocked Plane responses | Pass |
| Submit a GitHub update | Apply form inputs to add a version, enforce a date-change reason, and update scope. Load the resulting kind of snapshot with the GitHub form link and row IDs. | Local Node and Chrome with a mocked published snapshot | Pass |
| Publish GitHub update | Submit the form on the default branch, confirm the data commit lands, and confirm the Pages deployment loads it. | GitHub Actions and Pages | Untested before push |
| Real Plane data | Import a version from the YouApp workspace. Confirm label and module mapping, paging, permission coverage, and stale data recovery. | YouApp Plane | Untested, workspace access and key were unavailable |

## Decisions and open questions

| Date | Decision or question | Rationale or impact | Owner and follow-up |
| --- | --- | --- | --- |
| 2026-12-10 | Scope ends at engineering readiness. Tech Lead can edit all board data. Plane supplies incoming updates. | Keeps schedule and scope control with the Tech Lead. | Confirmed by requester. |
| 2026-12-10 | Store board edits per field and let the lead rejoin Plane explicitly. | Preserves corrections during refreshes. | Verify with a real workspace release. |
| 2026-12-10 | Use local preview persistence and a read-only server connector. | Keeps the prototype usable with sample data or a configured Plane feed. | Engineering to decide production authentication and shared storage. |
| 2026-12-28 | Open 3.4.0 on first visit, with History and Next Version collapsed. | Product asked for the current release to be visible without scanning the archive. | Product |
| 2026-12-28 | Track web previews separately from engineering tasks. | A working prototype demonstrates the flow. Engineering owners confirm native completion, QA and delivery dates. | Tech Lead |
