import { Star } from "lucide-react";
import type { ContentEntry } from "../types";

export function BookRating({ rating }: { rating: number | null }) {
  return (
    <span className="book-rating">
      <Star size={13} aria-hidden="true" />
      {rating === null ? "Not rated" : rating + " / 5"}
    </span>
  );
}

export function BookDetails({ entry }: { entry: ContentEntry }) {
  const book = entry.book;
  if (!book) return null;
  return (
    <dl className="book-details">
      <div>
        <dt>Author</dt>
        <dd>{book.author}</dd>
      </div>
      <div>
        <dt>Genre</dt>
        <dd>{book.genre}</dd>
      </div>
      <div>
        <dt>Rating</dt>
        <dd>
          <BookRating rating={book.rating} />
        </dd>
      </div>
      <div>
        <dt>Finished</dt>
        <dd>
          {book.readDate ? (
            <time dateTime={book.readDate}>
              {new Intl.DateTimeFormat("en-GB", {
                day: book.readDate.length === 10 ? "numeric" : undefined,
                month: book.readDate.length === 7 ? "long" : "short",
                year: "numeric",
                timeZone: "UTC",
              }).format(new Date(book.readDate))}
            </time>
          ) : (
            "Not added yet"
          )}
        </dd>
      </div>
    </dl>
  );
}
