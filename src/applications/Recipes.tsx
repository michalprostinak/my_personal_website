import entries from "virtual:recipes";
import { Library } from "./Library";
export default function Recipes() {
  return <Library entries={entries} label="Recipes" />;
}
