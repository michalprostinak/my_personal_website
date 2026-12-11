import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { contentPlugin } from "./scripts/content.mjs";
export default defineConfig({ plugins: [react(), contentPlugin()] });
