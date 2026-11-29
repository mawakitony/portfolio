import { onUnmounted, watch } from "vue";

let activeLenis = null;

export function getLenis() {
  return activeLenis;
}

export function useSmoothScroll(enabled) {
  let lenis;
  let gsap;
  let ticker;
  let idleId;
  let loadHandler;

  async function start() {
    if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [{ default: Lenis }, gsapModule, { ScrollTrigger }] = await Promise.all([
      import("lenis"),
      import("gsap"),
      import("gsap/ScrollTrigger"),
    ]);
    await import("lenis/dist/lenis.css");
    if (!enabled.value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap = gsapModule.default;
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis();
    activeLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    ticker = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);
  }

  function cancelSchedule() {
    if (idleId != null && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
    idleId = undefined;
    if (loadHandler) window.removeEventListener("load", loadHandler);
    loadHandler = undefined;
  }

  function schedule() {
    cancelSchedule();
    const run = () => start();
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(run, { timeout: 2000 });
      return;
    }
    if (document.readyState === "complete") {
      run();
      return;
    }
    loadHandler = run;
    window.addEventListener("load", loadHandler, { once: true });
  }

  function stop() {
    cancelSchedule();
    if (gsap && ticker) gsap.ticker.remove(ticker);
    lenis?.destroy();
    if (activeLenis === lenis) activeLenis = null;
    lenis = undefined;
    ticker = undefined;
  }

  watch(enabled, (on) => (on ? schedule() : stop()), { immediate: true });
  onUnmounted(stop);
}
