# Saville and JLR practice — release notes

## What changed

The previous four short Saville drills now lead into a complete preparation centre. The existing website and configuration are included. A dedicated navigation item and provider cards connect the new centre to Career Hub.

Five profiles use clearly attributed published section timings. Mock verbal sections group several questions around the same passage; each item has its own answer shuffle. Numerical and visual items use seeded generation, so an exact replay is reproducible while a fresh form varies the content. The bank contains 120 verbal items and 41 generated item families. Difficulty and question counts remain independent practice choices, not calibrated live-test equivalents.

Learning sessions support hints, feedback and pauses. Timed sessions use an absolute section deadline that survives navigation and reload. Submitting a section locks it, and the next section starts after its own instructions. Timed mocks suppress explanations until the result. Skipped items affect the raw practice score, while answered accuracy is shown separately.

Results include correct/all, answered accuracy, completion, time, skill breakdowns, specific coaching, topic drills and personal review notes. Exact replays and mistake retries are labelled separately from fresh forms. Trends compare matching settings and completed fresh forms.

JLR preparation includes the published programme-specific aptitude routes, 12 original four-action judgement scenarios with explained proposed ratings, and 24 unscored work-preference statements arranged in blocks of six. The judgement scale has seven points, and personality familiarisation uses nine. Text scenarios are a practice substitute for the video format described by the official guide. No official answer key or preferred personality profile is claimed.

## Validation completed

- All **12** offline Saville regression groups passed, using the actual JavaScript question banks and event handlers in a minimal DOM harness. Coverage includes all profile durations, deterministic replay, score/omission handling, mistake and hint retries, timers after reload, section locking, learning pauses, progress export/import, invalid backup rejection, calculator arithmetic and input safety, linked passage sets, JLR structure, and existing-site navigation integration.
- The original **three** release test groups passed, including JavaScript syntax, generated pages, URL handling and closed-vacancy sitemap behaviour.
- Question-bank checks exercised 13,500 core generated items and 28,800 visual items across seeded inputs and difficulty bands. These checks covered structure, unique choices, answer bounds, reproducibility and missing/invalid values.
- 10,000 stretch supplier-cost examples were independently recomputed from their displayed values; the cheapest supplier was unique and the keyed answer correct.
- 1,152 linked verbal selections were checked; independent seeds varied answer positions while preserving the passage.
- Human-style source review checked numerical and visual rules, verbal ambiguity, true/false/unknown balance, JLR claims and feedback wording. Mechanical SVGs were rasterised and inspected; one label overlap was fixed.
- Package checks confirmed that all original files are retained, new entry-page assets resolve locally, and ZIP integrity is valid.

## Verification limits

A full interactive browser/layout pass could not run in this environment: the local browser binary was unavailable and the remote preview browser could not reach the workspace. The DOM-harness tests do not establish visual browser compatibility. Responsive CSS, semantic controls and browser-native features are included, but check the extracted website in your target browser before public deployment.

No live GitHub Pages deployment, Firebase sign-in, account cloud restore or vacancy-feed verification was performed. Those existing integrations retain the uploaded project configuration. The new practice centre needs none of those services to operate.

These original questions have not been normed or psychometrically validated against Saville tests. They support practice and reasoning feedback; they do not provide employer pass predictions or an exact recreation of confidential test content.

## Developer checks

```bash
node tests/check_saville.cjs
python tests/check_release.py
```

Normal use requires only a browser; these commands are optional.
