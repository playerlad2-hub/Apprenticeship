# Career Hub — complete Saville and JLR practice update

Updated 9 December 2026. This is a **complete copy of the supplied website**, with an expanded Saville preparation centre and a dedicated JLR area.

## Extract and use

1. Extract the entire ZIP to a normal folder. Do not open the website from inside the ZIP.
2. Double-click `START_HERE.html`.
3. Choose **Open Saville practice**, **Open JLR preparation** or **Open full website**.

You can also open `site/saville.html` or `site/index.html` directly. Keep the scripts, stylesheet and images in their included relative locations. Use a current desktop browser with JavaScript enabled. No build step, package installation, API key or external library is needed for the new practice centre.

The new practice centre works without an internet connection. The existing website's live vacancies, sign-in, cloud account and other remote services still need their original configuration and an internet connection. Those services are not recreated by a local ZIP.

## What is included

- Five mock profiles: Swift Comprehension style, Swift Analysis style, Swift Analysis Verbal & Numerical style, Swift Technical style and a clearly labelled 21.5-minute Swift Apprentice variant. Published timings can be customised to match an invitation.
- Seven skill areas, three practice difficulty bands, and focused topic drills.
- 24 original verbal passages with 120 authored questions. Mock sections use several linked questions per passage, with independently shuffled answers.
- 16 numerical, six error-checking, six diagrammatic, four spatial, five mechanical and four abstract generator families. Values, arrangements and answer order vary by form.
- Untimed learning with hints and worked solutions; timed drills; full section-timed mocks.
- Unlimited new attempts; exact replays; retries of wrong, unanswered and hinted items.
- Practice scores, answered accuracy, completion, time per answered item, skill breakdowns, topic-specific tips, editable review notes and a trend of comparable fresh forms.
- JLR preparation: programme routes, 12 original SJT scenarios with 48 action explanations, and 24 non-scored personality-format statements in four blocks of six.
- Keyboard answer selection, responsive layouts, accessible labels and diagrams, and reduced-motion support.
- Progress export/import, all source code, documentation and offline regression checks.

## Understanding the formats

This is independent original practice, not an official Saville assessment or a copy of confidential employer questions. The published section times are sourced in `SAVILLE_SOURCES.md`. Our question counts, difficulty bands, navigation, feedback and raw percentages are practice choices; they are not psychometric norms or employer pass predictions.

There is no one degree-apprenticeship Saville format. Follow the assessment name in the invitation. The published JLR guide directs Level 6/7 apprentices to Swift Comprehension, Level 3 apprentices to Swift Apprentice and undergraduate/graduate candidates to Swift Analysis.

The Apprentice preset follows the official APAC page's 21.5-minute variant. Other official material describes shorter versions. Custom timings are available.

## Saved progress

The latest 120 aptitude attempts and JLR practice responses are saved in this browser workspace when browser storage is available. Attempts are unlimited; after 120 saved aptitude attempts, the oldest is removed from the current history. Export a backup regularly if you want to retain older sets.

Use **Progress → Export progress** before clearing browser data, changing browser or computer, renaming/moving the extracted folder, or installing a later version. File-based browser storage can depend on the local path and browser. Import merges compatible saved attempts without replacing an unfinished session. The exported file does not transfer the unfinished session.

Saville progress is separate from the existing Career Hub account cloud backup. When entered from an account workspace, the existing account-scoping script separates its local data from the guest workspace. The trainer itself does not require sign-in.

Timed sections retain their absolute deadline when you switch tabs, leave or reload; they cannot be paused. Learning sessions can be paused. Section instructions are outside the clock, and the next section starts only when you press **Start section**.

## Updating an existing hosted installation

The new practice files are all `site/saville*`. The original `site/index.html` now loads `saville-integration.js`, and `site/sw.js` has a new cache version and the new offline assets.

For an existing repository, merge the changed and new files into the matching locations. Preserve any live configuration, secrets, vacancy data or unrelated changes made since the supplied ZIP. This complete package retains the configuration files that were in the uploaded website; it is not a configuration-free patch.

Keep your existing deployment setup. Publish through your normal process if desired, then refresh the hosted site. No live deployment, account, email or external service was changed while preparing this ZIP.

## Checks included

With Node.js installed, run `node tests/check_saville.cjs` from this folder. With Python and Node.js available, run `python tests/check_release.py` for the original release checks as well. These are optional developer checks, not requirements for using the website.

See `SAVILLE_RELEASE_NOTES.md` for validation and limitations, `SAVILLE_PRACTICE_GUIDE.md` for a suggested preparation routine, and `SAVILLE_SOURCES.md` for the official source links.
