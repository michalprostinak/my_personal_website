import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X, FileText } from "lucide-react";
import type { ContentEntry } from "../types";
import { BookDetails, BookRating } from "./BookDetails";
import { findEntries } from "../data/search";

export function Library({
  entries,
  label,
  variant = "standard",
}: {
  entries: ContentEntry[];
  label: string;
  variant?: "standard" | "books";
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const listPosition = useRef(0);
  const lastOpened = useRef<string | null>(null);
  const previousSelection = useRef<string | null>(null);
  const matches = useMemo(() => findEntries(entries, query), [entries, query]);
  const entry = entries.find((item) => item.id === selected);
  useLayoutEffect(() => {
    const container = scroll.current;
    if (!container) return;
    container.scrollTop = selected ? 0 : listPosition.current;
    if (selected)
      container
        .querySelector<HTMLElement>("h1")
        ?.focus({ preventScroll: true });
    else if (previousSelection.current)
      [...container.querySelectorAll<HTMLButtonElement>("[data-entry]")]
        .find((button) => button.dataset.entry === lastOpened.current)
        ?.focus({ preventScroll: true });
    previousSelection.current = selected;
  }, [selected]);
  function open(id: string) {
    listPosition.current = scroll.current?.scrollTop || 0;
    lastOpened.current = id;
    setSelected(id);
  }
  function search(value: string) {
    setQuery(value);
    if (selected) setSelected(null);
    listPosition.current = 0;
    if (scroll.current) scroll.current.scrollTop = 0;
  }
  return (
    <div className={"library library-" + variant}>
      <div className="library-toolbar">
        {entry && (
          <button
            className="library-back"
            onClick={() => setSelected(null)}
            aria-label={`Back to ${label}`}
          >
            <ChevronLeft size={18} />
            <span>All {label.toLowerCase()}</span>
          </button>
        )}
        <div className="library-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            aria-label={`Search ${label.toLowerCase()}`}
            placeholder={`Search ${label.toLowerCase()}`}
            value={query}
            onChange={(event) => search(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") search("");
            }}
          />
          {query && (
            <button onClick={() => search("")} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>
      </div>
      <div className="library-scroll" ref={scroll}>
        {entry ? (
          <article className="reader">
            <div className="reader-body">
              <header className="reader-header">
                <img
                  className="reader-cover"
                  src={entry.image}
                  alt={entry.imageAlt}
                  decoding="async"
                />
                <div className="reader-heading">
                  <div className="entry-meta">
                    <span>{entry.meta}</span>
                    {entry.date && <time dateTime={entry.date}>{entry.date}</time>}
                  </div>
                  <h1 tabIndex={-1}>{entry.title}</h1>
                  <p className="reader-description">{entry.description}</p>
                </div>
              </header>
              {entry.book && <BookDetails entry={entry} />}
              <div
                className="markdown"
                dangerouslySetInnerHTML={{ __html: entry.html }}
              />
            </div>
          </article>
        ) : (
          <div className="library-list">
            <div className="library-heading">
              <h1>{label}</h1>
              <span role="status">
                {matches.length}{" "}
                {variant === "books"
                  ? matches.length === 1
                    ? "book"
                    : "books"
                  : matches.length === 1
                    ? "entry"
                    : "entries"}
              </span>
            </div>
            {matches.map((item) => (
              <button
                key={item.id}
                className="entry-row"
                data-entry={item.id}
                onClick={() => open(item.id)}
              >
                <img
                  src={item.image}
                  alt=""
                  width="156"
                  height="112"
                  loading="lazy"
                  decoding="async"
                />
                <span className="entry-copy">
                  <span className="entry-meta">
                    {item.book ? (
                      <BookRating rating={item.book.rating} />
                    ) : (
                      <span>{item.meta}</span>
                    )}
                  </span>
                  <strong>{item.title}</strong>
                  {item.book && (
                    <span className="book-author">
                      {item.book.author} · {item.book.genre}
                    </span>
                  )}
                  <span className="entry-description">{item.description}</span>
                </span>
                <ChevronRight
                  className="entry-chevron"
                  size={17}
                  aria-hidden="true"
                />
              </button>
            ))}
            {!matches.length && (
              <div className="library-empty">
                <FileText size={30} />
                <h2>{query ? "No matches" : "Nothing here yet"}</h2>
                <p>
                  {query
                    ? `Try another word or clear your search.`
                    : "New entries will appear here."}
                </p>
                {query && (
                  <button onClick={() => search("")}>Clear search</button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
