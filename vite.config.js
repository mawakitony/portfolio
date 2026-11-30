import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import { visualizer } from "rollup-plugin-visualizer";
import { fontPreloadPlugin } from "./scripts/font-preload.mjs";
import { heroPreloadPlugin } from "./scripts/hero-preload.mjs";

export default defineConfig(({ mode }) => ({
  plugins: [
    vue(),
    heroPreloadPlugin(mode, loadEnv),
    fontPreloadPlugin(),
    visualizer({
      filename: "dist/bundle-stats.json",
      template: "raw-data",
      gzipSize: true,
    }),
  ],
  base: "./",
  server: {
    port: 5173,
  },
  build: {
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter((dep) => !/admin|login|auth|mediaUpload|browser-image|projectDeck|cursorBadge|countUp|PosterLightbox/i.test(dep));
      },
    },
  },
}));
