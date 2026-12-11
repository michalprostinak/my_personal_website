import test from "node:test";
import assert from "node:assert/strict";
import { windowReducer } from "../src/hooks/windowState.ts";
import { readPreferences, defaults } from "../src/hooks/preferences.ts";
import { windowGeometry } from "../src/hooks/windowGeometry.ts";
const open = (state, id) =>
  windowReducer(state, { type: "open", id, width: 1440, height: 900 });
test("apps open once, retain positions and restore from minimized state", () => {
  let state = open([], "blog");
  state = windowReducer(state, { type: "move", id: "blog", x: 90, y: 100 });
  state = windowReducer(state, { type: "minimize", id: "blog" });
  state = open(state, "blog");
  assert.equal(state.length, 1);
  assert.equal(state[0].minimized, false);
  assert.equal(state[0].x, 90);
  assert.equal(state[0].y, 100);
});
test("focus, maximize, restore and close preserve independent windows", () => {
  let state = open(open([], "about"), "contact");
  const first = state[0];
  state = windowReducer(state, { type: "focus", id: "about" });
  assert.ok(state[0].z > state[1].z);
  state = windowReducer(state, { type: "maximize", id: "about" });
  assert.equal(state[0].maximized, true);
  state = windowReducer(state, { type: "maximize", id: "about" });
  assert.equal(state[0].maximized, false);
  assert.equal(state[0].x, first.x);
  state = windowReducer(state, { type: "close", id: "about" });
  assert.deepEqual(
    state.map((w) => w.id),
    ["contact"],
  );
});
test("show desktop minimizes every window and resize keeps titlebars reachable", () => {
  let state = open(open([], "blog"), "recipes");
  state = windowReducer(state, { type: "desktop" });
  assert.ok(state.every((w) => w.minimized));
  state = windowReducer(state, { type: "resize", width: 390, height: 844 });
  assert.ok(state.every((w) => w.x <= 270 && w.y >= 42 && w.y <= 684));
});
test("legacy preferences migrate to English-only settings and new wallpapers", () => {
  assert.deepEqual(
    readPreferences({
      language: "sk",
      theme: "dark",
      wallpaper: "coast",
      reduceMotion: true,
    }),
    { theme: "dark", wallpaper: "pacific", reduceMotion: true },
  );
  for (const invalid of [
    null,
    "broken",
    [],
    { theme: "pink", wallpaper: "__proto__", reduceMotion: "false" },
  ]) {
    assert.deepEqual(readPreferences(invalid), defaults);
  }
});
test("resizing a moved window keeps the whole window above the dock", () => {
  let state = open([], "recipes");
  state = windowReducer(state, {
    type: "move",
    id: "recipes",
    x: 1500,
    y: 1200,
  });
  for (const [width, height] of [
    [1024, 768],
    [1440, 900],
    [800, 600],
    [1280, 480],
  ]) {
    state = windowReducer(state, { type: "resize", width, height });
    const size = windowGeometry(width, height);
    assert.ok(state[0].x >= 8 && state[0].x + size.width <= width - 8);
    assert.ok(state[0].y >= 44 && state[0].y + size.height <= height - 100);
  }
});
