import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    alias: {
      "cloudflare:workers": path.resolve(import.meta.dirname, "worker/__mocks__/cloudflare_workers.ts"),
    },
  },
});
