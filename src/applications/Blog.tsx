import entries from "virtual:journal";
import { Library } from "./Library";
export default function Blog() {
  return <Library entries={entries} label="Journal" />;
}
