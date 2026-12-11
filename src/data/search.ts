import type { ContentEntry } from "../types";
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function findEntries(entries: ContentEntry[], query: string) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return terms.length
    ? entries.filter((entry) =>
        terms.every((term) => normalize(entry.searchText).includes(term)),
      )
    : entries;
}
