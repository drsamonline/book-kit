# book-kit

<!-- visual:start -->
<p align="center">
  <img src="assets/readme/card.svg" alt="book-kit: The companion-app-from-a-book pattern: chapters, key points, practices, flashcards, search and reading progress." width="100%">
</p>
<!-- visual:end -->

[![live](https://img.shields.io/badge/live-online-22c55e)](https://drsamonline.github.io/book-kit/)
[![test](https://github.com/drsamonline/book-kit/actions/workflows/test.yml/badge.svg)](https://github.com/drsamonline/book-kit/actions/workflows/test.yml)
[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-blue)](LICENSE)

**The companion-app-from-a-book pattern.** Zero dependencies. One file. Chapters, key points, practices, flashcards and reading progress — the shared logic
extracted from the drsamonline apps that repeat it.

## Use it

See `book-kit.js` for the full API and `test-node.js` for worked examples.

## What it does

- chapters / key points / practices
- flashcards
- search inside the book
- reading progress + notes
- `Book.markdown(book, opts)` — the whole book as markdown, so any PDF path can take it

## Verified

```
node test-node.js
28 passed, 0 failed without print-kit and typst (the 4 PDF cases skip); 32 passed with both
```

The 4 PDF cases need print-kit and typst; without them they are **skipped and said so**, never
counted as passed.

## A print-ready PDF, offline

```sh
node tools/print-book.mjs --check                        # print-kit and typst there?
node tools/print-book.mjs book.json -o book.pdf          # A4, one command
node tools/print-book.mjs book.json -o book.pdf --size a5 --flashcards
node tools/print-book.mjs book.json --typ                # the .typ source
```

[print-kit](https://github.com/drsamonline/Print-kit) lays the markdown out with typst, so the
same book gives the same bytes on any machine. Needs `drsamonline/Print-kit` beside this repo
(or `PRINT_KIT=/path/to/print-kit.js`) and a typst binary (`PRINT_KIT_TYPST=/path/to/typst`).
The kit itself stays zero-dependency: `Book.markdown` is plain JavaScript and runs in the
browser, and the CLI is the only file that touches a binary.

## Consumers

whispering-body-first-aid, gentle-pediatrics-companion, unstoppable-mind-companion, mnemosyne-companion, the-symphony-companion, read-live-transform-app

## Support

<img src="docs/assets/support-portrait.jpg" width="72" height="72" alt="Dr. Sohil Momin" align="left" style="border-radius:50%;margin-right:1rem">

Free, offline, accountless — and staying that way. If it earned its keep:

| | |
|---|---|
| UPI (India) | `drsohilboi@ybl` — payee Dr. Sohil Momin, open amount, or scan [the QR](docs/assets/upi-qr.svg) |
| GitHub Sponsors | [github.com/sponsors/drsamonline](https://github.com/sponsors/drsamonline) |
| Ko-fi | [ko-fi.com/matneo](https://ko-fi.com/matneo) |
| PayPal | [paypal.me/drsohilmomin](https://paypal.me/drsohilmomin?locale.x=en_GB&country.x=IN) |
| My books | [Amazon author store](https://www.amazon.com/stores/author/B08ZT331LY/allbooks?ccs_id=aed72b9f-71d9-41dc-adee-e9368a317acc) |
| More apps | [drsamonline.github.io](https://drsamonline.github.io/) |
| Email | [sohilmomin2000@gmail.com](mailto:sohilmomin2000@gmail.com) |

Nothing is gated behind it: no accounts, no tracking, no network requests.

## Licence

PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin. Part of the Forge system — kits open, orchestrator licensed.