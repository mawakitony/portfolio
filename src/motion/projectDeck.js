import gsap from "gsap";

const THRESHOLD = 110;
const SPEED = 0.65;
const TAP = 4;

export function attachProjectDeck(root, { onAdvance, onDone, reduced }) {
  if (!root || reduced) return () => {};
  let pointer = null;
  let origin = null;
  let locked = "";
  let x = 0;
  let y = 0;
  let rot = 0;
  let vx = 0;
  let last = null;
  let dragged = false;
  let travel = 0;
  let frame = 0;
  let card = null;
  let suppressTimer = 0;

  function topCard() {
    return root.querySelector("[data-top]");
  }

  function paint() {
    frame = 0;
    if (!card) return;
    card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function resetCard(node) {
    if (!node) return;
    node.style.transition = "none";
    node.style.transform = "";
    node.classList.remove("is-leaving");
  }

  function clearSuppress() {
    dragged = false;
    delete root.dataset.dragged;
  }

  function markMoved() {
    dragged = true;
    root.dataset.dragged = "1";
  }

  function holdSuppress() {
    markMoved();
    window.clearTimeout(suppressTimer);
    suppressTimer = window.setTimeout(clearSuppress, 800);
  }

  function onDown(event) {
    if (pointer !== null) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    card = topCard();
    if (!card || !card.contains(event.target)) return;
    pointer = event.pointerId;
    origin = { x: event.clientX, y: event.clientY };
    last = { x: event.clientX, t: performance.now() };
    locked = "";
    x = 0;
    y = 0;
    rot = 0;
    vx = 0;
    travel = 0;
    dragged = false;
    card.classList.remove("is-nudge");
    card.style.transition = "none";
    gsap.killTweensOf(card);
  }

  function onMove(event) {
    if (event.pointerId !== pointer || !origin || !card) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    travel = Math.max(travel, Math.hypot(dx, dy));
    if (!locked) {
      if (travel < TAP) return;
      locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (locked === "y") {
        holdSuppress();
        pointer = null;
        origin = null;
        card = null;
        return;
      }
      card.setPointerCapture?.(event.pointerId);
    }
    const now = performance.now();
    const dt = Math.max(16, now - last.t);
    vx = (event.clientX - last.x) / dt;
    last = { x: event.clientX, t: now };
    x = dx;
    y = dy * 0.2;
    rot = Math.max(-40, Math.min(40, x * 0.06));
    if (travel > TAP) markMoved();
    schedule();
  }

  function settle(node, fly) {
    const dir = x < 0 ? -1 : 1;
    gsap.killTweensOf(node);
    node.style.transition = "none";
    if (fly) {
      node.style.transition = "transform 450ms var(--ease)";
      node.style.transform = `translate3d(${dir * (window.innerWidth + 80)}px, ${y}px, 0) rotate(${dir * 18}deg)`;
      onAdvance(dir);
      let closed = false;
      const done = () => {
        if (closed) return;
        closed = true;
        node.removeEventListener("transitionend", done);
        resetCard(node);
        onDone?.();
      };
      node.addEventListener("transitionend", done);
      window.setTimeout(done, 520);
      return;
    }
    gsap.set(node, { x, y, rotation: rot });
    gsap.to(node, {
      x: 0,
      y: 0,
      rotation: 0,
      duration: 1,
      ease: "elastic.out(1, 0.6)",
      overwrite: true,
      onComplete: () => {
        if (topCard() === node) gsap.set(node, { clearProps: "transform" });
      },
    });
  }

  function onUp(event) {
    if (event.pointerId !== pointer) return;
    const node = card;
    const fly = locked === "x" && (Math.abs(x) > THRESHOLD || Math.abs(vx) > SPEED);
    const moved = travel > TAP;
    pointer = null;
    origin = null;
    card = null;
    locked = "";
    if (moved) holdSuppress();
    if (!node) return;
    if (fly || dragged) settle(node, fly);
    else node.style.transform = "";
  }

  function onClick(event) {
    if (root.dataset.dragged !== "1" && !dragged) return;
    event.preventDefault();
    event.stopPropagation();
    window.clearTimeout(suppressTimer);
    clearSuppress();
  }

  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("click", onClick, true);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    window.clearTimeout(suppressTimer);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onUp);
    root.removeEventListener("click", onClick, true);
  };
}
