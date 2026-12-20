## v1.23.1 — 2026-12-20

- Restore update compatibility with installed v1.22.12 and other releases limited to 100 required shell assets by separating required assets from optional release assets in metadata.
- Keep all 109 release assets integrity-verified and cached, including the French runtime bundle, landing page and all seven French PWA manifests; optional assets are not omitted from offline caching.
- Extend release validation and regression coverage for split asset manifests.
- No fasting records, database schema, migrations or backup formats are changed.

## v1.23.0 — 2026-12-20

- Add complete French (France) interface localization with 1,248 translated strings, exact key parity, preserved interpolation variables and a reproducibly generated runtime bundle.
- Add a French landing page and seven PWA manifest variants covering every selectable app icon.
- Translate all 1,000 generated stop-activity riddles and answers into French.
- Translate health, scientific-source, privacy and branding information; localize time-zone labels, notifications, backups and accessibility text.
- Integrate French resources into the offline release shell, release metadata, sitemap and automated localization/release validation.
- Use fr-FR as the default French locale while preserving explicit regional preferences such as fr-CA or fr-CH.

## v1.22.12 — 2026-12-17

- Fix a mobile touch-through issue in Weight History: saving an edited measurement now uses the modal-safe action handler, preventing the trailing touch activation from reaching the Delete button behind the closing editor. Add a touch-enabled browser regression asserting that editing changes the existing measurement without opening a deletion confirmation or changing the history count.

## v1.22.11 — 2026-12-15

- Explain the eight-hour qualifying-fast rule directly below the Statistics summary in all supported languages. Clarify that shorter completed attempts remain in History but are treated as non-fasting periods and excluded from fasting statistics; no calculation or record behaviour changes.

## v1.22.10 — 2026-12-15

- Prevent the weigh-in reminder's Add weight action from allowing a touch to pass through and activate an underlying fasting control.
- Set eight hours as the minimum qualifying duration for a completed fast. Shorter intervals remain in History and backups, are labelled as non-qualifying, and are excluded from fasting statistics, daily calendar totals, target-success calculations, streaks and XP. The calendar still shows their actual elapsed duration separately with an asterisk marker.
- Keep ongoing fasts visible while they are active. If stopped before eight hours, the interval remains in History but is not counted as fasting time; non-fasting calculations continue from the latest qualifying completed fast.
- Rebuild cached daily fasting totals under daily-totals algorithm version 3. No original fasting records are deleted, rewritten or migrated.

## v1.22.9 — 2026-12-08

- Stop the Export everything fallback when sharing or downloading is cancelled.
- Do not display the completion confirmation or mark the external backup as current unless the export succeeds.
- Preserve the existing successful native-share and download-fallback behaviour; no data schema or backup-format changes.

## v1.22.8 — 2026-12-08

- Display release publication dates from explicit ISO 8601 timestamps in each visitor’s local timezone.
- Preserve historical date-only changelog entries without inventing publication times.
- Add regression coverage for UTC offsets, local midnight boundaries and daylight-saving transitions.

## v1.22.7 — 2026-12-07

- Extend the Weight History bulk-delete/restore browser regression to verify that every optional Weight note survives the IndexedDB round trip, including punctuation and Unicode text.
- No application behaviour, database schema, migration, stored-data or backup-format changes.

## v1.22.6 — 2026-12-07

- Neutralize spreadsheet formula prefixes in CSV cells before quoting, protecting user-entered fasting and Weight notes from formula execution when exported files are opened in spreadsheet software.
- Cover formula prefixes beginning with equals, plus, minus or at-sign, including prefixes preceded by control/space characters.
- Preserve valid negative numeric values and ordinary text; apply consistently to full-history, selected-record and combined CSV exports.
- Add browser regression coverage using formula-like fasting and Weight notes. No database schema, migration, stored-data or JSON backup-format changes.

## v1.22.5 — 2026-12-07

- Include fasting start and finish notes in selected-record CSV exports, using the same `start_note` and `end_note` columns as full-history CSV exports.
- Include Weight notes in selected-measurement CSV exports, matching the full-history `note` column.
- Add browser coverage for selected exports, including commas, quotes and line breaks in notes.
- No database schema, migration, stored-data or JSON backup-format changes.

## v1.22.4 — 2026-12-07

- Extract Weight chart Older/Newer target selection into a standalone pure policy.
- Fix bulk restoration of deleted fasting records so both start and finish notes are retained, matching individual restore behaviour; add a browser regression for Restore selected.
- Preserve selected-bucket stepping, viewport-centre fallback when selection is missing, earlier-bucket tie preference and boundary no-op behaviour.
- Add deterministic tests for selected and missing selections, viewport ties, direction, empty/single-bucket inputs and navigation boundaries.
- No user-visible behaviour, fasting or Weight records, IndexedDB schema, migrations, or backup-format changes.

## v1.22.3 — 2026-12-07

- Extract nearest non-empty Weight chart bucket selection into the existing pure chart-layout policy.
- Preserve current selection behaviour: clamp out-of-range indices, prefer the nearest populated bucket, resolve equal-distance ties toward the earlier bucket, and return no selection when all buckets are empty.
- Add deterministic tests for empty buckets, boundaries, ties, invalid inputs and input immutability.
- No user-visible behaviour, fasting or Weight records, IndexedDB schema, migrations, or backup-format changes.

## v1.22.2 — 2026-12-07

- Extract latest completed-fast selection into a standalone pure policy, keeping the existing cache and newest-valid-end-time behaviour unchanged.
- Preserve deterministic tie handling (the first record with the latest end time wins) and ignore malformed end timestamps.
- Add isolated policy tests and an app-shell ownership assertion.
- Prevent a trailing synthetic mobile click from running a second Weight save after the edit modal closes; add an in-browser regression for the duplicate-save sequence.
- Preserve the original Weight entry ID when editing its note; no IndexedDB schema, migration or backup-format changes.

## v1.22.1 — 2026-12-07

- Keep **Start Fast** immediate: remove the pre-start note prompt so recording a fast never requires typing or opening an extra control.
- Move the optional start note into **Edit fast** while a fast is active. Saving a note alone does not change the recorded start time or target; the note remains attached to the completed fast and appears in History.
- Add live character counters to all 500-character note fields, showing the current count against the limit (for example, 84 / 500). Keep the counter synchronized with typed and loaded text and available as a field description for assistive technology.
- Add English, Bulgarian and Spanish labels for the active-fast start-note field.
- No IndexedDB schema migration or changes to existing fasting and weight measurements.

## v1.22.0 — 2026-12-07

- Add optional notes when recording or editing a weight, starting a fast (including scheduled and backdated starts), and finishing a fast.
- Limit each note to 500 Unicode characters. Show an 80-character preview in History and expand longer notes in place to read the full text.
- Allow start and finish notes to be edited from Fast History; preserve them through deleted-record restore, edit-history restore, JSON backup/restore, backup merge, readable backup views and CSV exports.
- Preserve active and scheduled start notes through reloads, backup/restore, merge and Stop/Undo.
- Add English, Bulgarian and Spanish labels and accessible note controls.
- No IndexedDB schema migration or changes to existing fasting and weight measurements.

## v1.21.60 — 2026-12-06

- Extract manual Fast History entry overlap detection into a standalone pure policy; keep record and active-fast date conversion in the application adapter.
- Preserve strict interval-overlap semantics: touching endpoints remain allowed, the edited record is excluded, and active fasts are checked through the current time.
- Add deterministic tests for existing-record overlaps, adjacent boundaries, edited-record exclusion, active-fast overlap and malformed timestamps.
- No user-visible behaviour, fasting or Weight records, IndexedDB schema, migrations, or backup-format changes.

## v1.21.59 — 2026-12-06

- Extract the material-change decision for manual Fast History edits into a standalone pure policy.
- Preserve the existing confirmation thresholds: 30-minute start/end/duration shifts, one-hour goal changes, local calendar-day changes and target-result transitions.
- Add deterministic tests for exact boundaries, combined endpoint shifts, calendar transitions, malformed inputs and input immutability.
- No user-visible behaviour, fasting or Weight records, IndexedDB schema, migrations, or backup-format changes.

## v1.21.58 — 2026-12-06

- Extract Weight History date-range matching into a standalone pure policy while keeping timezone-aware date-key resolution in the application adapter.
- Preserve inclusive start/end dates and existing comparison semantics, including the legacy handling of missing date keys.
- Add deterministic tests for individual and combined bounds, inclusive boundaries, inverted ranges, malformed/missing values and input immutability.
- No user-visible behaviour, weight records, IndexedDB schema, migrations, or backup-format changes.

## v1.21.57 — 2026-12-06

- Extract Fast History recent-seven, all-history and date-cutoff record selection into a standalone pure policy.
- Preserve the existing recent-seven fallback and inclusive date cutoff; add deterministic coverage for valid/invalid timestamps, range boundaries, result ordering and input immutability.
- No user-visible behaviour, fasting or Weight records, IndexedDB schema, migrations, or backup-format changes.

## v1.21.56 — 2026-12-05

- Extract deleted-fast batch-restore interval validation into a standalone pure policy.
- Preserve existing overlap semantics: reject invalid intervals and overlaps with existing or same-batch records while allowing adjacent intervals.
- Add deterministic coverage for interval boundaries, nested/partial overlaps, invalid timestamps, and input immutability.
- No user-visible behaviour, stored records, IndexedDB schema, migrations, or backup-format changes.

## v1.21.55 — 2026-12-05

- Extract Fast History date, duration, target-result, excused-stop and edit-state filtering into a standalone pure policy.
- Preserve inclusive date/duration boundaries and existing filter semantics; add deterministic coverage for individual and combined filters, including malformed/missing values.
- No user-facing behaviour, fasting or Weight records, IndexedDB schema, or backup-format changes.

## v1.21.54 — 2026-12-05

- Add a horizontal week-range slider between Older and Newer in Statistics → Weeks, matching the Weight chart navigator.
- Allow direct selection of any week across the complete history; synchronize the slider with chart-bar selection and Older/Newer navigation, and bring directly selected weeks into view.
- Localize the slider's accessible name in English, Bulgarian and Spanish. No fasting or Weight records, IndexedDB schema or backup format changes.

## v1.21.53 — 2026-12-03

- Make the selected weekly-statistics bar easier to distinguish in every appearance mode by using the active theme's surface and text colours for its double outline instead of a fixed white stroke.
- Make Older/Newer navigate the complete weekly history one consecutive week at a time, independently of the visible chart window; automatically bring an off-screen selected week into view and disable controls only at the actual history boundaries.
- Add browser regression coverage for theme-aware selection contrast and complete oldest-to-newest weekly navigation.
- No fasting or Weight records, IndexedDB schema or backup format changes.

## v1.21.52 — 2026-12-03

- Make the weekly Statistics Older and Newer buttons select and visibly highlight the corresponding week as they move the chart by exactly one weekly bar per press.
- Update the selected week's detail panel and accessible chart label on every navigation step; direct bar selection continues to work.
- Preserve manual horizontal scrolling, navigation boundaries, the 12-week default, selectable chart density and saved preferences. No fasting or Weight records, IndexedDB schema or backup format changes.

## v1.21.51 — 2026-12-03

- Change the weekly Statistics Older/Newer buttons to advance or retreat exactly one weekly bar per press, matching the point-by-point navigation in the weight chart.
- Keep manual horizontal scrolling, automatic boundary disabling, the 12-week default, selectable chart density, and saved preferences. No fasting or Weight records, IndexedDB schema, or backup format changes.

## v1.21.50 — 2026-12-03

- Restore Older and Newer buttons alongside manual horizontal scrolling in the weekly chart; each moves approximately one visible chart window.
- Keep the buttons synchronized with the scroll position and disable them at the newest and oldest history boundaries.
- Preserve the 12-week default, selectable chart density, saved preferences, and complete weekly history. No fasting or Weight records, IndexedDB schema or backup format changes.

## v1.21.49 — 2026-12-03

- Replace the separate Older, Newer and Latest weekly-statistics buttons with one horizontally scrollable weekly chart, matching the continuous browsing interaction used by the weight graph.
- Render all recorded weeks on the same chart; the saved 4, 8, 12, 26, 52 or All selection controls how many weeks fit in the viewport at once.
- Open the chart at the newest weeks, preserve the user's scroll position when selecting a week or redrawing, and keep the selected density and week-start preference.
- No fasting or Weight records, IndexedDB schema or backup format changes.

## v1.21.48 — 2026-12-03

- Add clear, localized Recovery Mode guidance: fully close and reopen the PWA, restart the device if needed, and check available iPhone storage.
- Warn users not to clear Safari website data, reinstall the PWA, start fresh or overwrite current data with an older backup while recovery may still be possible.
- Defer weekly chart redraws until after the navigation layout has been committed, coalesce rapid navigation taps, and remove paint containment from the weekly canvas to avoid stale iOS Safari canvas rendering.
- No fasting or Weight records, IndexedDB schema, or backup format changes.

## v1.21.47 — 2026-12-03

- Set the Statistics → Overview → Weeks chart to a compact 12-week default, with selectable 4, 8, 12, 26, 52-week and all-history views.
- Remember each user's selected period across app restarts; provide Older, Newer and Latest navigation without deleting or hiding older fasting records from the underlying history.
- Let users choose any weekday as the start of the week, remember that choice, and recalculate weekly boundaries without modifying fasting records.
- Update English, Bulgarian and Spanish controls, help text and accessibility labels. No fasting or Weight records, storage schema or backup format are changed.

## v1.21.46 — 2026-12-02

- Keep the complete chronological weekly history and full-range Older/Newer navigation, while limiting the visible Statistics → Overview → Weeks chart to a rolling window of at most 52 weeks.
- Keep the selected week in view as users move through older or newer history; use compact chart sizing and show ISO week-year labels at year transitions.
- Standardize the calendar interpretation as Monday–Sunday ISO weeks, with the ISO week-year determined by the Thursday in each week.
- Add browser regression coverage for histories exceeding 52 weeks, bounded chart width at both history boundaries, and ISO week-year transitions around New Year. No fasting or Weight records, storage schema or backup format are changed.

## v1.21.45 — 2026-12-02

- Extend Statistics → Overview → Weeks from a fixed eight-week window to the complete available fasting history, ordered oldest to newest.
- Keep Monday-based calendar weeks and the existing Older/Newer buttons and history slider; the oldest and newest navigation boundaries follow the available records.
- Make long weekly charts horizontally scrollable, preserve selectable week details and update English, Bulgarian and Spanish help/accessibility text.
- Optimize full-history day aggregation by reusing calendar-day keys and avoiding unnecessary per-day chart-detail construction; retain the existing time-zone and daylight-saving calculations.
- Use revision-validated stored daily totals when all completed records share the selected device time zone and no fast is active; mixed-zone histories and active fasts retain the full time-zone-aware fallback.
- Add regression coverage for histories longer than eight weeks. No fasting or Weight records, storage schema or backup format are changed.

## v1.21.44 — 2026-12-02

- Extract the Fast History month, half-year and year cutoff calculation into a standalone pure local-calendar policy.
- Preserve the existing local-midnight cutoff, destination-month-end clamping and recent-seven fallback for unsupported ranges.
- Add deterministic tests for leap years, month ends, half-year/year boundaries, unsupported ranges, invalid reference times and input immutability.
- No user-facing behaviour, fasting or Weight records, storage schema or backup-format changes.

## v1.21.43 — 2026-12-02

- Extract active-fast encouragement visibility, completion and progress-stage selection into a standalone pure policy.
- Preserve the existing 25%, 75% and 95% message thresholds, pending-start hiding and completion message; no user-facing wording or timing changes.
- Add deterministic tests for every threshold boundary, pending starts, completed/zero/negative targets and malformed elapsed time.
- No fasting or Weight records, storage schema or backup-format changes.

## v1.21.42 — 2026-12-02

- Extract active-fast scheduled-start, elapsed-time and target-progress calculations into a standalone pure policy used by the live timer.
- Preserve existing target thresholds, zero/negative-target handling and the clamped progress-ring display; no user-facing timing behaviour changes.
- Add deterministic tests for scheduled starts, exact start and target boundaries, over-target progress, zero/negative targets and non-finite timestamps.
- No fasting or Weight records, storage schema or backup-format changes.

## v1.21.41 — 2026-12-02

- Extract the next-fast countdown's whole-minute 24-hour basis calculation into a standalone pure policy.
- Preserve the existing second-accurate countdown and the displayed fast/non-fast minute split, including its 1-minute minimum non-fasting allocation.
- Add deterministic coverage for minute boundaries, zero/negative durations, durations at and beyond 24 hours, and non-finite inputs.
- No user-facing behaviour, fasting or Weight records, storage schema or backup-format changes.

## v1.21.40 — 2026-12-02

- Extract the fasting science-card stage selection into a standalone pure policy, preserving the existing 8, 12, 24, 36 and 48-hour thresholds and stage labels.
- Add deterministic tests for exact threshold boundaries, values immediately below each threshold, negative elapsed time, and non-finite inputs.
- No user-facing behaviour, fasting or Weight records, storage schema or backup-format changes.

## v1.21.39 — 2026-12-02

- Extract the current non-fasting-period eligibility and elapsed-time calculation into a standalone pure policy, preserving the existing latest-completed-fast selection and display behaviour.
- Add deterministic regression coverage for exact end-time boundaries, elapsed-time calculation, active fasts, future-ended records, invalid dates, reversed intervals and missing records.
- No user-facing behaviour, fasting or Weight records, storage schema or backup-format changes.

## v1.21.38 — 2026-12-02

- Extract completed fasting-record duration and target-completion evaluation into a standalone pure policy, leaving the existing record workflow and goal-sanitization rules unchanged.
- Add independent regression coverage for exact-target completion, just-below/above boundaries, invalid dates, reversed intervals, zero-length records and fallback goals.
- No user-facing behaviour, fasting or weight records, storage schema, or backup format changes.

## v1.21.37 — 2026-12-01

- Refresh Calendar Overview's cached fasting totals as an active fast advances, including across local midnight; a previously cached 23h 59m day now updates to the complete 24h total when the fast continues uninterrupted.
- Include data revision and the active-fast minute in both calendar-day summary and rendered calendar-grid cache keys, while retaining caching when no fast is active.
- Add a browser regression reproducing the stale 23h 59m value before midnight and verifying the corrected 24h result after midnight. No fasting records, storage schema or backup format changes.

## v1.21.36 — 2026-12-01

- Validate stored Weight calendar-day values as real Gregorian dates, not just `YYYY-MM-DD` strings; impossible dates such as February 30 now fall back to the measurement timestamp and its time zone.
- Apply the same validation during record normalization so malformed stored dates cannot distort Weight chart buckets or weekly consistency calculations.
- Add regression coverage for leap years, invalid month-end dates, malformed formats and timestamp fallback. No valid measurements, storage schema or backup format changes.

## v1.21.35 — 2026-12-01

- Extract the existing comeback achievement rule into a standalone pure policy while preserving its chronological behavior and treatment of excused stops.
- Add independent regression coverage for recovery after missed targets, ignored excused stops, malformed entries and input immutability.
- No user-facing behavior, fasting or weight records, storage schema, or backup format changes.

## v1.21.34 — 2026-12-01

- Extract the historical highest-target-streak calculation into a standalone pure policy, leaving the Statistics display and existing streak rules unchanged.
- Add independent regression coverage for chronological streak resets, neutral excused stops, malformed history entries and empty history.
- No user-facing behavior, fasting or weight records, storage schema, or backup format changes.

## v1.21.33 — 2026-11-30

- Add a Statistics tile for the highest target streak achieved: the longest chronological run of completed fasts that reached their saved targets. Excused stops that did not reach their target remain neutral and do not break or extend the streak.
- Keep decimal-hour values alongside readable day/hour/minute durations inside Statistics only. Fasting, History and other non-Statistics tabs now show readable durations without duplicate decimal-hour values.
- Preserve exact live-timer precision and all stored duration values. No data schema or backup format changes.
- Add regression coverage for historical streak boundaries, neutral excused stops, and the Statistics-only dual-duration formatting rule.

## v1.21.32 — 2026-11-28

- Harden backup-reminder timestamp parsing so malformed values, Symbols and throwing date conversions cannot interrupt reminder evaluation.
- Reject out-of-range current timestamps and reminder intervals that would produce an invalid next date.
- Preserve valid anchor selection, inclusive due-time boundaries, reminder cadence and notification-token format. No backup contents, stored records, storage schema or backup formats change.
- Add deterministic regression coverage for malformed anchors, safe fallback to the other valid anchor and invalid Date-range values.

## v1.21.31 — 2026-11-28

- Display fasting durations in decimal hours alongside hours/minutes, or days/hours/minutes when longer than 24 hours, across timers, summaries, history and statistics details.
- Add the average duration to every fasting-duration distribution category, alongside completed-fast count and combined fasting time.
- Keep English, Bulgarian and Spanish labels aligned; add regression coverage for decimal precision, the 24-hour boundary and category averages. No fasting records, storage schema or backup formats change.

## v1.21.30 — 2026-11-28

- Harden the weigh-in reminder policy against malformed latest records, missing stable IDs, throwing timestamp conversions and out-of-range current timestamps.
- Contain invalid anchor conversion and safely initialize the first-run anchor instead of allowing malformed persisted values to interrupt notification processing.
- Preserve daily/weekly cadence boundaries, valid reminder tokens, delivered-token suppression and normal anchor behavior. No notification preferences, stored records, storage schema or backup formats change.
- Add deterministic regression coverage for malformed records, Symbol/throwing timestamp values, invalid anchors and out-of-range timestamps.

## v1.21.29 — 2026-11-28

- Harden latest-weight record selection used by weigh-in reminders: ignore missing/non-array history, null or primitive entries, missing timestamps and timestamps that cannot be parsed.
- Preserve latest-valid-timestamp selection and first-record tie behaviour.
- Add regression coverage for malformed collections and entries. No changes to valid weight records, reminder cadence, notification tokens, storage schema or backup formats.

## v1.21.28 — 2026-11-28

- Isolate optional stop-dialog riddle selection into a pure policy, keeping the existing randomized no-repeat cycle and saved progress behaviour.
- Add deterministic coverage for all 1,000 selections, resumed progress, cycle reset, immediate-repeat avoidance and invalid selection inputs.
- Preserve the 1,000 multilingual riddle entries, localized copy-to-a-friend action, persisted state key and all fasting/weight data. No storage schema or backup-format changes.

## v1.21.27 — 2026-11-28

- Correct the displayed next external-backup reminder date so it uses the same later-of-first-data-or-last-backup anchor as the actual due calculation.
- Derive the due state, next reminder date and notification token from one shared policy result, preventing the status display and notification schedule from disagreeing.
- Add deterministic coverage for the next-date boundary, missing backups and a first-data timestamp later than the last backup. No backup contents, formats, stored records or storage schema changes.

## v1.21.26 — 2026-11-28

- Extract the backup dataset signature projection and stable-ID ordering into a pure policy.
- Keep the existing signature prefix, hash algorithm, tracked fields and cache behaviour unchanged.
- Add deterministic tests for order-independent signatures, all four record collections, zero-valued fields, empty collections and non-mutation. No backup format, stored record or storage schema changes.

## v1.21.25 — 2026-11-28

- Extract backup-reminder due-time and notification-token calculation into a pure policy shared by the backup status and notification workflows.
- Keep the reminder anchored to the later of first tracked data and the last external backup; preserve the inclusive due-time boundary and existing notification token format.
- Add deterministic tests for exact boundaries, missing/invalid timestamps, empty datasets and anchor selection. No backup contents, formats, stored records or storage schema changes.

## v1.21.24 — 2026-11-27

- Correct the daily Weight graph's horizontal axis to represent elapsed calendar days, so missing measurement dates create proportionally wider gaps instead of being compressed out.
- Preserve individual measurements and date-based selection/navigation; avoid duplicate date labels when multiple measurements are recorded on the same day.
- Add regression coverage for irregular measurement intervals, same-day entries, long histories and visible-range/navigation calculations. No weight records, backup formats or storage schema changes.

## v1.21.23 — 2026-11-27

- Add quick minute presets (1, 2, 5, 10, 15, 30 and 45 minutes ago) to the **Started Fasting Earlier** dialog, alongside the existing hour presets.
- Apply each selected minute offset precisely to the start-time field; retain direct date/time editing and existing hour choices.
- Add regression coverage for all seven minute presets and their unit conversion. No fasting records, backup formats or storage schema changes.

## v1.21.22 — 2026-11-25

- Expand the optional stop-dialog puzzle activity to 1,000 distinct parameterized riddles, each with English, Bulgarian and Spanish questions and answers.
- Select riddles in randomized order and persist displayed IDs across dialog closures and app sessions; do not repeat until the full collection has been shown, then begin a fresh randomized cycle without immediately repeating the last riddle.
- Add **Copy to a friend**, copying the localized invitation and question only (never the answer), with accessible success/failure feedback.
- Add browser regression coverage for riddle answers, copy behavior and repeat avoidance. No fasting records, backup formats or storage schema changes.

## v1.21.21 — 2026-11-25

- Replace the half-remaining-time stop checkpoint with one direct **Stop & Save** action and a **Keep fasting** action; every stop attempt now has the same immediate choices.
- Add optional quick puzzles, gentle movement and calming-listening activities to the stop dialog. Activities never block stopping, and selecting a health/safety reason hides the activity suggestions.
- Localize the activity prompts and three short puzzles in English, Bulgarian and Spanish; add browser regression coverage for activity interaction, repeated stop attempts, immediate saving and Undo.
- No storage schema or external backup-format changes.

## v1.21.20 — 2026-11-25

- Invalidate the Weight and Statistics views whenever the appearance theme changes, including when those screens are not currently active.
- Fully rerender the active chart screen after applying the new theme so canvas-rendered graph lines, labels and selected-point pop-ups do not retain colours from the previous theme.
- Add regression coverage for theme-driven chart invalidation and active-screen rerendering across navigation.
- No storage schema or external backup-format changes.

## v1.21.19 — 2026-11-24

- Correct the 7-day rolling-average detail label and value to use the active theme foreground across all eight appearance themes.
- Use a dedicated semantic class instead of the generic primary-button class, and explicitly set WebKit text-fill colour for reliable iPhone/iPad rendering.
- Add browser regression coverage for both CSS colour properties and class semantics across all eight themes.
- No storage schema or external backup-format changes.

## v1.21.18 — 2026-11-24

- Correct the 7-day rolling-average detail label and value to use the active theme's foreground colour, restoring clear visibility across all eight appearance themes.
- Add browser regression coverage that checks WCAG AA text contrast for both the label and value in all eight themes.
- No storage schema or external backup-format changes.

## v1.21.17 — 2026-11-23

- Make the calendar-period average value in rolling Weight views explicitly use the active theme foreground on a theme-aware card surface, restoring visibility in Light and other light-appearance themes.
- Add regression coverage for the calendar average context group and its foreground/surface styling.
- Replace the ambiguous Weight statistics “Start” label with the actual age of the first measurement in the selected period, localized in English, Bulgarian and Spanish.
- Add browser regression coverage to ensure the metric identifies how many days ago its measurement was recorded.
- No storage schema or external backup-format changes.

## v1.21.16 — 2026-11-23

- Refresh the Weight chart's on-demand text alternative when keyboard navigation changes the selected point or scroll position, keeping VoiceOver and other screen-reader users' visible data list synchronized with the chart.
- Add browser regression coverage for keyboard navigation, selected-point announcements and the chart-data disclosure while traversing a long weight history.
- Give the primary navigation landmark and tablist localized accessible names in English, Bulgarian and Spanish.
- Connect each navigation tab to its matching labelled screen panel and maintain a single keyboard Tab stop while preserving arrow-key activation.
- Add browser regression coverage for tab/panel relationships, keyboard navigation and all three interface languages.
- No storage schema or external backup-format changes.

## v1.21.15 — 2026-11-22

- Render the selected Weight chart period subtitle using the active theme's foreground text token instead of hard-coded white, keeping it readable on light, dark, grayscale and colour-vision card surfaces.
- Extend contrast regression coverage to calculate the actual text/card contrast for every defined appearance palette.
- No storage schema or backup-format changes.

## v1.21.14 — 2026-11-22

- Before reloading after a stale cross-tab write, preserve this tab's newer unsaved state as an internal recovery snapshot.
- Identify the snapshot as unsaved changes from this tab and report whether preservation succeeded or failed, with instructions for reviewing a saved snapshot.
- Apply the same preservation path to queued writes and lifecycle flushes; add a real two-tab browser regression that verifies the snapshot payload retains the rejected edit.
- No storage schema or external backup-format changes.

## v1.21.13 — 2026-11-22

- Compare each tab's last-loaded IndexedDB revision with the authoritative revision inside the same write transaction, preventing stale tabs from replacing newer settings, fasting records or weight records.
- Apply the same atomic guard to validated restore replacements and full resets; reject concurrent stale operations before any stores are changed.
- On conflict, reject the stale write and refresh from committed data. Avoid reloading on a cross-tab signal while a local save is queued, so the pending write reaches the revision guard.
- Add a real two-tab browser regression using shared native IndexedDB. No storage schema or backup-format changes.

## v1.21.12 — 2026-11-22

- Reject same-ID backup merge records when any persisted field differs, including deletion timestamps/reasons and edit-audit history.
- Treat matching record fingerprints as duplicates only when the complete record content (apart from its ID) is equivalent; otherwise abort the merge with a conflict.
- Add regression coverage for fasting and weight tombstone metadata, edit-history divergence and conflicting fingerprint matches. No storage schema or backup format changes.

## v1.21.11 — 2026-11-22

- Separate release validation from GitHub Pages deployment so the validation workflow cannot race or duplicate the repository's configured Pages deployment.
- Keep the post-regression release gate, app-shell/hash verification and Pages artifact preparation; upload the validated site as a normal inspection artifact.
- Remove unnecessary Pages deployment permissions from the validation workflow.

## v1.21.10 — 2026-11-22

- Add deterministic regression coverage for internal recovery-snapshot retention across recent, daily, weekly and monthly preservation tiers.
- Verify newest-first ordering, invalid-record exclusion, legacy metadata normalization and input immutability.
- No production runtime, retention settings, storage schema or user-data behavior changes.

## v1.21.9 — 2026-11-22

- Extend the real service-worker browser regression to simulate an app release that loads but never confirms startup.
- Verify the five-minute rollback grace boundary, automatic restoration of the last known-good release cache, cleanup of the unconfirmed cache, and preservation of an active fast.
- No production runtime, storage schema, notification, or backup behavior changes; this release strengthens update-recovery verification.

## v1.21.8 — 2026-11-22

- Extract daily/weekly weigh-in reminder cadence, anchor handling and due-time eligibility into a pure policy helper; reminder delivery, cross-tab locking, reservation, persistence and notification presentation remain in the existing runtime adapter.
- Preserve the exact 24-hour and seven-day due boundaries, latest-measurement anchoring, first-run anchor initialization and delivered-token suppression.
- Add deterministic tests for both cadences, anchor initialization, duplicate suppression, invalid timestamps and input immutability. No notification preferences, stored records or backup formats change.

## v1.21.7 — 2026-11-22

- Extract target-reached and prolonged-fast safety notification threshold timing into a shared pure policy helper; notification permissions, active-fast identity checks, deduplication, reservations and delivery remain in the existing runtime adapter.
- Preserve each target's exact start-plus-threshold due time, including the 24-hour safety boundary, and reject invalid timestamps or thresholds.
- Add deterministic tests for just-before/exact/after boundaries, zero and negative thresholds, invalid inputs and input immutability. No notification preferences, stored records or backup formats change.

## v1.21.6 — 2026-11-22

- Extract completed-fast cycle notification eligibility into a pure policy helper; notification permission, enable-time initialization, delivery deduplication and persistence remain in the existing runtime adapter.
- Preserve the strict under-24-hour completed-fast boundary, the exact 24-hour cycle due time, and the rule that cycles ending before notifications were enabled do not trigger a reminder.
- Add deterministic regression coverage for invalid intervals, exact due/enable-time boundaries and missing enable-time initialization. No notification preferences, delivery format, stored records or backup formats change.

## v1.21.5 — 2026-11-21

- Extract latest Weight-record selection into a pure policy helper; notification scheduling continues to call the same adapter function.
- Preserve newest-valid-timestamp selection, first-record tie handling, invalid-date exclusion and the empty-history result.
- Add deterministic regression coverage. No changes to reminder cadence, notification delivery, stored records or backup formats.

## v1.21.4 — 2026-11-21

- Extract notification-detail dismissal into a pure policy helper; persistence and rendering remain in the existing notification state adapter.
- Preserve strict stable-ID matching, removal of all matching duplicate IDs, and unchanged handling of unrelated details.
- Add deterministic tests for valid and unknown IDs, duplicate IDs, invalid collections and input immutability. No notification delivery, storage-schema or user-data format changes.

## v1.21.3 — 2026-11-21

- Extract notification-detail recording and matching snooze cleanup into a pure policy helper; timestamp creation, persistence and rendering remain in the existing adapter.
- Preserve duplicate-ID replacement, allowed-screen fallback, newest-first ordering, the existing detail cap and removal of the matching snoozed entry.
- Add deterministic tests for replacement, queue cleanup, caps, screen fallback and input immutability. No notification delivery, storage-schema or user-data format changes.

## v1.21.2 — 2026-11-21

- Extract notification-detail snooze scheduling into a pure policy helper; the existing state adapter continues to handle persistence and rendering.
- Preserve supported snooze durations, fasting/weight category eligibility, duplicate-ID replacement, newest-first queue order and the existing queue limit.
- Add deterministic tests for invalid requests, due-time calculation, queue ordering, replacement and input immutability. No notification delivery, preference, backup or user-data format changes.

## v1.21.1 — 2026-11-21

- Extract dotted-version comparison into a pure policy helper used by the update workflow.
- Preserve existing numeric component ordering, including multi-digit components and equality when trailing components are omitted.
- Add deterministic regression coverage. No update lifecycle, deployment validation, storage or user-data behavior changes.

## v1.21.0 — 2026-11-21

- Add a post-start **Extend non-fasting period** action for the first 30 minutes after starting or scheduling a fast, with 5, 10, 15 and 30-minute choices.
- Move the fasting start forward by the selected duration while preserving the chosen fasting target and original creation timestamp; if the revised start is in the future, convert it into a scheduled start and activate it automatically at the new time.
- Add English, Bulgarian and Spanish translations, accessible dialog controls, cancellation for a delayed start, and deterministic policy/browser-structure regression coverage.
- Existing records, backup format and fasting target duration are unchanged.

## v1.20.41 — 2026-11-21

- Extract notification snooze-category classification into a pure policy helper, preserving the existing mapping of weigh-in reminders to weight and target/safety/cycle reminders to fasting.
- Add deterministic coverage for supported, unsupported, missing and malformed notification kinds.
- No changes to snooze durations, notification delivery, persisted preferences, runtime state or user data.

## v1.20.40 — 2026-11-21

- Extract notification preference normalization into a pure policy helper, preserving strict boolean defaults, daily/weekly cadence selection and the established snooze-duration allowlist.
- Add deterministic coverage for malformed input, defaults, every supported snooze duration, invalid values and input immutability.
- No changes to notification delivery, stored preference keys, runtime state, or user data.

## v1.20.39 — 2026-11-21

- Move online/offline, service-worker, storage, visibility, page lifecycle and resize listeners into a dedicated application lifecycle module.
- Move recurring fasting timer, notification, backup-status and startup scheduling tasks into the same module, preserving their execution order after initial UI setup.
- Add app-shell boundary regression coverage. No changes to persistence, timer calculations, notification rules, backup formats or user data.

## v1.20.38 — 2026-11-21

- Extract Weight chart point-spacing and visible-window calculations into pure policies shared by rendering and navigation.
- Preserve the existing 30-point spacing threshold, 10–22 px dense-series spacing bounds, 16 px chart inset and two-point render overscan.
- Add deterministic coverage across mobile/desktop widths, short and lifetime-sized histories, scroll positions and empty inputs. No chart data, stored records or backup changes.

## v1.20.37 — 2026-11-21

- Extract import-preview date-range calculation into a pure policy helper; retain date parsing and preview orchestration in the existing import adapter.
- Preserve inclusion of live and deleted fasting start/end timestamps plus live and deleted weight timestamps, ignoring invalid dates and returning the earliest/latest valid instants.
- Add deterministic coverage for mixed record collections, invalid and empty inputs, chronological bounds and input immutability. No import merge rules, persisted data or backup format changes.

## v1.20.36 — 2026-11-21

- Extract external-backup manifest record-count validation into a pure policy helper; envelope checksum verification and import handling remain in the existing adapter.
- Preserve active-fast presence checks, all four live/deleted fasting and weight collection counts, numeric-string compatibility and tolerance of unrelated manifest fields.
- Add deterministic tests for every count boundary, missing/null collections, invalid envelopes and input immutability. No backup format, persisted-data or restore behavior changes.

## v1.20.35 — 2026-11-21

- Extract fasting and weight external-backup category signature construction into a pure helper; retain stable serialization and SHA-256-independent FNV signature generation in the existing adapter.
- Preserve order-independent record identity and category isolation: fasting records, deleted fasts and active-fast state affect only the fasting signature; weight and deleted-weight records affect only the weight signature.
- Add deterministic tests for reordered collections, category-specific changes, active-fast metadata, empty inputs and input immutability. No backup format or persisted-data changes.

## v1.20.34 — 2026-11-20

- Extract imported fasting/weight dataset deduplication and conflict detection into a pure merge-policy helper; retain preview date-range calculation and import UI orchestration in the existing adapter.
- Preserve same-ID content checks, fingerprint duplicate suppression, deleted/live exclusivity, fasting-interval overlap rejection and active-fast conflict handling.
- Add deterministic coverage for all four record collections, duplicate counts, conflict boundaries, active-fast adoption and input immutability. No backup format or persisted-data changes.

## v1.20.33 — 2026-11-20

- Extract browser storage-pressure classification into a pure policy helper; keep storage estimation and user confirmation in the existing adapter.
- Preserve the inclusive 80% quota warning and the below-50 MiB free-space warning, including unavailable/invalid estimate handling.
- Add deterministic boundary tests for quota ratio, free space, over-quota estimates and input immutability. No storage, backup or persisted-data changes.

## v1.20.32 — 2026-11-20


- Extract due snoozed-notification restoration selection and restored-detail construction into a pure policy helper; notification delivery and persistence remain in the existing adapter.
- Preserve due/future filtering, invalid-entry removal, active-ID duplicate suppression, newest-first restoration order, screen fallback, parameter handling and the configured detail cap.
- Add deterministic tests for due boundaries, future and invalid snoozes, duplicate IDs, ordering, limits and input immutability. No notification storage format, scheduling rules or fasting/weight data changes.

## v1.20.31 — 2026-11-20

- Extract persisted in-app notification-detail normalization into a pure helper with explicit time, date-validation, screen, retention and item-limit inputs.
- Preserve 30-day retention boundary, duplicate-ID handling, 240-character ID and 40-character kind limits, fallback screen, parameter sanitization and item cap.
- Add deterministic regression tests for expiry, boundary timestamps, duplicate/truncated IDs, invalid entries, future timestamps and input immutability. No notification scheduling, stored format or UI changes.

## v1.20.30 — 2026-11-20

- Extract consecutive Weight-week streak counting into a pure policy helper; keep time-zone-aware current-week resolution in the gamification caller.
- Preserve the current-week preference, previous-week grace rule, consecutive-week count and empty-history result.
- Add deterministic coverage for current/previous week starts, gaps, duplicate measurements and invalid inputs. No UI, stored data or gamification scoring changes.

## v1.20.29 — 2026-11-20

- Extract the neutral 24-hour cycle countdown eligibility and timing calculation into a pure policy helper.
- Preserve active/scheduled-fast suppression, the strict under-24-hour duration boundary, the original start-plus-24-hours target and second-accurate remaining time.
- Add deterministic regression coverage for invalid intervals, boundary instants and active/scheduled states; no UI, persisted data or fasting-record changes.

## v1.20.28 — 2026-11-20

- Extract external JSON backup freshness classification into a pure policy helper, keeping date parsing, dataset signatures and pending-category calculations in the backup adapter.
- Preserve current, stale, aged, never-exported and empty states, final-record deletion invalidation, and legacy revision/timestamp fallbacks.
- Add isolated regression coverage for state transitions and the one-second legacy timestamp tolerance; no persisted data or backup format changes.

## v1.20.27 — 2026-11-20

- Optimize rolling Weight averages with a single-pass sliding window and monotonic minimum/maximum queues instead of rescanning every measurement in each daily window.
- Use compensated running-sum updates to retain numerical stability while preserving the existing 7/30/90/180/365-day windows, inclusive date ranges, extrema and measurement references.
- Add direct-window oracle coverage for all rolling periods, duplicate same-day measurements, shuffled input and a 20,000-measurement lifetime dataset.
- No interface, stored data, record-schema or backup changes.

## v1.20.26 — 2026-11-20

- Extract the Statistics weekly-summary row builder into a pure, regression-tested policy helper.
- Preserve the eight-week oldest-to-newest window, seven local-calendar day lookups per week, noon-normalized anchors, totals, active-day counts and localized labels.
- Keep time-zone day resolution and caching in the Statistics caller; no UI, data, backup or PWA lifecycle changes.

## v1.20.25 — 2026-11-20

- Extract Statistics month-over-month and year-over-year comparison period selection into a pure helper.
- Preserve selected-month lookup, fallback to the latest month when the selected key is absent, and the previous-month / twelve-month-prior offsets.
- Add isolated regression coverage for selected, missing, unmatched and short/empty month lists.
- No interface, stored data, record-schema or backup changes.

## v1.20.24 — 2026-11-20

- Extract Statistics weekly-summary Monday anchoring into a pure local-calendar helper.
- Preserve local-noon normalization, Monday alignment, input immutability and existing DST-safe calendar arithmetic.
- Add focused regression coverage for weekday boundaries, month transitions, DST dates and invalid input.
- Restore the original v1.20.22 localized changelog text; no interface, stored data, record-schema or backup changes.

## v1.20.23 — 2026-11-20

- Extract Statistics Trend and Cumulative chart marker-density selection into a pure helper.
- Preserve the 31-point full-marker threshold and range-specific minimum spacing (15/18/22/28 px), including narrow-plot minimum slot handling.
- Add isolated regression coverage for point counts, plot widths, range policies and invalid inputs.
- No interface, stored data, record-schema or backup changes.

## v1.20.22 — 2026-11-20

- Extract the shared nearest-day hit-testing policy for the Statistics Trend and Cumulative charts into a pure helper.
- Preserve the existing 12 px horizontal and 24 px vertical plot-boundary tolerances and first-point tie resolution.
- Add isolated regression coverage for plot-boundary inclusion, nearest-day selection, stable tie resolution, and empty/missing inputs.
- No interface, stored data, record-schema or backup changes.

## v1.20.21 — 2026-11-20

- Extract Weight chart nearest-point selection, horizontal selection tolerance and pointer-tap movement/scroll thresholds into pure policy functions.
- Preserve the existing 28 px hit radius, dynamic horizontal tolerance, first-point tie resolution and 10 px/8 px pointer activation thresholds.
- Add isolated regression coverage for hit boundaries, tie handling, empty inputs and pointer movement/scroll limits.
- No interface, stored data, record-schema or backup changes.

## v1.20.20 — 2026-11-20

- Extract Timeline canvas hit-testing into a pure policy helper.
- Preserve horizontal day-cell tolerance, date-strip selection, vertical clock inversion, segment-boundary handling and the upper-edge clamp against each calendar day's actual duration.
- Add focused regression coverage for hit boundaries, empty inputs and 23-hour/25-hour DST days.
- No interface, stored data, record-schema or backup changes.

## v1.20.19 — 2026-11-20

- Extract cross-midnight chart fast/gap continuation-key assignment into a pure policy helper.
- Preserve source-boundary keys for fasting segments, gap grouping across adjacent days, the one-second continuity threshold and fast-interruption behaviour.
- Add isolated regression coverage for midnight continuity, interrupted gaps, repeated fast segments and input immutability.
- No interface, stored data, record-schema or backup changes.

## v1.20.18 — 2026-11-20

- Extract clock-change duration formatting and day-length/UTC-offset selection into a pure calendar presentation helper.
- Preserve existing labels, signs, minute rounding and the ordinary 24-hour-day fast path.
- Add focused regression coverage for positive and negative DST changes, non-hour transitions and offset selection.
- No interface, stored data, record-schema or backup changes.

## v1.20.17 — 2026-11-20

- Extract calendar-day display-duration policy into a pure helper.
- Preserve the one-second completion tolerance and use each local day's actual duration, including 23-hour and 25-hour DST days; current days remain elapsed-only.
- Add focused regression coverage for DST day lengths, completed-day tolerance, current days and invalid boundaries.
- No interface, stored data, record-schema or backup changes.

## v1.20.16 — 2026-11-20

- Extract time-zone calendar-day fasting totals into a pure aggregation helper with injected day-key and day-boundary functions.
- Preserve range clipping, per-interval day counts, 10,000-iteration safety guard and cache ownership in the statistics caller.
- Add focused regression coverage for multi-day splits, overlapping intervals, bounded ranges and invalid inputs.
- No interface, stored data, record-schema or backup changes.

## v1.20.15 — 2026-11-20

- Extract completed and active fasting-interval construction into a pure helper with explicit records, active-fast values, range bounds, current-time input and goal-sanitization dependency.
- Preserve chronological ordering, overlap filtering, source timestamps, active-interval semantics and goal fallback behaviour.
- Add focused regression coverage for range boundaries, malformed records, active intervals, invalid current time and input immutability.
- No interface, stored data, record-schema or backup changes.

## v1.20.14 — 2026-11-20

- Extract one-record-per-entry daily Weight chart bucket construction into a pure helper.
- Preserve bucket keys, values, record references and ordering; add focused regression coverage for empty and invalid inputs and input immutability.
- No interface, stored data, record-schema or backup changes.

## v1.20.13 — 2026-11-19

- Extract Weight History range selection (recent seven, all, and date-cutoff ranges) into a pure helper.
- Preserve the seven-record fallback for unsupported or invalid cutoffs, and retain date parsing/invalid-record filtering for cutoff ranges.
- Add focused regression coverage for range boundaries, fallback behaviour, malformed records and input immutability.
- No interface, stored data, record-schema or backup changes.

## v1.20.12 — 2026-11-19

- Extract Weight History month/half-year/year cutoff calculation into a pure helper with an explicit current-date input.
- Preserve local-calendar semantics and month-end/leap-day clamping; add focused regression coverage for year rollover and input immutability.
- No interface, stored data, record-schema or backup changes.

## v1.20.11 — 2026-11-19

- Extract Weight period date-range label formatting into a pure helper with an explicit locale input.
- Preserve the existing locale-sensitive date style and en-dash range separator.
- Add regression coverage for locale-specific output, same-day ranges and invalid dates.
- Update the documented source-fragment count; no interface, stored data, record-schema or backup changes.

## v1.20.10 — 2026-11-19

- Extract the active-record lifetime Weight maximum into a pure helper, keeping invalid, non-finite and non-positive values out of the result.
- Add focused regression coverage for numeric strings, tied maxima, invalid values, empty input and input immutability.
- Preserve the existing lifetime-high display and active-record semantics; no interface, storage, record-schema or backup changes.

## v1.20.9 — 2026-11-19

- Extract Weight-record calendar-day resolution into a pure helper with an injected time-zone-aware date resolver.
- Preserve valid stored calendar days and existing record-time-zone/application-time-zone fallback precedence.
- Add isolated regression coverage for stored values, malformed values, time-zone fallback and missing dependencies.
- Preserve Weight chart grouping and saved records; no interface, storage, record-schema or backup changes.

## v1.20.8 — 2026-11-19

- Extract Weight chart bucket long, short and selected-point callout label formatting into a pure helper with injected locale, date and translation functions.
- Add isolated regression coverage for Daily, Week, Month, Quarter, Half-year, Year and rolling-window labels.
- Preserve existing localized output, time-zone handling and chart interaction; no interface, stored-data, record-schema or backup changes.

## v1.20.7 — 2026-11-19

- Extract selected Weight-period date-bound calculations into a pure helper with explicit bucket, chart-style, calendar-day and fallback inputs.
- Add regression coverage for selected and latest populated periods, Fixed and Rolling bounds, daily measurement dates and invalid-date fallback.
- Preserve existing period selection and date-range semantics; no interface, stored data, record-schema or backup changes.

## v1.20.6 — 2026-11-19

- Extract selected-period Weight summary calculations into a pure helper, covering first/latest measurements, change, average, minimum and maximum.
- Add focused regression tests for multi-entry and single-entry periods, empty/invalid input and input immutability.
- Preserve the existing Weight period display and record ordering; no interface, storage, record-schema or backup changes.

## v1.20.5 — 2026-11-19

- Extract trailing rolling-average Weight series construction into a pure helper with explicit calendar-day, bucket-key, window-length and current-day inputs.
- Preserve daily sampling, trailing-window inclusion, real-measurement counts, extrema and calendar-period context; return an empty series safely when no valid measurements exist.
- Add isolated regression coverage for continuity across days without weigh-ins, window expiry, current-day continuation, empty/invalid input and input immutability.
- Preserve the existing chart output shape and saved data; no interface, storage, record-schema or backup changes.

## v1.20.4 — 2026-11-19

- Extract calendar-bucket aggregation into a pure helper with explicit calendar-day and bucket-key resolvers.
- Add isolated tests for bucket grouping, counts, averages, extrema, chronological first/latest records, invalid keys and input immutability.
- Preserve the existing Weight analytics wrapper and output shape; no interface, storage, record-schema or backup changes.

## v1.20.3 — 2026-11-19

- Extract inclusive binary-search filtering of chronologically sorted weight records into a pure helper with explicit date bounds.
- Add isolated regression coverage for exact start/end boundaries, single-instant ranges, empty and invalid ranges, and input immutability.
- Preserve the existing Weight period API and sorted-record semantics; no user-interface, storage, record schema, or backup changes.

## v1.20.2 — 2026-11-19

- Extract deterministic weight-period calendar calculations into a dedicated source fragment with no application-state or DOM dependencies.
- Add isolated regression tests for calendar-month clamping, leap years, week/month/quarter/half-year/year bucket boundaries, and rolling-window lengths.
- Preserve existing function names and calling behaviour; no fasting/weight record schema, storage, backup, or user-interface changes.

## v1.20.1 — 2026-11-19

- Separate the selected-period highest weight from the all-time highest active measurement.
- Keep the all-time maximum independent of chart selection, horizontal scrolling and period navigation.
- Exclude soft-deleted measurements from the lifetime maximum, consistent with chart and statistics behaviour.
- Localize both labels in English, Bulgarian and Spanish; add regression coverage for scrolling, period changes and deleted records.

## v1.20.0 — 2026-11-18

- Add a non-fasting period timer that starts from the saved end time of the latest completed fast and counts upward in real time.
- Derive the timer from existing fasting records, so it persists across reloads without adding a separate timer state or changing stored data.
- Hide it automatically while a fast is active; keep it available during a future scheduled start and resume correctly after returning to the app.
- Localize the title, accessible timer label, start timestamp and neutral explanatory text in English, Bulgarian and Spanish.

## v1.19.2 — 2026-11-17

- Reverse the Timeline's vertical clock axis so 00:00 is at the bottom and 23:59 is at the top.
- Reverse fasting/non-fasting segment placement and touch hit-testing together, preserving correct time selection and detail display.
- Keep date/month labels and horizontal history navigation unchanged; add orientation and interaction regression coverage.

## v1.19.1 — 2026-11-16

- Add minute-level Edit fast start presets (1, 2, 5, 10, 15, 20, 30 and 45 minutes ago), grouped separately from hour presets.
- Retain direct date/time editing and the existing hour presets; selecting a preset updates the draft only and does not save the fast.
- Synchronize preset selection state with the start-time field and localize the new labels and accessible group names in English, Bulgarian and Spanish.
- Extend regression checks for all minute/hour presets, bindings and locale coverage.

## v1.19.0 — 2026-11-16

- Consolidate active-fast start-time and target editing into the single Edit fast workflow; remove the duplicate Change target control.
- Add quick elapsed-start presets (30 minutes, 1, 2, 3, 4, 6, 8 and 12 hours ago) alongside direct date/time editing.
- Add quick target-duration presets from 12 to 120 hours alongside direct numeric editing.
- Apply preset selections only when Save changes is confirmed; validate future starts, overlaps and the 120-hour limit, and recalculate fasting progress and the derived non-fasting remainder.
- Localize the controls in English, Bulgarian and Spanish.

## v1.18.4 — 2026-11-16

- Increase the text-size percentage input height and tune its line-height/padding so values remain fully visible through the 150% app text-size setting.
- Add a regression assertion for the percentage field's sizing and accessible label.

## v1.18.3 — 2026-11-16

- Restore distinct actions: Edit fast corrects an active fast; Timing options schedules a future start or records a retrospective start only while idle.
- Hide Timing options during active or scheduled fasting and keep Edit fast exclusive to active fasting.
- Add regression checks for the separate workflows and their state-dependent visibility.

## v1.18.2 — 2026-11-15

- Make Timing options actionable during an active fast by opening the existing Edit fast dialog, allowing correction of the start time and target.
- Add a regression assertion ensuring active-fast Timing options route to Edit fast.
- Stabilize the Timeline selection-persistence test fixture and align its assertion with the displayed detail label.

## v1.18.1 — 2026-11-15

- Fix the Timing options control on touch devices by binding it through the app's responsive action handler.
- Reflow the Text size controls on narrow screens so the Reset button remains fully visible.
- Add a regression assertion to prevent the control from reverting to a click-only binding.

## v1.18.0 — 2026-11-15

- Add fast-start timing choices: start immediately, schedule a start after a selected number of minutes/hours, or record a fast that began earlier.
- Scheduled starts persist across app restarts and activate at the selected timestamp; users can cancel before activation.
- Add an active-fast editor to correct start date/time and target duration, with future-time and overlap validation and confirmation.
- Recalculate elapsed progress, completion and the derived non-fasting remainder from the corrected fast duration.
- Localize the new controls in English, Bulgarian and Spanish; add regression assertions.


## v1.17.107 — 2026-11-15

- Tighten the text-size setting layout to reduce unnecessary vertical space.
- Add accessible 5% decrease/increase buttons and direct percentage entry for precise touch-friendly adjustments, including VoiceOver-friendly controls.
- Add a live, representative preview that follows the selected app text scale; localize it in English, Bulgarian and Spanish.

## v1.17.106 — 2026-11-15

- Add a persistent, live in-app text-size slider (80–150%) with reset to 100%, independent of iOS/Android system Dynamic Type or font-size preferences.
- Apply the app's typography scale consistently, remove the iOS system-body-font override, and keep the selected scale across reloads and app updates.
- Add English, Bulgarian and Spanish labels/help text.

## v1.17.105 — 2026-11-14

- Show pending external JSON backup changes by category: fasting history and/or weight measurements.
- Persist category-specific baseline signatures at confirmed external JSON exports; update the compact fasting backup indicator and Settings backup status immediately when tracked data changes.
- Keep category detail accurate for active-fast changes, completed fasting records, edits/deletions, weight measurements and weight edits/deletions.
- Preserve internal recovery snapshots as distinct from external JSON backups; legacy backups remain compatible and show a general pending state until a new export establishes category baselines.
- Add regression assertions for fasting-only and weight-only pending changes.

## v1.17.104 — 2026-11-13

- Show the complete inclusive start and end dates for each Weight rolling-average window, rather than only its ending date.
- Keep the measurement count explicitly tied to that exact date range; distinguish it from the separate calendar-period average.
- Localize the rolling-window label in English, Bulgarian and Spanish.
- Add browser regression coverage for seven consecutive daily weigh-ins and verify the selected 7-day window reports all seven measurements and the correct dates.

## v1.17.103 — 2026-11-13

- Add consistent internal padding and an inset card surface to the Weight primary chart callout, including “7-day rolling average” and its value, so the text no longer touches the callout edges.
- Preserve rolling-average calculations, selected-period subtitle badge, chart behavior, and stored weight data.
- Add regression coverage for primary callout padding.

## v1.17.102 — 2026-11-13

- Give the selected Weight period/count subtitle (for example, “November 2026 · 12 measurements”) its own dark translucent badge with a white border, rounded corners, and bold white text, clearly distinct from the blue summary panel.
- Preserve the main heading, weight value, chart callout behavior, period aggregation, and stored weight data.
- Add regression coverage for the distinct subtitle badge.

## v1.17.101 — 2026-11-13

- Prevent duplicate fasting notifications when startup, foreground-resume, timer and separate app contexts check the same due alert concurrently.
- Serialize target-reached, long-fast safety and 24-hour cycle-complete delivery with a shared lock and persisted reservation; revalidate each alert's due condition before sending.
- Add browser regression coverage that overlaps foreground checks while notification delivery is pending and verifies only one copy of each due alert.

## v1.17.100 — 2026-11-13

- Fix the actual Weight period-summary subtitle ("November 2026 · 12 measurements"), which remained muted after the previous canvas-callout-only change.
- Render the summary subtitle white, larger and bold on its blue primary background; extend regression coverage to both subtitle locations.

## v1.17.99 — 2026-11-13

- Improve Weight calendar/chart callout period/count subtitle readability with white semibold text for maximum contrast against the blue background.
- Preserve existing subtitle size and positioning; add a regression guard for the styling.

## v1.17.98 — 2026-11-13

- Improve the selected Weight calendar/chart callout subtitle contrast by using the primary readable foreground instead of muted text.
- Add a regression guard for the period/count subtitle foreground.

## v1.17.97 — 2026-11-12

- Reject unsupported backup integrity algorithm identifiers instead of silently interpreting unknown labels as SHA-256.
- Extend corruption-recovery browser coverage to verify rejection of unknown algorithms and manifest/payload count mismatches without modifying live data.

## v1.17.96 — 2026-11-12

- Keep the Rolling and Fixed periods labels inside their buttons at very large iOS Dynamic Type sizes.
- Make all five bottom-navigation destinations remain visible and accessible when Larger Text is increased, allowing labels to wrap without horizontal overflow.
- Increase bottom content clearance to accommodate the taller Dynamic Type navigation bar.
- Scale the selected Weight chart-point callout typography with iOS Dynamic Type so its period/date line remains readable.
- Place Weight statistics after the chart in the reading order, keeping the summary adjacent to the chart instead of above it.
- Add browser regression coverage for callout scaling, chart/statistics order, large-text control containment and navigation reachability.

## v1.17.95 — 2026-11-12

- Make application typography respond to iOS Larger Text / Dynamic Type by using the iOS system body text style and scalable rem-based font sizes.
- Preserve the existing default text scale and leave fasting, weight, chart calculations and stored data unchanged.
- Add automated regression coverage for scalable typography and generated app-shell consistency.

## v1.17.94 — 2026-11-12

- Improve the active navigation label contrast in the standard Light theme to meet WCAG AA for normal text.
- Extend runtime accessibility checks across standard Light/Dark themes, accessibility palettes, chart rendering, app-icon disclosure and saved appearance restoration.

## v1.17.93 — 2026-11-12

- Add end-to-end browser coverage for internal recovery snapshot creation and restoration.
- Verify active-fast metadata, completed/deleted fasts and weights including audit details, automatic pre-restore safety snapshot and persistence after reload.
- No runtime behaviour changes.

## v1.17.92 — 2026-11-12

- Add a real-browser service-worker lifecycle regression that installs a release, stages two subsequent releases, and verifies both Update without backup and Backup & Update paths.
- Verify release cache integrity/completeness, startup confirmation and preservation of active-fast metadata across reloads.
- No runtime behaviour changes.

## v1.17.91 — 2026-11-12

- Extend browser accessibility regression coverage to measure actual computed text/background contrast for primary, stop, secondary and destructive-action buttons across all accessibility palettes.
- Verify active/inactive navigation labels and icons, grayscale icon treatment, and the App icons & installation title/subtitle in every accessibility palette.
- No runtime behaviour changes.

## v1.17.90 — 2026-11-12

- Add end-to-end browser regression coverage for creating a named internal recovery snapshot and restoring it through the snapshot preview workflow.
- Verify restoration of active-fast metadata, completed fasting records, deleted-record audit metadata, active/deleted weight measurements and the pre-restore safety snapshot.
- No runtime behaviour changes.

## v1.17.89 — 2026-11-12

- Add end-to-end browser coverage for selecting visible Weight History measurements and checking live selection counts and action states.
- Verify that date-filter and history-range changes clear stale selections.
- Verify bulk deletion moves selected measurements to Recently Deleted and bulk restoration returns all records without data loss.
- No runtime behaviour changes.

## v1.17.88 — 2026-11-12

- Make the Fasting Patterns → Goals → Months comparison follow the selected month column instead of always showing the latest month.
- Calculate month-over-month and year-over-year baselines relative to the selected month, including older months across the available history.
- Add browser regression coverage for changing between month columns and verifying the comparison label and figures refresh.

## v1.17.87 — 2026-11-12

- Restore Rolling weight-chart points through the current local day while real measurements remain inside the selected trailing window.
- Stop extending the series when all real measurements have aged out of that window; do not fabricate measurements or alter raw weight history.
- Add browser regression coverage for current-day continuity and exact trailing-window expiry across all Rolling periods.

## v1.17.86 — 2026-11-12

- Add regression coverage ensuring date filters reset Weight History to the newest seven entries.
- Verify the live measurement count, More control and range selector remain synchronized after filtering.
- No runtime behaviour changes.

## v1.17.85 — 2026-11-12

- Extend Rolling weight-chart averages through the current local day while the trailing window still contains actual measurements.
- Continue calculating averages exclusively from real measurements in each trailing window; do not fabricate measurements.
- Preserve Daily and Fixed chart behaviour.

## v1.17.84 — 2026-11-11

- Clarify Rolling weight-chart data rows by showing the trailing-window average and exact measurement count without empty calendar comparisons.
- Show the calendar-period average only when that calendar period contains measurements.
- Remove empty-calendar messages from selected Rolling point details and clarify daily rolling chart guidance in English, Bulgarian and Spanish.

## v1.17.83 — 2026-11-11

- Sample Rolling weight charts once per calendar day between the first and latest measurement, filling gaps between weigh-ins.
- Calculate each daily average only from real measurements inside its trailing window; omit days with no measurements in-window.
- Preserve Daily and Fixed chart semantics.

## v1.17.82 — 2026-11-11

- Separate Rolling and Fixed weight-chart point details so each mode describes the calculation actually shown.
- Present the average as a clear heading and value, followed by the ending date/period and exact measurement count.
- In Rolling mode, show the trailing-window average and the matching calendar-period average as distinct summaries; in Fixed mode, show only the calendar-period average.
- Remove the misleading “0-day rolling average” and empty calendar-summary output from Fixed mode; clarify chart guidance in English, Bulgarian and Spanish.
- Extend browser regression coverage for both Rolling and Fixed point details.

## v1.17.81 — 2026-11-11

- Unify Fasting and Weight history navigation: show the seven newest entries by default and provide matching 1-month, 6-month, 1-year and all-history ranges.
- Add a live “Last N fasts” / “Last N measurements” count that reflects the exact number of entries currently displayed.
- Keep the compact More / Last 7 controls, existing filters and visible-record bulk selection aligned across both histories.
- Add English, Bulgarian and Spanish translations and browser regression coverage for both lists.

## v1.17.80 — 2026-11-11

- Add clearly visible Rolling / Fixed periods controls to the Weight trend card. Rolling uses trailing averages; Fixed uses calendar-aligned weekly, monthly, quarterly, half-year and yearly buckets.
- Persist the selected chart mode across app launches.
- Change the default weigh-in reminder snooze from 1 day to 1 hour; the fasting reminder default remains 1 hour.
- Add English, Bulgarian and Spanish labels and regression coverage for mode selection and the reminder default.
- Limit the Weight history list to the seven newest measurements by default; add a compact Older/More control with 1-month, 6-month, 1-year and all-history ranges, preserving existing filters and bulk-selection behaviour.

## v1.17.79 — 2026-11-11

- Make the Weight period date range, measurement count and summary metrics follow the selected chart date, including older/newer navigation and chart scrolling, rather than remaining anchored to the current date.
- Keep each chart mode's summary window aligned with its plotted rolling window: 30, 7, 30, 90, 180 or 365 calendar days.
- Add reminder snoozing for weigh-in and fasting target/safety/cycle notices, with selectable delays from 15 minutes to 7 days and a scheduled return to the in-app notification stack.
- Add independent Settings defaults for weight and fasting reminders. Defaults: 1 day for weigh-in reminders and 1 hour for fasting reminders.
- Restore due snoozed reminders while the app is active or when it is reopened; send a device notification too when notification permission is available.
- Add English, Bulgarian and Spanish strings and regression coverage for selected-date summaries and reminder snooze persistence/reappearance.

## v1.17.78 — 2026-11-11

- Prevent duplicate weigh-in notifications when startup, foreground-resume and periodic maintenance checks overlap.
- Coordinate weigh-in delivery across same-origin app contexts with the Web Locks API where available; reserve the reminder token before asynchronous delivery and use an expiring persisted reservation as a fallback.
- Release the reservation after failed delivery so the reminder can be retried; retain the existing stable notification tag and successful-delivery token.
- Extend browser regression coverage to fire repeated foreground checks and verify that only one device reminder is emitted.

## v1.17.77 — 2026-11-11

- Keep the green current external JSON backup indicator visible instead of hiding it after the seven-second confirmation period.
- Show the explicit no-changes-since-last-external-JSON-backup message alongside the backup timestamp.
- Render the visible indicator and Settings backup timestamps in the device timezone, even when the app uses a separately selected timezone.
- Keep the indicator hidden when there is no fasting or weight data; retain stale, never-backed-up and aged states.
- Extend browser regression coverage for persistent visibility, status wording and UTC-versus-Europe/Sofia device-time rendering.

## v1.17.76 — 2026-11-11

- Moved the Daily/Week/Month/Quarter/6 months/Year selector into the Weight trend card, directly above the chart it controls; period summary metrics continue to follow the same selection.
- Replaced the horizontally scrolling selector with a responsive grid: six options across on wider screens and three columns across two rows on narrow screens, keeping every period visible without horizontal scrolling.
- Clarified the accessibility label in English, Bulgarian and Spanish and added a browser regression for selector placement, responsive layout, visibility and selection state.

## v1.17.75 — 2026-11-11

- Increased the visual separation between the general colour-vision palette and the Protanopia palette: cool-blue surfaces/navy accents versus warm-golden surfaces/violet accents, with distinct status colours and maintained WCAG text contrast.
- Clarified the palette-purpose hints in English, Bulgarian and Spanish.
- Added a browser regression that switches palettes live in Settings and verifies the applied theme, surface/accent/status tokens and localized hint.

## v1.17.74 — 2026-11-11

- Replaced sparse weekly-through-yearly calendar-bucket chart points with trailing rolling averages over 7, 30, 90, 180 and 365 days, sampled only on dates with actual weight measurements.
- Kept calendar-period averages and measurement counts visible alongside each rolling value in point details and chart data; explicitly label the rolling window and never estimate missing-day measurements.
- Preserved raw daily measurements, target-weight reference, selectable points, horizontal history navigation and Older/Newer endpoint behaviour; added regression coverage for rolling-window calculations and calendar summaries.

## v1.17.73 — 2026-11-11

- Restored the selected Timeline chart detail whenever Statistics is revisited after another screen, without forcing a full chart redraw.
- Added a browser regression that selects a real Timeline segment and verifies its selection and exact detail survive Statistics → Weight → Statistics.

## v1.17.72 — 2026-11-10

- Fixed Timing chart click-fallback deduplication by tracking recent pointer activation per canvas, preventing one chart's pointer event from suppressing a click on another chart and allowing the first click after load.
- Added browser-level regression coverage for Duration Bars pointer selection and Start-time Bars click-only fallback, including detail-panel updates.

## v1.17.71 — 2026-11-10

- Extracted screen activation, render scheduling, preference refresh, document return navigation, keyboard navigation, and goal-change orchestration into a dedicated ordered JavaScript fragment.
- Preserved the existing shared application scope and event wiring; added source-ownership regression assertions.

## v1.17.70 — 2026-11-10

- Extracted import date-range calculation, stable record comparison, ID/fingerprint duplicate detection, and conflict-safe import merge validation into a dedicated ordered JavaScript fragment.
- Preserved import preview and replace/merge behavior; added source-ownership regression assertions.

## v1.17.69 — 2026-11-10

- Extracted storage-protection status formatting, capability querying, persistence refresh, emergency-boot repair, and final service-worker registration/update orchestration into a dedicated ordered JavaScript fragment.
- Preserved the original startup execution order and shared lexical scope; added source-ownership regression assertions.

## v1.17.68 — 2026-11-10

- Extracted app-update availability checks, version comparison, update-status persistence, service-worker refresh, and installation workflows into a dedicated ordered JavaScript fragment.
- Kept backup and recovery responsibilities in their existing module; expanded source-ownership tests to prevent update workflow functions from drifting back into it.

## v1.17.67 — 2026-11-10

- Restored reliable click selection for Timing duration and start-time bars with a deduplicated completed-click fallback alongside pointer selection.
- Added regression assertions for generic chart selection and the event bindings used by Duration Bars.

## v1.17.66 — 2026-11-10

- Extracted notification delivery, scheduling, permission handling, maintenance reminders, and notification settings into a dedicated ordered JavaScript fragment.
- Preserved notification deduplication, runtime-state persistence, permission safeguards, localized notification details, and existing settings interactions; expanded source-ownership regression checks.

## v1.17.65 — 2026-11-10

- Extracted duration formatting, timezone-aware calendar keys, interval aggregation, daily fasting totals, and week-boundary helpers into a dedicated ordered JavaScript fragment.
- Preserved DST-aware date boundaries, stored calendar-day totals, active-fast interval aggregation, and existing week grouping; expanded source-ownership regression checks.
- Made GitHub Pages artifact names unique per workflow attempt and added a regression test to prevent duplicate-artifact failures during deployment retries.

## v1.17.64 — 2026-11-10

- Extracted active-fast target editing, preset synchronization, validation, and long-fast notice routing into a dedicated ordered JavaScript fragment.
- Preserved target persistence, long-fast safety confirmation, active-target bounds, and existing timer behavior; expanded source-ownership regression checks.

## v1.17.63 — 2026-11-10

- Extracted backdated-fast creation, overlap detection, conflict resolution, and modal handling into a dedicated ordered JavaScript fragment.
- Preserved the existing validation, overlap safeguards, conflict edit/delete confirmation, rollback-on-save-failure, and fast-start behavior; expanded source-ownership regression checks.

## v1.17.62 — 2026-11-10

- Extracted legacy data normalization, compatibility migration, and imported-data validation into a dedicated ordered JavaScript fragment.
- Preserved existing data-version handling, record/weight validation, duplicate and overlap checks, recovery compatibility, and import safeguards; expanded source-ownership regression checks.

## v1.17.61 — 2026-11-10

- Extracted notification preference normalization, runtime-state persistence, notification-detail history, and detail rendering into a dedicated ordered JavaScript fragment.
- Preserved notification settings, TTL/duplicate filtering, localized detail content, and add-weight/dismiss actions; expanded source-ownership regression checks.

## v1.17.60 — 2026-11-10

- Extracted backup freshness/status, integrity-envelope creation and verification, JSON/CSV export, and share/download workflows into a dedicated ordered JavaScript fragment.
- Kept update/deployment checks, service-worker repair, diagnostics, recovery, and restore workflows in the update/recovery fragment; expanded source-ownership regression checks.

## v1.17.59 — 2026-11-10

- Extracted app-version transition, migration outcome, last-known-good release, and deployment-history metadata helpers into a dedicated ordered JavaScript fragment.
- Preserved migration metadata keys, update success/failure handling, deployment-history limits, and timestamps; expanded source-atomization regression assertions.

## v1.17.58 — 2026-11-10

- Extracted fasting-history filtering, CSV export, bulk actions, deletion audit, restore/purge operations, and history rendering into a dedicated ordered JavaScript fragment.
- Preserved history filtering, reversible deletion, audit records, and rendering behavior; expanded source-atomization assertions.

## v1.17.57 — 2026-11-10

- Extracted recovery snapshot retention, coverage, tiering, and rolling-snapshot lifecycle into a dedicated ordered JavaScript fragment.
- Preserved snapshot retention tiers, atomic IndexedDB persistence, quota handling, and recovery behavior; expanded source-ownership regression checks.

## v1.17.56 — 2026-11-09

- Extracted Settings group expansion persistence, localized search filtering, and disclosure/search event wiring into a dedicated ordered JavaScript fragment.
- Release asset manifest retained in version metadata.
- Preserved default-open groups, user disclosure preferences, search result behavior, and storage-health refresh triggers; expanded source-ownership regression checks.

## v1.17.55 — 2026-11-09

- Extracted the first-run installation/setup guide, install-target detection, setup-state persistence, step rendering, notification choices, backup status and setup completion flow into a dedicated ordered JavaScript fragment.
- Preserved setup progression, standalone-install resumption, backup/notification choices and existing settings interactions; expanded app-shell atomization checks.

## v1.17.54 — 2026-11-08

- Moved cached fasting-statistics summary calculation into the statistics data-model fragment and deferred gamification-detail scheduling/state into the gamification module.
- Kept the main statistics fragment as the view orchestrator; preserved summary caching, render-token cancellation, active-screen checks, and deferred detail rendering.

## v1.17.53 — 2026-11-08

- Extracted fasting-interval normalization, timezone-aware day summaries, and accessible statistics chart data into a dedicated ordered JavaScript fragment.
- Preserved interval boundaries, local-day grouping, DST handling, and screen-reader chart details; expanded app-shell atomization regression.

## v1.17.52 — 2026-11-08

- Moved backup-data eligibility, backup clock-skew normalization, initial backup tracking, and dataset-signature cache state into the dedicated backup/update source fragment.
- Preserved external-backup timestamps, future-clock correction, and the distinction between local change detection and proof of an external backup; expanded atomization regression.

## v1.17.51 — 2026-11-08

- Extracted weight-history management, rendering, accessible chart data, period selection, and unit/target controls into a dedicated ordered JavaScript fragment.
- Preserved soft-delete/restore/permanent-delete safeguards, filters, history rendering, unit conversion, and target validation; expanded app-shell atomization regression.

## v1.17.50 — 2026-11-08

- Extracted manual fasting-record creation and editing, audit validation, and weight-entry modal workflows into a dedicated ordered JavaScript fragment.
- Preserved validation, record identity, audit metadata, timezone-local inputs, responsive modal actions, and save/render scheduling; expanded app-shell atomization regression.

## v1.17.49 — 2026-11-08

- Extracted trend, weekly, monthly, distribution, target-success, start-pattern, and cumulative chart models, drawing routines, and pointer interactions into a dedicated ordered JavaScript fragment.
- Expanded app-shell atomization regression to verify the sixteen-fragment assembly and specialized-chart function ownership.

## v1.17.48 — 2026-11-08

- Extracted interactive fasting-chart day modeling, continuation-segment construction, and primary canvas rendering into a dedicated ordered JavaScript fragment.
- Preserved the existing chart selection, cross-midnight continuation, month boundaries, DST annotations, and scrolling behavior; expanded app-shell atomization regression.

## v1.17.47 — 2026-11-08

- Extracted calendar date modeling, daylight-saving clock-change annotations, calendar rendering, and keyboard navigation into a dedicated ordered JavaScript fragment.
- Restored the v1.17.43–v1.17.46 release-history entries in English, Bulgarian and Spanish, and added a regression check that preserves the five latest releases in every locale.
- Expanded app-shell atomization regression to verify the fourteen-fragment assembly and calendar/DST function ownership.

## v1.17.46 — 2026-11-08

- Extracted statistics visualization preferences, group navigation, mode switching, and render scheduling/orchestration into a dedicated ordered JavaScript fragment.
- Expanded app-shell atomization regression to verify the thirteen-fragment assembly and visualization-control ownership.

## v1.17.45 — 2026-11-08

- Extracted statistics range controls, history navigation, chart selection details, and record drilldown helpers into a dedicated ordered JavaScript fragment.
- Expanded app-shell atomization regression to verify the twelve-fragment assembly and statistics history/drilldown ownership.

## v1.17.44 — 2026-11-08

- Extracted weight-streak calculations, achievement definitions, and gamification summary/detail rendering into a dedicated ordered JavaScript fragment while preserving existing state, localization, and behavior.
- Expanded app-shell atomization regression to verify the eleven-fragment assembly and gamification ownership.

## v1.17.43 — 2026-11-08

- Extracted weight period date bucketing, aggregation, and analytics into a dedicated ordered JavaScript fragment while preserving existing functions and behavior.
- Expanded app-shell atomization regression to verify the ten-fragment assembly and weight analytics ownership.

## v1.17.42 — 2026-11-08

- Extracted generic statistics bar-chart rendering and selection handling into a dedicated ordered JavaScript fragment, preserving existing chart behavior and shared state.
- Expanded app-shell atomization regression to verify the generic-chart fragment.

## v1.17.41 — 2026-11-08

- Extracted weight chart drawing, point hit-testing, viewport navigation, and pointer/scroll interaction into a dedicated ordered JavaScript fragment; preserved the existing shared state and runtime behavior.
- Expanded app-shell atomization regression to verify the new weight-chart fragment.

## v1.17.40 — 2026-11-08

- Extracted Timeline hit-testing, selection details, pointer interaction and scroll-to-latest behavior into a dedicated ordered source fragment without changing the public UI or selection state.
- Expanded app-shell atomization regression checks for the new fragment and its moved interaction functions.

## v1.17.39 — 2026-11-08

- Added `js/fasting-storage-db.js` to the SHA-256-protected release shell so service updates are integrity-checked and precached with the app.
- Corrected release asset coverage for the IndexedDB extraction introduced in v1.17.38.

## v1.17.38 — 2026-11-08

- Extracted IndexedDB connection management, request wrappers, CRUD operations and atomic multi-store clearing into a dedicated storage service.
- Kept persistence policy, migration decisions, record validation, history-loss safeguards and recovery orchestration in the application layer.
- Preserved existing IndexedDB store names, schema version, transaction boundaries and stored data formats.
- Updated the browser regression harness to load the extracted service and enabled CI for this refactoring branch.

## v1.17.37 — 7 November 2026
- Extracted time-zone-aware calendar-day keys, fast UTC day keys, ISO-week start calculation, exact next-day boundaries and interval-to-day allocation into a dedicated time utility service.
- Moved localized date, date-time and time labels behind the same service while preserving the existing application interfaces.
- Added isolated regression coverage for leap-safe ISO week boundaries, UTC keys, Europe/Sofia 23-hour spring and 25-hour autumn days, multi-day allocation and localized labels.
- No IndexedDB schema, fasting/weight record format, backup format or stored user data changes.

## v1.17.36 — 7 November 2026
- Reduced the runtime of the exhaustive weight-chart regression by replacing fixed delays with state-based waits and batching Older/Newer navigation checks within the browser.
- Retained full per-step monotonic-index, selected-detail, oldest/newest endpoint, range-navigator and raw-measurement assertions; no coverage thresholds or assertions were weakened.
- No application runtime, IndexedDB schema, backup format, fasting/weight record format or stored user data changes.

## v1.17.35 — 7 November 2026
- Fixed the palette-purpose hint initialization order: the saved appearance is now applied before the selected palette's localized hint is refreshed. Language changes continue to refresh the hint.
- Extracted deterministic JSON serialization, FNV-1a-64 fallback hashing and SHA-256 checksum handling into a dedicated integrity service used by backup creation, verification and comparison.
- Separated the Statistics summary data model and monthly period aggregation from DOM rendering; added isolated tests for summary calculations, period cutoffs, serialization, Unicode, key ordering and checksum fallback.
- No IndexedDB schema, fasting/weight record format, backup format or stored user data changes.

## v1.17.34 — 7 November 2026
- Moved the browser storage-persistence capability query into the dedicated platform diagnostics module, keeping the Settings interface as a thin caller.
- Added isolated tests for unsupported storage APIs, persistence requests, already-persistent storage, quota estimates and error handling.
- No fasting, weight, backup, IndexedDB schema or stored-data changes.

## v1.17.33 — 7 November 2026
- Atomized the app-shell source into six ordered JavaScript domain fragments and a separate stylesheet, with a reproducible build step that preserves the existing single-script runtime and lexical scope.
- Added CI verification to detect generated app-shell drift before release.
- No fasting, weight, backup, storage-schema or runtime interaction behaviour was changed.

## v1.17.32 — 7 November 2026
- Redesigned all four colour-vision-friendly palettes as distinct systems: Okabe–Ito-inspired blue/green/vermilion, protanopia-focused ivory/violet/cyan/ochre, deuteranopia-focused sea-glass/teal/blue/berry, and tritanopia-focused rose/peach/burgundy/green/rust.
- Added six pairwise CIEDE2000 (Delta E 00) comparisons across all four palettes, alongside WCAG contrast and simulated colour-vision status-separation checks.
- Added a live, localized purpose hint for each of the four palettes in Settings (English, Bulgarian and Spanish), explaining the colour-vision need each palette is intended to support.
- Retained redundant text, icon and shape cues so status is never communicated by colour alone.

## v1.17.31 — 7 November 2026
- Added the last external JSON export date and time directly to the “Backup current” status message, formatted in the device's current timezone.
- Added browser regression coverage for the status message itself and timezone changes.
- Made weekly, monthly, quarterly, half-year and yearly weight charts display every period containing measurements in a single viewport, removing empty time buckets and horizontal scrolling while preserving the actual period averages.

## v1.17.30 — 7 November 2026
- Restored the selected Timeline section's timestamp and duration details when returning to Statistics after visiting another screen; stale selections are cleared if their underlying day is no longer available.
- Disabled accidental text selection on the Weight and Statistics Older/Newer navigation buttons while preserving native button and keyboard operation.
- Added browser regression coverage for Timeline detail restoration and navigation-button text selection.
- Displayed the recorded local date and time of the last external JSON export in the backup status and Settings summary.

## v1.17.29 — 7 November 2026
- Kept keyboard focus inside a modal when every control is disabled or unavailable by moving focus to the dialog container; added a programmatically focusable fallback for initial focus and Tab/Shift+Tab handling.
- Added browser regression coverage for empty-focusable modal states.

## v1.17.28 — 7 November 2026
- Corrected nested modal keyboard handling so Escape and Tab apply to the topmost dialog, not an underlying dialog.
- Added stacked focus restoration when closing nested dialogs, improved focus containment when focus is moved outside a dialog, and included textarea/contenteditable controls in the focus cycle.
- Added regression coverage for nested-dialog Escape/Tab behaviour and focus restoration to the parent and original page control.

## v1.17.27 — 7 November 2026
- Corrected completed Calendar day totals that fall within one second of a full local day, so a full day displays 24h (or the actual 23h/25h on DST transition days) instead of 23h 59m.
- Kept the current day unrounded while a fast is ongoing; the Calendar continues to show elapsed fasting time only. Added browser regression coverage for near-midnight boundaries, consecutive full days, DST days and active current-day totals.

## v1.17.26 — 6 November 2026
- Added arrow-key navigation to the fasting calendar, including left/right day movement, up/down week movement and Home/End row navigation with one keyboard tab stop.
- Added a visible focus indicator, a labelled calendar group and polite screen-reader announcements for month changes and selected-day details.

## v1.17.25 — 6 November 2026
- Redesigned the Protanopia, Deuteranopia and Tritanopia palettes with visibly distinct background, accent and status-colour systems instead of near-identical shade variations.
- Added colour-vision-deficiency simulation checks and retained WCAG contrast requirements; success and danger states continue to use non-colour cues as well.

## v1.17.24 — 6 November 2026
- Extended full-strength keyboard-focus indicators to buttons, inputs, selectors, textareas, links, disclosure headings and keyboard-focusable chart controls across grayscale, high-contrast and colour-vision palettes.
- Added regression checks to ensure every accessibility palette applies the same visible focus treatment to all interactive control types.

## v1.17.23 — 6 November 2026
- Added separate Protanopia, Deuteranopia and Tritanopia appearance palettes, with English, Bulgarian and Spanish labels.
- Kept keyboard focus and bottom-navigation selection distinguishable through outlines, neutral labels and persistent underlines rather than colour alone.
- Added contrast, selection, import-validation and localization regression coverage. Palette choices are visual aids, not a guarantee of suitability for every individual.

## v1.17.22 — 5 November 2026
- Improved grayscale and high-contrast bottom navigation with explicit selected-tab surfaces, underlines and monochrome symbols.
- Improved app-icon selection cards and the collapsible installation heading with stronger borders, text contrast and visible keyboard focus.
- Added WCAG contrast-ratio regression checks for grayscale, high-contrast light/dark and colour-vision-friendly palettes.

## v1.17.21 — 5 November 2026
- Improved Statistics first-paint responsiveness by displaying the summary and controls before expensive chart aggregation and detailed gamification calculations begin.
- Chart rendering remains cancellable and runs after the browser has had an opportunity to paint; the full 70-year history, chart content and accessibility details remain available.

## v1.17.20 — 5 November 2026
- Completed the offline in-app release history by adding the verified v1.17.18 and v1.17.19 notes in English, Bulgarian and Spanish.
- Added a regression check that keeps the newest in-app changelog entry aligned with the release metadata in all three languages.

## v1.17.19 — 5 November 2026
- Reduced Statistics timeline rendering cost by caching ordinary local-day boundaries and reusing consecutive day boundaries; exact-search fallback remains for DST and unusual midnight transitions.
- Added a 2,000-record browser performance regression to the required CI workflow.

## v1.17.18 — 5 November 2026
- Fixed data-integrity verification to read the authoritative IndexedDB record-store snapshot instead of an obsolete storage-loader function.
- Added regression coverage for leap day, midnight crossing, spring/autumn DST, travel time zones and 72-hour fasting through backup import and integrity verification.

## v1.17.17 — 4 November 2026
- Stage each replacement release in an isolated cache and verify every shell asset with SHA-256 before changing the active release pointer.
- Retain the previous complete release until the new app completes startup and passes its startup integrity check; automatically restore the previous release on a later navigation if the new release never confirms.
- Make regression CI read-only, move generated-asset synchronization into a separate narrowly write-scoped job, and keep test sources immutable.
- Expand mandatory data-safety regression coverage. No IndexedDB schema, backup format, fasting records, weight records, or user data are changed.

## v1.17.16 — 4 November 2026
- Read settings, fasting records, deleted records, weight records and revisioned daily totals from one IndexedDB readonly transaction, preventing mixed-revision snapshots during cross-tab writes.
- Made failed IndexedDB opens retryable, allowed blocked upgrades to complete after older tabs close, and closed stale connections when a newer tab requests a database version change.
- Updated the local preference mirror only after an imported/restored dataset commits successfully to IndexedDB.
- Added a regression guard for atomic reads, connection lifecycle and restore ordering. No database schema, backup format or existing user data is changed.

## v1.17.15 — 3 November 2026
- Made external-backup freshness signatures independent of record-array order by canonicalizing fasting, deleted-fasting, weight and deleted-weight entries by ID before hashing.
- Prevents a harmless IndexedDB reload/reordering from incorrectly displaying “Backup needed”; actual additions, edits and deletions still invalidate the backup.
- Added regression assertions for order-independent signatures. No saved user data is rewritten or removed.

# Fasting Tracker changelog

## v1.17.14 — 3 November 2026
- Swapped the positions of the **Reached target** and **Longest fast** tiles in Statistics.
- Only the tile order changes; calculations, saved fasting records and all other statistics remain unchanged.


## v1.17.13 — 31 October 2026
- Restored the missing v1.17.12 release notes in the in-app changelog in English, Bulgarian and Spanish.
- Added regression checks to keep the three in-app language sections aligned with the repository release history.
- No application behavior or saved fasting, weight or backup data is changed.

## v1.17.12 — 30 October 2026
- Show the half-remaining-time continuation offer on every attempt to stop an active fast for personal reasons, including after choosing the shorter checkpoint or continuing to the original target.
- Keep health/safety and unavoidable stop reasons exempt from the continuation offer; preserve the existing active fast, target and checkpoint behavior.
- Add browser regression coverage for repeated attempts. No existing fasting, weight or backup records are changed.

## v1.17.11 — 30 October 2026
- Added a third choice to the early-stop encouragement: continue the current fast to its original target, continue for half the remaining time, or end the fast.
- Choosing the original target keeps the active fast and its original target unchanged, without creating a shorter checkpoint; the offer is not repeated for that same fast.
- Added accessible English, Bulgarian and Spanish labels and browser regression coverage. No existing fasting, weight or backup records are changed.

## v1.17.10 — 30 October 2026
- Added an **Add** action to weigh-in reminder details. It opens the weight-entry form directly and dismisses that reminder; other notification types retain their existing Dismiss-only action.
- Added accessible English, Bulgarian and Spanish labels and browser regression coverage.
- No existing fasting, weight, active-fast or backup records are changed.

## v1.17.9 — 30 October 2026
- Added concise, non-coercive fasting encouragement that shows the actual time remaining to the user's chosen target, with wording that makes continuing conditional on feeling well.
- When a user chooses to stop before the target, offers one optional shorter step equal to half the remaining time, calculated at the moment of the decision; accepting it creates a visible checkpoint without changing the original target.
- Health/safety and other unavoidable stop reasons bypass the shorter-step offer. Ending the fast remains available, and reaching the original target explicitly makes further fasting optional.
- Added English, Bulgarian and Spanish translations and regression coverage. No existing fasting, weight or backup records are changed.


## v1.17.8 — 30 October 2026
- Added Older/Newer navigation buttons and a full-history position slider to Timeline, Trend, Weeks, Months, Target Success and Cumulative Statistics views.
- Navigation follows the same oldest-to-newest direction as the Weight chart, keeps the selected value and detail panel synchronized, and disables at both history boundaries; direct chart selection remains available.
- Preserved the Calendar's existing month navigation. Category-based Duration Distribution and Start Times views remain unchanged.
- No fasting, weight, active-fast or backup records are changed.

## v1.17.7 — 30 October 2026
- Fixed initial weight-chart selection so Older starts from the newest available measurement and can step through the complete history to the oldest record; Newer returns to the newest.
- Added boundary-to-boundary regression coverage for Daily, Week, Month, Quarter, 6 months and Year views.
- No fasting, weight, active-fast or backup records are changed.

## v1.17.6 — 29 October 2026
- Older and Newer now move the selected weight pointer one measurement at a time, updating the displayed value and date.
- Manual horizontal scrolling and the full-history range slider remain available; the buttons disable at the oldest and newest measurements.
- Works across Daily, Week, Month, Quarter, 6 months and Year views without changing saved records.

## v1.17.4 — 29 October 2026
- Changed touch interaction to direct point scrubbing: dragging left selects older weight measurements, and dragging right selects newer measurements.
- Automatically keeps the selected measurement visible, so browsing long histories no longer requires separate chart scrolling.
- Retains native chart scrolling, tap selection, mouse interaction, keyboard navigation, vertical page scrolling and VoiceOver-compatible controls.
- No fasting, weight, active-fast or backup records are changed by this update.

## v1.17.3 — 29 October 2026
- Reversed horizontal chart panning so dragging left moves the chart left toward older weight records.
- Made finger movement more responsive by panning continuously instead of stepping through a limited number of values.
- The selected weight and date/period update to the measurement nearest the chart centre; vertical page scrolling, tap selection, mouse and keyboard support remain.
- No fasting, weight, active-fast or backup records are changed by this update.

## v1.17.2 — 29 October 2026
- Enabled native horizontal touch scrolling on the weight chart to navigate the complete history naturally.
- Updated the selected weight value while scrolling, using the measurement nearest the chart centre.
- Removed slow, distance-limited touch scrubbing; retained tap-to-select, mouse interaction, and keyboard navigation.
- No fasting, weight, active-fast or backup records are changed by this update.

## v1.17.1 — 29 October 2026
- Corrected finger-drag direction: moving left selects older weight records and moving right selects newer records.
- Prevented chart text from being selected during touch gestures.
- Fixed chart navigation so the complete history is reachable in Daily, Weekly, Monthly and other periods.
- No fasting, weight, active-fast or backup records are changed by this update.

## v1.17.0 — 29 October 2026
- Enabled finger-drag scrubbing across Daily, Weekly, Monthly and other weight-chart periods; the selected weight and date/time update as you move.
- Dragging can continue through older or newer measurements, with the chart keeping the selected point visible.
- Enabled left/right keyboard navigation for every weight-chart period.
- No fasting, weight, active-fast or backup records are changed by this update.

## v1.16.9 — 29 October 2026
- Fixed touch interaction in Daily weight statistics so horizontal swipes scroll through older measurements instead of being treated as chart-point scrubbing.
- Kept tap-to-select and mouse/pen drag browsing, plus left/right keyboard navigation.
- Corrected the v1.16.8 English changelog entry, which was mistakenly displayed in Bulgarian.
- No fasting, weight, active-fast or backup records are changed by this update.

## v1.16.8 — 29 October 2026
- Replaced the Calendar heatmap’s “Less” and “More” labels with numeric fasting-hour ranges on each colour swatch.
- Added drag-to-browse and left/right keyboard navigation for individual measurements in Daily weight statistics; selected points show the weight and its date/time.
- Preserved full weight history, existing aggregate periods, and all fasting, weight, active-fast, and backup records.

## v1.16.7 — 29 October 2026
- Upgraded the Patient Tortoise surprise from a static, nodding icon to a detailed layered illustration with a segmented shell, expressive face, moving legs and tail, body bounce, and a small ground-motion accent.
- Added a short coordinated walk-in animation and arrival bounce while retaining current-colour contrast, keyboard access, dismissal, and reduced-motion support.
- No fasting, weight, active-fast, or backup data changes.

# Fasting Tracker changelog

## v1.16.6 — 29 October 2026
- Restored normal folding for “App icons & installation”: the section opens by default for discoverability but can now be collapsed and reopened by the user.
- Honour saved Settings disclosure preferences; searching for an icon still opens the matching section temporarily.
- No fasting, weight, active-fast, or backup data changes.

## v1.16.3 — 29 October 2026
- Fixed a saved Settings disclosure-state collision that could keep the app-icon section closed after updating, hiding the accessible icon choices.
- Kept the blue selection border removed; the selected icon remains identified by a check mark and a subtle background.
- Added regression checks for the grayscale, high-contrast and colour-vision-friendly icon choices and their image assets.
- No fasting, weight, active-fast, or backup data changes.

## v1.16.2 — 28 October 2026
- Moved app icon selection out of General Settings into its own top-level, initially expanded section so accessible icon themes are easier to find.
- Removed the blue selection border; the selected icon is indicated by a check mark and a subtle background instead.
- No fasting, weight, active-fast, or backup data changes.


## v1.16.1 — 28 October 2026
- Removed the heavy blue outline from the app-icon section and moved it to the top of General Settings.
- Put grayscale, high-contrast, and colour-vision-friendly icon choices first in Settings and onboarding.
- Fixed favicon and iPhone/iPad Home Screen icon selection for the new accessible icon themes by pointing to their available PNG assets.
- No fasting, weight, active-fast, or backup data changes.


## v1.16.0 — 28 October 2026
- Add selectable grayscale, high-contrast, and colour-vision-friendly Home Screen icon themes.
- Make icon choices available in Settings and onboarding, with English, Bulgarian and Spanish labels.
- Add separate localized PWA manifests and integrity-covered PNG assets for all three accessible icon themes.
- Preserve existing icon choices and all fasting, weight, active-fast and backup data.


## v1.15.9 — 28 October 2026
- Improved the Patient Tortoise Easter egg with visible tap progress and a different humorous response for each of the first six taps.
- Added a more expressive reveal animation while respecting reduced-motion preferences; localized all tap messages in English, Bulgarian, and Spanish.
- No analytics, network requests, or stored tap counts. No fasting, weight, active-fast, or backup data changes.
- Made “App icons & installation” more prominent in Settings; searching for “icon” opens the matching subsection.
- No fasting, weight, active-fast, or backup data changes.


## v1.15.8 — 28 October 2026
- Added a hidden Patient Tortoise surprise after seven activations of the installed version label in Settings → Updates.
- The message is dismissible, keyboard-accessible, and respects reduced-motion preferences; no analytics or network requests are added.
- No fasting, weight, active-fast, or backup data changes.

## v1.15.7 — 28 October 2026
- Diagnostic action feedback banners now disappear automatically after 8 seconds, preventing stale messages from remaining on screen.
- A new action replaces the previous message and restarts the dismissal timer; device-check summaries clear as well.
- No fasting, weight, active-fast, or backup data changes.

## v1.15.6 — 28 October 2026
- Added visible, accessible running/success/warning/failure feedback to integrity checks, recovery snapshots, cache repair, local benchmark, device checks, and statistics/chart recalculation.
- Hardened diagnostic actions so errors restore button availability and do not silently disappear.
- No fasting, weight, active-fast, or backup data changes.


## v1.15.5 — 28 October 2026
- Improved Color-Friendly bottom navigation contrast, icon visibility, active-tab indication, and keyboard focus.
- No fasting, weight, active-fast, or backup data changes.

## v1.15.4 — 28 October 2026
- Distinguish cumulative target-fast milestones from consecutive target-fast streak achievements at 5, 25 and 50.
- Clarify cumulative versus consecutive achievement rules in English, Bulgarian and Spanish.
- Preserve the existing treatment of explicitly excused unavoidable interruptions as neutral for the streak.
- No fasting, weight, active-fast, or backup data is changed.


## v1.15.3 — 28 October 2026
- Force readable button text, backgrounds and borders across both high-contrast themes and grayscale, including widget-specific buttons.
- Keep the gamification rules, level thresholds, and purpose visible without requiring the user to expand a hidden section.
- No fasting, weight, active-fast, or backup data changes.

## v1.15.2 — 28 October 2026
- Fixed button-label contrast in both high-contrast themes, including primary and stop actions.
- Strengthened the distinction between grayscale and colour-vision-friendly palettes.
- Explained consistency XP rules, increasing level thresholds and the motivational-only purpose of gamification.
- Strip YAML front matter from published HTML during deployment.
- No fasting/weight records or backup data are changed.

## v1.15.0 — 27 October 2026
- Added grayscale, high-contrast light/dark, and colour-vision-friendly appearance palettes, with English, Bulgarian, and Spanish labels.
- Rebuild and persist derived daily fasting totals when the selected time zone changes, preventing stale prior-zone derived data from causing a false mismatch warning.
- No fasting or weight record schema changes, migrations, or deletions.

## v1.14.2 — 27 October 2026
- Fixed Changelog return navigation to use the same session-based return URL as the other documentation pages.
- Prefer browser history restoration to avoid forcing a fresh app startup when returning from Changelog.
- No fasting or weight record schema changes, migrations, or deletions.

## v1.14.1 — 27 October 2026
- Expanded the in-app and repository changelog with available historical release notes back to v1.8.0.
- Moved the Changelog link beside the installed app version in Settings → Updates.
- Changelog navigation now returns to the prior same-origin app page when possible, allowing the browser to resume the existing app instance instead of forcing a fresh load.
- No fasting or weight record schema or migration changes.


This file records user-visible changes. In the app, open **Settings → Updates → Changelog**.

## v1.14.0 — 27 October 2026
- Added a read-only, in-app changelog in English, Bulgarian, and Spanish.
- Added a repository changelog for release history.
- No fasting or weight data schema changes are intended by this feature.

## v1.13.11 — 27 October 2026
- Rebuilt stale daily fasting-total caches using an explicit cache algorithm version.
- Replaced incremental cache updates with a full rebuild from authoritative fasting records when records change.

## v1.13.10 — 27 October 2026
- Preserved all affected dates in copied daily-total integrity reports.

## v1.13.9 — 27 October 2026
- Added a Copy report action and more precise cached-versus-record mismatch details.

## v1.13.8 — 27 October 2026
- Added affected-date details to daily-total integrity diagnostics and diagnostic exports.

## v1.13.7 — 27 October 2026
- Record sanitized update-stage errors in diagnostics to distinguish release download, integrity, and staging failures.

## v1.13.6 — October 2026
- Duration formatting preserves minutes for durations of one day or longer.
- Daily Timeline, Trend, and Cumulative chart views show localized daylight-saving/time-zone change notes.

## v1.13.5 — October 2026
- Added visible daylight-saving/time-zone adjustment indicators to daily Timeline, Trend, and Cumulative views.

## v1.13.4 — October 2026
- Fixed kg/lb controls on narrow screens so the unit selector and target-weight input remain aligned.

## v1.13.3 — October 2026
- Added an accessible searchable time-zone picker and fixed the narrow-screen weight-unit layout.

## v1.13.2 — October 2026
- Expanded time-zone support and daylight-saving handling across the app.

## v1.13.1 — October 2026
- Improved the Timeline month axis.

## v1.12.2 — earlier release
- Reliable Statistics rendering: restore the selected visualization and redraw charts after layout changes.

## v1.12.1 — earlier release
- Improved Stop confirmation and prevented accidental touch-through actions.

## v1.12.0 — earlier release
- Added concise device notifications and in-app notification details.

## v1.11.9 — earlier release
- Simplified Settings with progressive disclosure.

## v1.11.7 — earlier release
- Quality update with reliability and usability refinements.

## v1.11.5 — earlier release
- Improved chart interaction and repository quality checks.

## v1.11.4 — earlier release
- Clarified single-user compatibility and local-data behavior.

## v1.11.3 — earlier release
- Fixed refresh after weight entry.

## v1.11.2 — earlier release
- Improved chart readability and visual quality.

## v1.11.1 — earlier release
- Added analytical controls and stabilization fixes.

## v1.11.0 — earlier release
- Improved reliability and fasting visualizations.

## v1.10.1 — earlier release
- Expanded quality, recovery, and history tools.

## v1.10.0 — earlier release
- Improved reliability, recovery, and data transparency.

## v1.9.2 — earlier release
- Improved notification recovery and newest-first chart data.

## v1.9.1 — earlier release
- Improved corrections to completed fasts.

## v1.9.0 — earlier release
- Introduced a more robust long-term architecture.

## v1.8.19 — earlier release
- Fixed weigh-in reminder cadence.

## v1.8.18 — earlier release
- Improved notification onboarding.

## v1.8.17 — earlier release
- Added optional device notifications.

## v1.8.16 — earlier release
- Used neutral wording for the 24-hour cycle.

## v1.8.15 — earlier release
- Added an audit trail for deleted fasts.

## v1.8.13 — earlier release
- Added continuation context to the Timeline.

## v1.8.12 — earlier release
- Improved the Timeline end-of-day label.

## v1.8.11 — earlier release
- Added fasting-target details to Statistics.

## v1.8.10 — earlier release
- Added progress sharing.

## v1.8.9 — earlier release
- Added an optional first-run setup guide.

## v1.8.8 — earlier release
- Added a daily and labelled weight timeline.

## v1.8.7 — earlier release
- Added an aggregated weight timeline.

## v1.8.6 — earlier release
- Added weight statistics.

## v1.8.5 — earlier release
- Refined stop-fast behavior and the weight chart.

## v1.8.0 — earlier release
- Introduced the performance architecture.
