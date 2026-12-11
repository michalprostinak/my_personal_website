# Michal Prostinák — personal website

An English-only desktop website built with React, TypeScript, Vite and Lucide.
No favicon, account connection or external font request.

## Development

Node.js 24+ and pnpm 11.25+:

    pnpm install
    pnpm dev
    pnpm test
    pnpm build

The production output is in dist/. Run pnpm preview to check it.
Rollup uses its WASM build for compatibility with the local Node environment.

## Add a recipe, journal entry or book review

1. Copy the hidden _template.md in src/content/recipes/, src/content/journal/ or src/content/books/.
2. Give it a unique filename, for example lemon-pasta.md.
3. Put your image in public/images/ and reference it as /images/lemon-pasta.jpg.
4. Edit the metadata between the two --- lines and write the article below it.
5. The dev preview refreshes automatically. Build and redeploy to update the hosted site.

Example:

    ---
    title: "Lemon pasta"
    description: "A quick dinner with a few ingredients."
    image: "/images/lemon-pasta.jpg"
    imageAlt: "A bowl of lemon pasta"
    meta: "20 min · 2 servings"
    date: "2026-12-06"
    order: 1
    ---

    ## Ingredients

    - 180 g pasta
    - 1 lemon

    ## Method

    1. Cook the pasta.
    2. Add the sauce and serve.

    > Save a little pasta water for the sauce.

Title, description and image are required. The remaining fields are optional.
Lower order values appear first, then newer dates. Files beginning with an
underscore are ignored, so \_template.md can stay alongside published content.
Recipes, journal entries and book reviews are published files in the repository; the website
does not include an online editor or a browser-only content store.

Markdown supports headings, paragraphs, bold, italics, links, lists, images,
code blocks and tables. Raw HTML is displayed as text, and unsafe link protocols
are blocked by markdown-it. Metadata is checked during development and builds.

The search covers titles, descriptions and full text, ignores capitalization
and accents, and requires every word in the query to match. Each result opens
inside the same app; Back restores the query and list position.

## Book reviews

Copy src/content/books/\_template.md to a new filename (without the leading
underscore). In addition to the shared metadata, books use:

    author: "Author name"
    genre: "Science fiction"
    rating: 4.5
    readDate: "2026-12-06"

Ratings use a 0–5 scale. Leave rating as null until rated, and readDate as an
empty string until finished. Dates use YYYY-MM-DD, or YYYY-MM when only the
month is known. The page preserves that precision. Author and genre are required.
Search also matches authors and genres. Review sections are ordinary Markdown:
summary without spoilers, what you liked, what did not work, and your verdict.

The hidden Markdown templates are authoring aids
and are never published. Add your own image and replace all template fields
before saving a new file without the leading underscore.

## Desktop controls

- Drag a title bar to move a window.
- Drag any edge or corner to resize it.
- Focus the bottom-right resize handle and press arrow keys to resize with the
  keyboard. Hold Shift for larger steps.
- Double-click a title bar or click its green control to maximize and restore.
- The yellow control minimizes; the red control closes.
- Alt + 1–5 opens apps, Alt + M minimizes, and Alt + W closes.
- Escape dismisses the menu; Control Center includes Light, Dark and Auto modes.
- On narrow screens, windows use the available screen space and hide resize handles.

Closing an app resets its session. Appearance settings are stored in the browser.
Graphite is the default wallpaper; saved wallpaper choices are preserved.

## Source map

- src/content/ — Markdown recipes, journal articles and book reviews.
- public/images/ — article thumbnails and covers.
- src/data/strings.ts — interface text.
- src/data/profile.ts — name, email and contact profiles.
- src/data/applications.ts — app order and icons.
- src/applications/Library.tsx — search, list and reader.
- scripts/content.mjs — build-time Markdown conversion and metadata validation.
- src/hooks/windowState.ts — window state.
- src/hooks/windowGeometry.ts — resize and viewport bounds.
- src/hooks/useWindowGesture.ts — pointer interaction.
- src/hooks/useDockMagnification.ts — dock magnification.
- src/styles/ — base, desktop, content and responsive styles.

## Performance

Window gestures update one DOM layer at most once per animation frame and save
React state on release. Dragging uses a transform; resizing changes only the
window bounds. Moving windows have no live backdrop blur. The small stationary
glass surfaces use native CSS; blur is paused during window gestures.

The dock animates transforms without changing layout or React state and stops
requesting frames when it settles. Opening a menu resets magnification.
Reduced motion disables it. There are no WebGL canvases or continuous background
animation loops. The clock updates once per minute.

Markdown is rendered during the build, so its parser is not shipped to visitors.
Recipes, journal and book content load when their app first opens. Images are
served locally and list images load lazily. System fonts need no download.
