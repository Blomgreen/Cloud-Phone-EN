<script setup>
/**
 * The selection action area in the group-control page header (extracted from GroupControlPanel in T-430).
 * It only shows the count and three buttons; selection state stays with the parent, and intent is passed back via events.
 */
import { useI18n } from "vue-i18n";

import AppIcon from "../AppIcon.vue";
import UiButton from "../ui/UiButton.vue";

const props = defineProps({
  // Whether the grid has devices: with no devices, hide Select all / Invert / plus, same as before the split
  hasGrid: {
    type: Boolean,
    default: false,
  },
  activeCount: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(["select-all", "deselect-all", "request-picker"]);

const { t } = useI18n();
</script>

<template>
  <span v-if="props.hasGrid" class="status-pill">
    {{ t("groupControl.deviceCount", { count: props.activeCount }) }}
  </span>
  <template v-if="props.hasGrid">
    <UiButton variant="ghost" size="small" @click="emit('select-all')">
      {{ t("groupControl.selectAll") }}
    </UiButton>
    <UiButton variant="ghost" size="small" @click="emit('deselect-all')">
      {{ t("groupControl.deselectAll") }}
    </UiButton>
  </template>
  <button
    type="button"
    class="panel-header__add-device"
    :aria-label="t('groupControl.addDevice')"
    :title="t('groupControl.addDevice')"
    @click="emit('request-picker')"
  >
    <AppIcon name="plus" />
  </button>
</template>
