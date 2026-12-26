<script setup>
import { computed } from "vue";

/**
 * Skeleton card: pure CSS shimmer (no dependencies), used as a first-paint/loading placeholder.
 * When count > 1 it lays out in the same adaptive grid as the device gallery, avoiding a layout jump when loading finishes.
 */
const props = defineProps({
  count: {
    type: Number,
    default: 1,
  },
  height: {
    type: [String, Number],
    default: "14rem",
  },
  /** Screen-reader hint text (optional); the card itself is aria-hidden */
  label: {
    type: String,
    default: "",
  },
});

const cardCount = computed(() => Math.max(1, Math.floor(Number(props.count) || 1)));

const cardStyle = computed(() => ({
  "--skeleton-card-height":
    typeof props.height === "number" ? `${props.height}px` : props.height || "14rem",
}));
</script>

<template>
  <div
    class="skeleton-grid"
    role="status"
    aria-busy="true"
    :aria-label="label || undefined"
  >
    <div
      v-for="index in cardCount"
      :key="index"
      class="skeleton-card"
      :style="cardStyle"
      aria-hidden="true"
    >
      <span class="skeleton-card__media" />
      <span class="skeleton-card__line skeleton-card__line--wide" />
      <span class="skeleton-card__line skeleton-card__line--narrow" />
    </div>
  </div>
</template>
