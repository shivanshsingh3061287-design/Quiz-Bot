# Quiz Bot — Modular Exam Prep & NTA CBT Platform

Cleanly refactored multi-file architecture separating markup, styling, question data, state logic, proctoring, view rendering, and event delegation.

## Folder Structure

```text
quiz-bot/
├── index.html              # Semantic entry point (zero inline CSS / JS monolith)
├── css/
│   └── styles.css          # Editorial Light/Dark tokens + zero-animation NTA CBT rules
├── data/
│   ├── questions.json      # Canonical 58-question verified JSON bank (fetched over HTTP/HTTPS)
│   └── seed-questions.js   # Offline fallback so double-clicking index.html (file://) still works
├── js/
│   ├── config.js           # Icons, I18N (EN/HI/Hinglish), exam catalog & JSON schema template
│   ├── state.js            # State store, analytics engine, unbiased time estimator & JSON validator
│   ├── proctor.js          # Silk aurora backdrop controller + CBT proctoring guard
│   ├── views.js            # Pure render functions using data-action attributes (zero inline onclick)
│   └── app.js              # Delegated event bus, targeted DOM updates & async data loader
└── README.md
```

## Key Engineering Fixes Applied

1. **Zero Inline `onclick` / Apostrophe Safety:** Replaced every inline `onclick="..."` handler with `data-action` and `data-*` attributes handled by a single delegated listener in `js/app.js`. Chapter or subject names with quotes/apostrophes (e.g., `Newton's Laws`) can no longer break JS or cause attribute injection.
2. **Targeted DOM Updates (No Full-DOM Destruction):** Clicking CBT radio options (`updateCbtRadioUI`), typing on the Section-B numerical keypad (`updateCbtKeypadUI`), and toggling chapters (`toggleChapterInPlace`) now update only the affected elements in place—eliminating scroll jumps and redundant KaTeX scans.
3. **Removed False-Positive `window.blur` Proctoring Strike:** System notifications or battery popups no longer penalize students while tab switches (`visibilitychange`) and fullscreen exits (`fullscreenchange`) remain enforced.
4. **Static Tailwind Grid Classes:** Replaced dynamic `lg:grid-cols-${...}` interpolation with explicit static classes (`lg:grid-cols-5` / `lg:grid-cols-4`) so compiled Tailwind builds work cleanly.
5. **Unbiased Time Preview & Duplicate Detection:** Configurator time budget now estimates from the filtered pool mean instead of the first `N` unshuffled items, and the JSON importer checks valid exam IDs and skips duplicate questions.

## Running Locally

- **Instant Preview:** Double-click `index.html` (automatically uses `data/seed-questions.js` fallback).
- **Recommended Local Server (loads `data/questions.json` live):**
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## Free Static Deployment

Push the `quiz-bot/` folder contents to a public GitHub repository and enable **GitHub Pages** (`Settings -> Pages -> Deploy from branch`), or drag-and-drop / connect the repo on **Cloudflare Pages** for free HTTPS and global CDN delivery.
