#!/usr/bin/env node
/* print-book.mjs — a book-kit JSON file as a print-ready PDF, through print-kit.
 * SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
 * (c) 2026 Dr Sohil Momin
 *
 * The kit is a data library and owns no print path: a companion app renders
 * chapters in the browser and that stays. This is the offline PDF — the same
 * book, laid out by typst, for a reader who wants a file rather than an app.
 *
 *   node tools/print-book.mjs --check
 *   node tools/print-book.mjs book.json -o book.pdf
 *   node tools/print-book.mjs book.json -o book.pdf --size a5 --flashcards
 *   node tools/print-book.mjs book.json --typ          # the .typ source
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const Book = require(path.join(ROOT, "book-kit.js"));

function arg(name, dflt) {
  const i = process.argv.indexOf("--" + name);
  if (i === -1) return dflt;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : true;
}
const has = (n) => process.argv.includes("--" + n);

function kit() {
  const p = process.env.PRINT_KIT || path.join(ROOT, "..", "Print-kit", "print-kit.js");
  if (!fs.existsSync(p)) {
    throw new Error(
      "print-kit not found at " + p + ". Clone drsamonline/Print-kit beside this repo, or set PRINT_KIT=/path/to/print-kit.js"
    );
  }
  return require(path.resolve(p));
}

function main() {
  if (has("check")) {
    const Print = kit();
    const r = Print.check();
    console.log(JSON.stringify({ kit: Print.VERSION, ...r }, null, 2));
    return r.ok ? 0 : 1;
  }
  const file = process.argv[2];
  if (!file || file.startsWith("--")) throw new Error("usage: node tools/print-book.mjs book.json -o book.pdf");
  if (!fs.existsSync(file)) throw new Error("no such file: " + file);
  const book = Book.load(JSON.parse(fs.readFileSync(file, "utf8")));
  const md = Book.markdown(book, { flashcards: has("flashcards"), frontMatter: true });
  const Print = kit();
  const opts = {
    size: String(arg("size", "a4")),
    margin: String(arg("margin", "20mm")),
    title: book.title,
    header: String(arg("header", book.author || book.title)),
    pageNumbers: true,
  };
  if (has("typ")) {
    process.stdout.write(Print.document(md, opts));
    return 0;
  }
  const oi = process.argv.indexOf("-o");
  const out = (oi !== -1 && process.argv[oi + 1] ? process.argv[oi + 1] : null) || arg("out", null);
  if (!out) throw new Error("give -o <file.pdf> (or --typ to print the .typ)");
  const { pdf } = Print.render(md, opts);
  fs.writeFileSync(String(out), pdf);
  console.log(String(out) + "  " + Print.pageCount(md, opts) + " page(s), " + pdf.length + " bytes  (" + book.chapters.length + " chapters)");
  return 0;
}

try {
  process.exit(main());
} catch (e) {
  console.error("print-book: " + (e && e.message ? e.message : String(e)));
  process.exit(2);
}
