<script setup>
/**
 * Two-line pairing result display (extracted from AddDeviceModal in T-430).
 * The pair-code and QR paths share the same "pairing result / connect result" copy; extracting it avoids two drifting copies.
 */
import { useI18n } from "vue-i18n";

const props = defineProps({
  result: {
    type: Object,
    required: true,
  },
});

const { t } = useI18n();
</script>

<template>
  <div class="add-device-modal__pair-result">
    <p :class="props.result.ok ? 'result-ok' : 'result-fail'">
      {{
        props.result.ok
          ? t("devices.addDeviceModal.pairCode.pairSuccess")
          : t("devices.addDeviceModal.pairCode.pairFailed")
      }}
      ：{{ props.result.message }}
    </p>
    <p :class="props.result.connectOk ? 'result-ok' : 'result-fail'">
      {{
        props.result.connectOk
          ? t("devices.addDeviceModal.pairCode.connectSuccess")
          : t("devices.addDeviceModal.pairCode.connectFailed")
      }}
      ：{{ props.result.connectMessage }}
    </p>
  </div>
</template>
