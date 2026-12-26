<script setup>
/**
 * Empty-state card: icon + title + description + primary action.
 * Unifies the "no data" presentation across panels; copy is passed in by the caller as i18n results - the component holds no text.
 */
defineProps({
  icon: {
    type: [Object, Function],
    default: null,
  },
  title: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  actionLabel: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["action"]);
</script>

<template>
  <div class="empty-state-card">
    <span v-if="icon" class="empty-state-card__icon" aria-hidden="true">
      <component :is="icon" :size="30" :stroke-width="1.6" />
    </span>
    <h3 v-if="title" class="empty-state-card__title">{{ title }}</h3>
    <p v-if="description" class="empty-state-card__desc">{{ description }}</p>
    <button
      v-if="actionLabel"
      type="button"
      class="empty-state-card__action"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>
