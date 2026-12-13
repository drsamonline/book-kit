/* book-kit — the "companion app from a book" pattern. Zero dependencies.
 *
 * Six of the drsamonline apps are companions to a book: chapters, key points,
 * practices, flashcards and reading progress. That shape lives here, once.
 *
 *   var book = Book.load(json);          // {title, author, chapters:[{title,keyPoints,practices}]}
 *   book.chapter(0).keyPoints;
 *   var p = book.progress(store);        // mark chapters read, keep notes
 *
 * PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Book = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var B = { version: "0.1.0" };

  function norm(s) { return String(s == null ? "" : s).toLowerCase(); }

  B.load = function (json) {
    var b = json || {};
    var chapters = (b.chapters || []).map(function (c, i) {
      return {
        index: i,
        id: c.id || "ch-" + i,
        title: c.title || "Chapter " + (i + 1),
        keyPoints: c.keyPoints || c.points || [],
        practices: c.practices || c.exercises || [],
        body: c.body || ""
      };
    });
    var api = {
      title: b.title || "Untitled",
      author: b.author || "",
      meta: b.meta || {},
      chapters: chapters,
      flashcards: b.flashcards || []
    };

    api.chapter = function (i) { return chapters[i] || null; };
    api.chapterByTitle = function (t) {
      var n = norm(t);
      return chapters.filter(function (c) { return norm(c.title).indexOf(n) !== -1; })[0] || null;
    };
    api.keyPoints = function (i) { var c = chapters[i]; return c ? c.keyPoints : []; };
    api.practices = function (i) { var c = chapters[i]; return c ? c.practices : []; };

    api.search = function (term) {
      var n = norm(term);
      if (!n) return [];
      return chapters.filter(function (c) {
        return norm(c.title).indexOf(n) !== -1
          || c.keyPoints.some(function (k) { return norm(k).indexOf(n) !== -1; })
          || norm(c.body).indexOf(n) !== -1;
      }).map(function (c) { return { index: c.index, title: c.title }; });
    };

    /* Reading progress + notes, backed by any {get,set} store (web-kit fits). */
    api.progress = function (store, key) {
      key = key || ("book:" + norm(api.title).replace(/\s+/g, "-"));
      var state = (store && store.get) ? (store.get(key, null) || { read: {}, notes: {} }) : { read: {}, notes: {} };
      function save() { if (store && store.set) store.set(key, state); }
      return {
        isRead: function (i) { return !!state.read[i]; },
        markRead: function (i, v) { state.read[i] = v === false ? false : true; save(); return this; },
        toggle: function (i) { state.read[i] = !state.read[i]; save(); return this; },
        note: function (i, text) { if (text == null) return state.notes[i] || ""; state.notes[i] = text; save(); return this; },
        notes: function () { return state.notes; },
        percent: function () {
          if (!chapters.length) return 0;
          var n = Object.keys(state.read).filter(function (k) { return state.read[k]; }).length;
          return Math.round((n / chapters.length) * 100);
        },
        raw: function () { return state; }
      };
    };

  /* ---------------------------------------------------------------- markdown
   * A whole book as markdown, so a companion app can hand it to a PDF path
   * (print-kit) without owning one. Deliberately total: every field the model
   * carries is emitted, because a chapter that silently loses its practices is
   * worse than one that refuses to print.
   *
   *   var md = Book.markdown(book, { frontMatter: true, practices: true });
   */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/\\/g, "\\\\")
      .replace(/([`*_[\]<>])/g, "\\$1")
      .replace(/\|/g, "\\|")
      .replace(/\r\n?/g, "\n")
      .trim();
  }

  /* A body is the author's text. If it already has blank lines it is taken as
   * markdown; a run of bare lines is one paragraph each, which is what a text
   * file pasted into a chapter means. */
  function bodyMd(body) {
    var t = String(body == null ? "" : body).replace(/\r\n?/g, "\n").trim();
    if (!t) return "";
    if (/\n\s*\n/.test(t)) return t;
    return t.split("\n").map(function (l) { return l.trim(); }).filter(Boolean).join("\n\n");
  }

  B.markdown = function (book, opts) {
    opts = opts || {};
    var b = book && book.load ? book : B.load(book);
    var out = [];
    out.push("# " + esc(b.title));
    var meta = [];
    if (b.author) meta.push(esc(b.author));
    if (b.meta && b.meta.subtitle) meta.push(esc(b.meta.subtitle));
    if (b.meta && b.meta.edition) meta.push(esc(b.meta.edition));
    /* print-kit's emphasis is *...*, not _..._: an underscore prints literally. */
    if (meta.length) out.push("*" + meta.join(" · ") + "*");
    if (opts.frontMatter && b.meta && b.meta.note) out.push(esc(b.meta.note));

    b.chapters.forEach(function (c, i) {
      out.push("## " + (i + 1) + ". " + esc(c.title));
      var body = bodyMd(c.body);
      if (body) out.push(body);
      if (c.keyPoints.length) {
        out.push("### Key points");
        out.push(c.keyPoints.map(function (k) { return "- " + esc(k); }).join("\n"));
      }
      if (opts.practices !== false && c.practices.length) {
        out.push("### Practices");
        out.push(c.practices.map(function (p) { return "- " + esc(p); }).join("\n"));
      }
    });

    if (opts.flashcards && b.flashcards.length) {
      out.push("## Flashcards");
      out.push(b.flashcards.map(function (f) {
        return "- **" + esc(f.q || f.question || f.front) + "** — " + esc(f.a || f.answer || f.back);
      }).join("\n"));
    }
    return out.join("\n\n") + "\n";
  };

  return api;
  };

  return B;
});
