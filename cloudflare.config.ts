import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "rose-thornbush-dev",
    compatibilityDate: "2026-12-17",
    observability: {
      enabled: true,
    },
  },
});
