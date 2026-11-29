import { onUnmounted, watch } from "vue";

const motion = {
  gsap: null,
  ScrollTrigger: null,
  lenis: null,
  ready: false,
};

const readyListeners = new Set();

export function getLenis() {
  return motion.lenis;
}

export function getMotion() {
  return motion;
}

export function onMotionReady(callback) {
  if (motion.ready) {
    callback(motion);
    return () => {};
  }
  readyListeners.add(callback);
  return () => readyListeners.delete(callback);
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useSmoothScroll(enabled) {
  let lenis;
  let gsap;
  let ticker;
  let idleId;
  let loadHandler;
  let fallbackId;

  async function start() {
    if (motion.ready || reducedMotion()) return;
    const [{ default: Lenis }, gsapModule, { ScrollTrigger }] = await Promise.all([
      import("lenis"),
      import("gsap"),
      import("gsap/ScrollTrigger"),
    ]);
    await import("lenis/dist/lenis.css");
    if (!enabled.value || reducedMotion()) return;
    gsap = gsapModule.default;
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    ticker = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);
    motion.gsap = gsap;
    motion.ScrollTrigger = ScrollTrigger;
    motion.lenis = lenis;
    motion.ready = true;
    document.documentElement.classList.add("motion-ready");
    readyListeners.forEach((callback) => callback(motion));
    readyListeners.clear();
  }

  function cancelSchedule() {
    if (idleId != null && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
    idleId = undefined;
    if (fallbackId != null) window.clearTimeout(fallbackId);
    fallbackId = undefined;
    if (loadHandler) window.removeEventListener("load", loadHandler);
    loadHandler = undefined;
  }

  function schedule() {
    cancelSchedule();
    const queue = () => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(() => start(), { timeout: 2000 });
        return;
      }
      fallbackId = window.setTimeout(() => start(), 200);
    };
    if (document.readyState === "complete") {
      queue();
      return;
    }
    loadHandler = queue;
    window.addEventListener("load", loadHandler, { once: true });
  }

  function stop() {
    cancelSchedule();
    if (gsap && ticker) gsap.ticker.remove(ticker);
    lenis?.destroy();
    if (motion.lenis === lenis) {
      motion.lenis = null;
      motion.ready = false;
      document.documentElement.classList.remove("motion-ready");
    }
    lenis = undefined;
    ticker = undefined;
  }

  watch(enabled, (on) => (on ? schedule() : stop()), { immediate: true });
  onUnmounted(stop);
}
