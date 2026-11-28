<template>
  <div class="ui-browser">
    <div class="ui-browser-bar">
      <span class="ui-browser-dot"></span>
      <span class="ui-browser-dot"></span>
      <span class="ui-browser-dot"></span>
      <span class="ui-browser-url"><slot name="url">mawaki.studio</slot></span>
    </div>
    <div class="ui-browser-stage">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ui-browser {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--paper);
  box-shadow: 0 24px 60px color-mix(in srgb, var(--ink) 8%, transparent);
}

.ui-browser-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  background: var(--surface-2);
}

.ui-browser-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--ink) 22%, transparent);
}

.ui-browser-url {
  margin-left: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.ui-browser-stage {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--surface-2);
}

.ui-browser-stage :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
</style>
