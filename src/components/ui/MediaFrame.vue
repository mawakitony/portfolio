<template>
  <PhoneFrame v-if="portrait">
    <img
      :src="src"
      :srcset="srcset"
      :sizes="sizes"
      :width="width"
      :height="height"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
    />
  </PhoneFrame>
  <BrowserFrame v-else>
    <template #url>{{ url }}</template>
    <img
      :src="src"
      :srcset="srcset"
      :sizes="sizes"
      :width="width"
      :height="height"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
    />
  </BrowserFrame>
</template>

<script setup>
import { computed } from "vue";
import BrowserFrame from "./BrowserFrame.vue";
import PhoneFrame from "./PhoneFrame.vue";

const props = defineProps({
  src: { type: String, default: "" },
  srcset: { type: String, default: undefined },
  sizes: { type: String, default: undefined },
  width: { type: Number, default: 0 },
  height: { type: Number, default: 0 },
  alt: { type: String, default: "" },
  url: { type: String, default: "" },
  eager: { type: Boolean, default: false },
});

const portrait = computed(() => props.width > 0 && props.height > 0 && props.width < props.height);
</script>
