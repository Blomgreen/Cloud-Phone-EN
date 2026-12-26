<script setup>
import { computed } from "vue";
import { NModal } from "naive-ui";

import UiButton from "../ui/UiButton.vue";

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  detail: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:show", "close-window", "switch-mirror", "retry"]);

const bodyText = computed(() => {
  const detail = String(props.detail || "").trim();
  if (detail.includes("does not allow creating a virtual display")) {
    return detail;
  }
  return (
    "The device system does not allow creating a virtual display (common on Android 15 and some Huawei models missing the ADD_TRUSTED_DISPLAY permission)."
    + "Multi-app independent windows rely on a virtual display, so they cannot be used on this device."
    + (detail ? `\n\nTechnical details: ${detail}` : "")
  );
});

function closeModal() {
  emit("update:show", false);
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    title="Unable to create a virtual display"
    :mask-closable="false"
    style="width: min(460px, 92vw)"
    @update:show="(open) => emit('update:show', open)"
  >
    <p class="multi-app-vd-error__body">{{ bodyText }}</p>
    <ul class="multi-app-vd-error__tips">
      <li>You can switch to Mirror casting to control the main screen</li>
      <li>Or wait for a vendor system update (official scrcpy regains this permission on Android 16+)</li>
      <li>On some models, unlocking the screen and retrying may help</li>
    </ul>
    <div class="multi-app-vd-error__actions">
      <UiButton
        variant="ghost"
        @click="
          closeModal();
          emit('close-window');
        "
      >
        Close window
      </UiButton>
      <UiButton
        variant="ghost"
        @click="
          closeModal();
          emit('retry');
        "
      >
        Retry
      </UiButton>
      <UiButton
        variant="primary"
        @click="
          closeModal();
          emit('switch-mirror');
        "
      >
        Switch to mirror casting
      </UiButton>
    </div>
  </NModal>
</template>

<style scoped>
.multi-app-vd-error__body {
  margin: 0 0 0.85rem;
  color: var(--muted);
  line-height: 1.55;
  font-size: 0.92rem;
  white-space: pre-wrap;
}

.multi-app-vd-error__tips {
  margin: 0 0 1.1rem;
  padding-left: 1.15rem;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.5;
}

.multi-app-vd-error__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.55rem;
}
</style>
