export function attachWordmark(root, { reveal, wave }) {
  if (!root) return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    root.classList.remove("is-reveal");
    return () => {};
  }
  const letters = () => root.querySelectorAll(".wm-i");
  let tween;
  let observer;
  let cancelled = false;

  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const onEnter = () => {
    import("gsap").then(({ default: gsap }) => {
      if (cancelled) return;
      gsap.killTweensOf(letters());
      gsap.to(letters(), {
        keyframes: [
          { skewX: 18, duration: 0.18 },
          { skewX: 0, duration: 0.32 },
        ],
        stagger: 0.04,
        ease: "power2.out",
        overwrite: true,
      });
    });
  };

  if (wave && fine) root.addEventListener("mouseenter", onEnter);

  if (reveal) {
    const play = () => {
      import("gsap").then(({ default: gsap }) => {
        if (cancelled) return;
        tween = gsap.fromTo(
          letters(),
          { yPercent: 120 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.04,
            ease: "power3.out",
            overwrite: true,
            onComplete: () => root.classList.remove("is-reveal"),
          }
        );
      });
    };
    const rect = root.getBoundingClientRect();
    const visible = rect.bottom > 0 && rect.top < window.innerHeight;
    if (visible) {
      root.classList.remove("is-reveal");
    } else {
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        play();
      }, { threshold: 0.4 });
      observer.observe(root);
    }
  }

  return () => {
    cancelled = true;
    tween?.kill();
    observer?.disconnect();
    root.removeEventListener("mouseenter", onEnter);
  };
}
