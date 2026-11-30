import { onBeforeUnmount, onMounted, unref } from "vue";
import { ensureScrollTrigger, onMotionReady } from "./useSmoothScroll";

export function useReveal(rootRef) {
  const contexts = [];
  const seen = new WeakSet();
  let stopReady = () => {};
  let observer;
  let imageHandler;

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function onScreen(el) {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
  }

  function bind(gsap, ScrollTrigger) {
    const root = unref(rootRef);
    if (!root || reducedMotion()) return;
    const reveals = [...root.querySelectorAll("[data-reveal]")].filter((el) => !seen.has(el));
    const staggers = [...root.querySelectorAll("[data-reveal-stagger]")].filter((el) => !seen.has(el) && el.children.length);
    if (!reveals.length && !staggers.length) return;
    contexts.push(
      gsap.context(() => {
        reveals.forEach((el) => {
          seen.add(el);
          if (onScreen(el)) return;
          gsap.fromTo(
            el,
            { y: 32, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.9,
              ease: "expo.out",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            }
          );
        });
        staggers.forEach((el) => {
          seen.add(el);
          const children = [...el.children].filter((child) => !onScreen(child));
          if (!children.length) return;
          gsap.fromTo(
            children,
            { y: 32, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.9,
              stagger: 0.08,
              ease: "expo.out",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            }
          );
        });
      }, root)
    );
    ScrollTrigger.refresh();
  }

  onMounted(() => {
    stopReady = onMotionReady(({ gsap }) => {
      ensureScrollTrigger().then((ScrollTrigger) => {
        const root = unref(rootRef);
        if (!root || !ScrollTrigger) return;
        bind(gsap, ScrollTrigger);
        observer = new MutationObserver(() => bind(gsap, ScrollTrigger));
        observer.observe(root, { childList: true, subtree: true });
        imageHandler = (event) => {
          if (event.target?.tagName === "IMG") ScrollTrigger.refresh();
        };
        root.addEventListener("load", imageHandler, true);
      });
    });
  });

  onBeforeUnmount(() => {
    stopReady();
    observer?.disconnect();
    const root = unref(rootRef);
    if (root && imageHandler) root.removeEventListener("load", imageHandler, true);
    contexts.forEach((context) => context.revert());
  });
}
