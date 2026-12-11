import { readFileSync, readdirSync } from "node:fs";
import { resolve, basename } from "node:path";
import MarkdownIt from "markdown-it";
import { parse } from "yaml";

// Content is rendered at build time. No Markdown parser ships to the browser.
const markdown = new MarkdownIt({ html: false, linkify: true });
const root = resolve("src/content");
export function parseEntry(source, id, collection) {
  const match = source
    .replace(/\r\n/g, "\n")
    .match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw Error(`${id}: add YAML metadata between --- lines.`);
  const meta = parse(match[1]);
  for (const key of ["title", "description", "image"]) {
    if (typeof meta?.[key] !== "string" || !meta[key].trim())
      throw Error(`${id}: ${key} is required.`);
  }
  if (!meta.image.startsWith("/images/"))
    throw Error(`${id}: image must start with /images/.`);
  for (const key of ["meta", "date", "imageAlt"]) {
    if (meta[key] !== undefined && typeof meta[key] !== "string")
      throw Error(id + ": " + key + " must be text.");
  }
  let book;
  if (collection === "books") {
    for (const key of ["author", "genre"]) {
      if (typeof meta[key] !== "string" || !meta[key].trim())
        throw Error(id + ": " + key + " is required for books.");
    }
    const rating = meta.rating ?? null;
    if (
      rating !== null &&
      (typeof rating !== "number" ||
        !Number.isFinite(rating) ||
        rating < 0 ||
        rating > 5)
    )
      throw Error(id + ": rating must be a number between 0 and 5.");
    const readDate = meta.readDate ?? "";
    if (
      typeof readDate !== "string" ||
      (readDate &&
        (!/^\d{4}-\d{2}(?:-\d{2})?$/.test(readDate) ||
          !Number.isFinite(Date.parse(readDate)) ||
          new Date(readDate).toISOString().slice(0, readDate.length) !== readDate))
    )
      throw Error(id + ": readDate must be a real date in YYYY-MM or YYYY-MM-DD format.");
    book = { author: meta.author, genre: meta.genre, rating, readDate };
  }
  const body = match[2].trim();
  const text = body.replace(/[#*_`>\[\]()]/g, "");
  return {
    id,
    collection,
    ...(book ? { book } : {}),
    title: meta.title,
    description: meta.description,
    image: meta.image,
    imageAlt: meta.imageAlt || "",
    date: typeof meta.date === "string" ? meta.date : "",
    meta:
      meta.meta ||
      `${Math.max(1, Math.ceil(text.split(/\s+/).length / 200))} min read`,
    order: Number(meta.order) || 0,
    searchText: [meta.title, meta.description, book?.author, book?.genre, text]
      .filter(Boolean)
      .join(" "),
    html: markdown.render(body),
  };
}
export function loadCollection(collection) {
  return readdirSync(resolve(root, collection))
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .map((name) =>
      parseEntry(
        readFileSync(resolve(root, collection, name), "utf8"),
        basename(name, ".md"),
        collection,
      ),
    )
    .sort(
      (a, b) =>
        a.order - b.order ||
        b.date.localeCompare(a.date) ||
        a.title.localeCompare(b.title),
    );
}
export function contentPlugin() {
  const ids = ["journal", "books", "recipes"];
  return {
    name: "local-markdown",
    resolveId(id) {
      if (ids.some((name) => id === `virtual:${name}`)) return `\0${id}`;
    },
    load(id) {
      if (id.startsWith("\0virtual:"))
        return `export default ${JSON.stringify(loadCollection(id.slice(9)))};`;
    },
    configureServer(server) {
      server.watcher.add(root);
      server.watcher.on("all", (event, file) => {
        if (
          file.startsWith(root) &&
          file.endsWith(".md") &&
          ["add", "change", "unlink"].includes(event)
        ) {
          for (const name of ids) {
            const module = server.moduleGraph.getModuleById(
              `\0virtual:${name}`,
            );
            if (module) server.moduleGraph.invalidateModule(module);
          }
          server.ws.send({ type: "full-reload" });
        }
      });
    },
  };
}
