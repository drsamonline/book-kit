# Changelog

## Unreleased — 2026-12-13

**`Book.markdown`, and a PDF path that does not belong to the kit.**

print-kit adoption (P2-01). The plan's premise — "in place of its own HTML-print path" — does
not hold here: **book-kit has no print path.** It is a data library; the companion apps render
chapters in the browser and own their own printing. What was missing is the step between the
model and any PDF, so that is what was added:

- `Book.markdown(book, opts)` — title, author and edition; every chapter numbered; key points
  and practices as lists; a body passed through as markdown, or split into paragraphs when it
  is bare lines; flashcards opt-in. Markdown metacharacters in a title or a key point are
  escaped, so a chapter called `A *b* _c_` stays text instead of becoming emphasis.
- `tools/print-book.mjs` — `-o file.pdf`, `--size a5`, `--flashcards`, `--typ`, `--check`, and a
  sentence rather than a stack trace when print-kit or typst is absent.
- 16 new assertions (32 total). The 4 PDF cases render a real A5 twice, byte-identical, and
  skip with a reason without typst.

The kit stays zero-dependency: the markdown function is plain JavaScript and runs in a browser;
only the CLI reaches for a binary.

## 1.0.0 — 2026-10-25

- **Licence: PolyForm Noncommercial 1.0.0.** Every repository now carries the canonical text
  from polyformproject.org with the Required Notice line, and the four places a repo states
  its licence agree: LICENSE, the SPDX headers, the README and package.json.
- **The public demo is the app.** A build now fails if `docs/play/index.html` is not the app,
  because a demo running older code is two code paths for one program.
