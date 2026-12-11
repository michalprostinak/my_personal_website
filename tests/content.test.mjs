import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { parseEntry, loadCollection } from "../scripts/content.mjs";
import { findEntries } from "../src/data/search.ts";
import { resizeBounds, fitBounds } from "../src/hooks/windowGeometry.ts";

test("published entries have images and compiled Markdown; templates stay hidden", () => {
  for (const collection of ["recipes", "journal", "books"]) {
    for (const entry of loadCollection(collection)) {
      assert.ok(existsSync("public" + entry.image), entry.image);
      assert.ok(entry.html.length > 0);
      assert.ok(!entry.id.startsWith("_"));
    }
  }
});
test("search finds body text, combines words and ignores accents", () => {
  const entry = (title, body, id) =>
    parseEntry(
      "---\ntitle: " + title + "\ndescription: Test\nimage: /images/test.svg\n---\n" + body,
      id,
      "recipes",
    );
  const entries = [
    entry("Crêpes", "Mix flour and milk.", "crepes"),
    entry("Pasta", "A tomato sauce.", "pasta"),
  ];
  assert.equal(findEntries(entries, "CREPES flour")[0].id, "crepes");
  assert.equal(findEntries(entries, "tomato")[0].id, "pasta");
  assert.equal(findEntries(entries, "crepes tomato").length, 0);
  assert.equal(findEntries(entries, "  ").length, 2);
  assert.deepEqual(findEntries([], "anything"), []);
});
test("Markdown never executes authored HTML or javascript links", () => {
  const metadata =
    "---\ntitle: Test\ndescription: Example\nimage: /images/test.svg\n---\n";
  const entry = parseEntry(
    metadata + "<script>alert(1)</script>\n\n[test](javascript:alert(1))",
    "test",
    "journal",
  );
  assert.ok(!entry.html.includes("<script>"));
  assert.ok(!entry.html.includes('href="javascript:'));
  assert.throws(() => parseEntry("No frontmatter", "test", "journal"));
  assert.throws(() =>
    parseEntry(metadata.replace("title: Test", "title: []"), "test", "journal"),
  );
});
test("resize corners respect minimum sizes, anchored edges and desktop bounds", () => {
  const initial = { x: 180, y: 80, width: 640, height: 480 };
  const small = resizeBounds(initial, "se", -800, -800, 1280, 800);
  assert.deepEqual(small, { x: 180, y: 80, width: 420, height: 320 });
  const west = resizeBounds(initial, "nw", 800, 800, 1280, 800);
  assert.equal(west.x + west.width, 820);
  assert.equal(west.y + west.height, 560);
  for (const edge of ["n", "s", "e", "w", "ne", "nw", "se", "sw"]) {
    const large = resizeBounds(initial, edge, 2000, 2000, 1280, 800);
    assert.ok(large.x >= 8 && large.y >= 44);
    assert.ok(large.x + large.width <= 1272 && large.y + large.height <= 700);
  }
  const fitted = fitBounds(
    { x: 1000, y: 900, width: 720, height: 540 },
    1024,
    768,
  );
  assert.equal(fitted.width, 720);
  assert.equal(fitted.height, 540);
  assert.equal(fitted.x + fitted.width, 1016);
  assert.equal(fitted.y + fitted.height, 668);
});

test("book reviews expose searchable authors, genre, valid ratings and optional dates", () => {
  const header =
    "---\ntitle: Test\ndescription: Review\nimage: /images/test.svg\nauthor: Test Author\ngenre: Fantasy\n";
  const review = (extra) =>
    parseEntry(
      header + extra + "\n---\n\n## Without spoilers\n\nA review.",
      "test",
      "books",
    );
  const unrated = review('rating: null\nreadDate: ""');
  assert.equal(unrated.book.rating, null);
  assert.equal(unrated.book.readDate, "");
  assert.equal(findEntries([unrated], "author fantasy")[0].id, "test");
  assert.equal(
    review('rating: 4.5\nreadDate: "2026-12-06"').book.readDate,
    "2026-12-06",
  );
  assert.throws(() => review("rating: 8"));
  assert.throws(() => review('rating: "five"'));
  assert.equal(review('readDate: "2026-08"').book.readDate, "2026-08");
  assert.equal(review('readDate: "2024-02-29"').book.readDate, "2024-02-29");
  assert.throws(() => review('readDate: "2026-13"'));
  assert.throws(() => review('readDate: "2026-00"'));
  assert.throws(() => review('readDate: "2026-8"'));
  assert.throws(() => review('readDate: "2026-02-29"'));
  assert.throws(() => review('readDate: "2026-02-31"'));
});
