import entries from "virtual:books";
import { Library } from "./Library";
export default function Books() {
  return <Library entries={entries} label="Books" variant="books" />;
}
