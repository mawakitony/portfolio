const THRESHOLD = 110;
const SPEED = 0.65;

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
  let frame = 0;
  let card = null;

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
    dragged = false;
    card.style.transition = "none";
  }

  function onMove(event) {
    if (event.pointerId !== pointer || !origin || !card) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (!locked) {
      if (Math.hypot(dx, dy) < 8) return;
      locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (locked === "y") {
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
    rot = Math.max(-18, Math.min(18, vx * 22));
    if (Math.abs(dx) > 8) dragged = true;
    schedule();
  }

  function settle(node, fly) {
    const dir = x < 0 ? -1 : 1;
    node.style.transition = fly
      ? "transform 450ms var(--ease)"
      : "transform 520ms cubic-bezier(0.2, 1.35, 0.4, 1)";
    if (fly) {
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
    x = 0;
    y = 0;
    rot = 0;
    node.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
    const done = () => {
      node.removeEventListener("transitionend", done);
      if (topCard() === node) node.style.transform = "";
    };
    node.addEventListener("transitionend", done);
  }

  function onUp(event) {
    if (event.pointerId !== pointer) return;
    const node = card;
    const fly = locked === "x" && (Math.abs(x) > THRESHOLD || Math.abs(vx) > SPEED);
    pointer = null;
    origin = null;
    card = null;
    locked = "";
    if (!node) return;
    if (fly || dragged) settle(node, fly);
    else node.style.transform = "";
  }

  function onClick(event) {
    if (!dragged) return;
    event.preventDefault();
    event.stopPropagation();
    dragged = false;
  }

  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("click", onClick, true);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onUp);
    root.removeEventListener("click", onClick, true);
  };
}
