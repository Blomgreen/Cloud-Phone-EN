<script setup>
/**
 * The header of the Add Device dialog (extracted from AddDeviceModal in T-430).
 * Title/subtitle switch by current step; unknown steps (platforms, harmony-usb, android-qr) use the
 * default copy, exactly matching the ternary chain before the split - the order here is the original priority.
 */
import { useI18n } from "vue-i18n";

const props = defineProps({
  step: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["close"]);

const { t } = useI18n();
</script>

<template>
  <header class="add-device-modal__header">
    <div>
      <h2>
        {{
          props.step === "android-usb"
            ? t("devices.addDeviceModal.usb.title")
            : props.step === "android-pair-code"
              ? t("devices.addDeviceModal.pairCode.title")
              : props.step === "android-direct"
                ? t("devices.addDeviceModal.directConnect.title")
                : props.step === "apple-connect"
                  ? t("devices.addDeviceModal.apple.title")
                  : t("devices.addDeviceModal.title")
        }}
      </h2>
      <p>
        {{
          props.step === "android-usb"
            ? t("devices.addDeviceModal.usb.desc")
            : props.step === "android-pair-code"
              ? t("devices.addDeviceModal.pairCode.desc")
              : props.step === "android-direct"
                ? t("devices.addDeviceModal.directConnect.desc")
                : props.step === "apple-connect"
                  ? t("devices.addDeviceModal.apple.desc")
                  : t("devices.addDeviceModal.desc")
        }}
      </p>
    </div>
    <button
      type="button"
      class="add-device-modal__close"
      :aria-label="t('devices.addDeviceModal.close')"
      @click="emit('close')"
    >
      ×
    </button>
  </header>
</template>
