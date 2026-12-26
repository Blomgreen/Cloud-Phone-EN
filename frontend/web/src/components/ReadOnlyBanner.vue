<script setup>
/**
 * Read-only share banner.
 * Placed at the very top of the console (above ConsoleLayout): a viewer must immediately know
 * "this is not my admin console, but a time-limited viewing granted by someone else",
 * otherwise they might think the UI is broken.
 */
import { Eye } from "lucide-vue-next";
import { useI18n } from "vue-i18n";

defineProps({
  // Note name for the share link; the backend allows it to be empty at creation (falls back to "Read-only share")
  label: {
    type: String,
    default: "",
  },
});

const { t } = useI18n();
</script>

<template>
  <div class="read-only-banner" role="status">
    <span class="read-only-banner__icon" aria-hidden="true">
      <Eye :size="18" :stroke-width="1.8" />
    </span>
    <div class="read-only-banner__text">
      <strong>{{ t("access.bannerTitle") }}</strong>
      <p>
        {{ t("access.bannerDesc", { label: label || t("access.bannerFallbackLabel") }) }}
      </p>
    </div>
  </div>
</template>
