import { onMounted } from "vue";

export function useCursorBadge() {
  onMounted(() => {
    const start = () => {
      import("../motion/cursorBadge.js").then((mod) => mod.ensureCursorBadge());
    };
    if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 1500 });
    else window.setTimeout(start, 400);
  });
}
