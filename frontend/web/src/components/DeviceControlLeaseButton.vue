<script setup>
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";

import { requestConfirm } from "../utils/confirm-dialog.js";

import AppIcon from "./AppIcon.vue";
import { buildControlLabel, useDeviceControl } from "../composables/useDeviceControl.js";
import { logWarn } from "../utils/app-event-logger.js";

/**
 * Device control lease button (T-422).
 *
 * Why it is a separate component: lease acquire/heartbeat/release and the copy only concern
 * this one device; putting it inside DeviceWorkspace would bloat a 600-line page further and
 * prevent reuse in the gallery. The read-only state is emitted upward (update:readonly) and
 * the workspace decides which toolbar buttons to disable.
 */
const props = defineProps({
  device: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["update:readonly", "update:holder"]);

const { t } = useI18n();

const lease = useDeviceControl({
  getSerial: () => props.device?.serial ?? "",
  getLabel: () => buildControlLabel(props.device?.displayName ?? props.device?.serial),
});

const holderName = computed(
  () => lease.holderLabel.value || t("devices.control.anonymousHolder"),
);

// Held by someone else means read-only. In advisory mode the server does not block, but the UI should not let two people click blindly at the same screen.
const readonly = computed(() => Boolean(lease.control.value?.held) && !lease.mine.value);

watch(readonly, (value) => emit("update:readonly", value), { immediate: true });
watch(holderName, (value) => emit("update:holder", value), { immediate: true });

watch(
  () => lease.error.value,
  (message) => {
    // Failure reasons (e.g. "device is controlled by another session") go to the app log,
    // not silently swallowed; the UI already expresses state via button text, so no extra toast.
    if (message) {
      logWarn("device", "control.lease.error", message, { deviceSerial: props.device?.serial });
    }
  },
);

const button = computed(() => {
  if (lease.busy.value && !lease.control.value) {
    return {
      label: t("devices.control.syncing"),
      title: t("devices.control.syncingTitle"),
      tone: "busy",
      disabled: true,
      onClick: null,
    };
  }

  if (lease.mine.value) {
    return {
      label: t("devices.control.release"),
      title: t("devices.control.releaseTitle"),
      tone: "mine",
      disabled: lease.busy.value,
      onClick: () => void lease.release(),
    };
  }

  if (readonly.value) {
    return {
      label: t("devices.control.heldBy", { name: holderName.value }),
      title: t("devices.control.heldByTitle"),
      tone: "other",
      disabled: lease.busy.value,
      onClick: handleTakeOver,
    };
  }

  return {
    label: t("devices.control.acquire"),
    title: t("devices.control.acquireTitle"),
    tone: "free",
    disabled: lease.busy.value,
    onClick: () => void lease.acquire(),
  };
});

async function handleTakeOver() {
  // Taking over interrupts the other party's in-progress operation, so it needs a second confirmation; the confirm copy includes the holder label
  const confirmed = await requestConfirm({
    message: t("devices.control.takeOverConfirm", { name: holderName.value }),
    danger: true,
  });

  if (!confirmed) {
    return;
  }

  await lease.takeOver();
}
</script>

<template>
  <button
    type="button"
    class="device-workspace__action device-workspace__action--lease"
    :class="`device-workspace__action--lease-${button.tone}`"
    :disabled="button.disabled"
    :title="button.title"
    :aria-pressed="button.tone === 'mine'"
    @click="button.onClick?.($event)"
  >
    <span class="device-workspace__action-icon" aria-hidden="true">
      <AppIcon name="shield" variant="toolbar" />
    </span>
    <span class="device-workspace__action-label">{{ button.label }}</span>
  </button>
</template>
