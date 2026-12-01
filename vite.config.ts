import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative asset paths, so the build also works from a sub-folder.
  base: "./",
  server: { port: 5173, strictPort: true },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
