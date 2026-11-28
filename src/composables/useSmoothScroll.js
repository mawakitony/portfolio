import { onUnmounted, watch } from "vue";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export function useSmoothScroll(enabled) {
  let lenis;
  let gsap;
  let ticker;

  async function start() {
    if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap = (await import("gsap")).default;
    const { ScrollTrigger } = await import("gsap/ScrollTrigger");
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    ticker = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);
  }

  function stop() {
    if (gsap && ticker) gsap.ticker.remove(ticker);
    lenis?.destroy();
    lenis = undefined;
    ticker = undefined;
  }

  watch(enabled, (on) => (on ? start() : stop()), { immediate: true });
  onUnmounted(stop);
}
