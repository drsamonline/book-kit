const Book = require(require("path").join(__dirname, "book-kit.js"));
let pass = 0, fail = 0;
function ok(n, c, e) { c ? (pass++, console.log("PASS  " + n + (e ? "  (" + e + ")" : ""))) : (fail++, console.log("FAIL  " + n + (e ? "  (" + e + ")" : ""))); }

const json = {
  title: "The Whispering Body", author: "Dr Sohil Momin",
  chapters: [
    { title: "First Aid Basics", keyPoints: ["Stay calm", "Assess the injury"], practices: ["Check the kit"] },
    { title: "Burns", keyPoints: ["Cool with water", "Do not pop blisters"], practices: ["Dress the burn"] },
    { title: "Fever", keyPoints: ["Hydrate", "Watch for red flags"], practices: ["Log the temperature"] }
  ],
  flashcards: [{ front: "Burns first step?", back: "Cool with water" }]
};
const b = Book.load(json);

ok("title and author load", b.title === "The Whispering Body" && b.author === "Dr Sohil Momin");
ok("chapters load", b.chapters.length === 3);
ok("chapter titles load", b.chapter(0).title === "First Aid Basics");
ok("key points load", b.keyPoints(1).length === 2 && b.keyPoints(1)[0] === "Cool with water");
ok("practices load", b.practices(0)[0] === "Check the kit");
ok("flashcards load", b.flashcards.length === 1);
ok("chapterByTitle works", b.chapterByTitle("burn").index === 1);
ok("search finds by key point", b.search("hydrate").length === 1);
ok("search finds by title", b.search("fever")[0].title === "Fever");
ok("search misses cleanly", b.search("zzzz").length === 0);

// progress with a fake store
const mem = {}; const store = { get: (k, d) => (k in mem ? mem[k] : d), set: (k, v) => { mem[k] = v; } };
const p = b.progress(store);
ok("nothing read initially", p.percent() === 0);
p.markRead(0); p.markRead(1);
ok("percent reflects read chapters", p.percent() === 67, p.percent() + "%");
ok("isRead reports", p.isRead(1) === true && p.isRead(2) === false);
p.note(1, "remember the cooling time");
ok("notes persist", p.note(1) === "remember the cooling time");
const p2 = b.progress(store);   // reload
ok("progress survives a reload", p2.isRead(0) === true && p2.percent() === 67);
p2.toggle(0);
ok("toggle un-reads", p2.isRead(0) === false && p2.percent() === 33);

/* ------------------------------------------------------------ markdown out */
const md = Book.markdown(b, { flashcards: true });
ok("markdown opens with the title", md.split("\n")[0] === "# The Whispering Body");
ok("markdown carries the author", md.includes("_Dr Sohil Momin_"));
ok("every chapter is a heading, numbered", [0, 1, 2].every(i => md.includes("## " + (i + 1) + ". " + b.chapters[i].title)));
ok("every key point is a list item", json.chapters.every(c => c.keyPoints.every(k => md.split("\n").indexOf("- " + k) !== -1)));
ok("practices are emitted by default", md.includes("### Practices") && md.includes("- Check the kit"));
ok("practices can be left out", !Book.markdown(b, { practices: false }).includes("### Practices"));
ok("flashcards are opt-in", !Book.markdown(b).includes("## Flashcards") && md.includes("**Burns first step?** — Cool with water"));
ok("a body is passed through as markdown", Book.markdown({ title: "T", chapters: [{ title: "C", body: "## Already a heading" }] }).includes("## Already a heading"));
ok("bare lines become paragraphs", Book.markdown({ title: "T", chapters: [{ title: "C", body: "one\ntwo" }] }).includes("one\n\ntwo"));
ok("a marker in a title cannot become structure", Book.markdown({ title: "T", chapters: [{ title: "A *b* _c_" }] }).includes("A \\*b\\* \\_c\\_"));
ok("markdown is stable when run twice", Book.markdown(Book.load({ title: "T", chapters: [{ title: "C", keyPoints: ["k"] }] })) === Book.markdown(Book.load({ title: "T", chapters: [{ title: "C", keyPoints: ["k"] }] })));
ok("a book with no chapters still renders its title", Book.markdown({ title: "Empty" }).trim() === "# Empty");

/* --------------------------------------------------------------- the PDF out
 * Needs print-kit and typst. Without them the case is SKIPPED and said so,
 * never counted as passed. */
const fs = require("fs"), path = require("path");
const KIT = process.env.PRINT_KIT || path.join(__dirname, "..", "Print-kit", "print-kit.js");
let Print = null;
if (fs.existsSync(KIT)) Print = require(path.resolve(KIT));
if (!Print) console.log("SKIP  a real PDF renders  — print-kit not found at " + KIT);
else if (!Print.check().ok) console.log("SKIP  a real PDF renders  — typst not found (set PRINT_KIT_TYPST)");
else {
  const one = Print.render(md, { size: "a5", title: b.title, header: b.author });
  const two = Print.render(md, { size: "a5", title: b.title, header: b.author });
  ok("a real PDF renders", one.pdf.slice(0, 5).toString() === "%PDF-");
  ok("the same book twice is the same bytes", Buffer.compare(one.pdf, two.pdf) === 0);
  ok("page count comes from typst", Print.pageCount(md, { size: "a5" }) >= 1);
  ok("a longer book is more pages", Print.pageCount(md + md + md, { size: "a5" }) > Print.pageCount(md, { size: "a5" }));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
