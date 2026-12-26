<script setup>
import { computed } from "vue";
import { NCollapseItem, NForm, NInput, NInputNumber, NSwitch } from "naive-ui";

import { MIRROR_CAPTURE_ORIENTATIONS, MIRROR_RESOLUTIONS } from "../../utils/mirror-cast-constants.js";
import { useVideoEncoderOptions } from "../../composables/useVideoEncoderOptions.js";
import MirrorSearchableSelect from "./MirrorSearchableSelect.vue";
import MirrorSettingRow from "./MirrorSettingRow.vue";

const props = defineProps({
  video: {
    type: Object,
    required: true,
  },
  videoEncoders: {
    type: Array,
    required: true,
  },
  encodersLoading: {
    type: Boolean,
    default: false,
  },
  encodersError: {
    type: String,
    default: "",
  },
});

const { options: encoderOptions } = useVideoEncoderOptions(computed(() => props.videoEncoders));

const resolutionOptions = computed(() =>
  MIRROR_RESOLUTIONS.map((item) => ({ label: item.label, value: item.value })),
);

const orientationOptions = computed(() =>
  MIRROR_CAPTURE_ORIENTATIONS.map((item) => ({ label: item.label, value: item.value })),
);

const resolutionHint = computed(() => {
  const item = MIRROR_RESOLUTIONS.find((entry) => entry.value === props.video.resolution);
  if (!item || item.maxSize === 0) {
    return "No long-edge limit; the device's native resolution is used.";
  }
  return `Encoded long edge capped at ${item.maxSize}px, scaled proportionally.`;
});

const encoderHelp = computed(() => {
  if (props.encodersLoading) {
    return "Loading the encoder list from the device (up to ~15 seconds)…";
  }
  if (props.encodersError) {
    return props.encodersError;
  }
  if (!encoderOptions.value.length) {
    return "No encoders retrieved; make sure the device is connected and refresh the page.";
  }
  if (encoderOptions.value.some((item) => item.unsupported)) {
    return "The web client can currently only decode H.264; H.265/AV1 entries are greyed out. Use the scrcpy/escrcpy desktop client if you need those codecs.";
  }
  return "The first entry in the list is the default; prefer H.264 entries for web casting.";
});
</script>

<template>
  <NCollapseItem title="Video" name="video">
    <NForm size="small" :show-label="true" label-placement="left">
      <MirrorSettingRow
        label="Disable video (audio only)"
        help="When on, the canvas shows an audio waveform; requires Android 11+. See the Audio section for audio options."
        variant="checkbox"
      >
        <template #control>
          <NSwitch v-model:value="video.disabled" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow label="Video encoder" :help="encoderHelp">
        <MirrorSearchableSelect
          v-model:value="video.encoder"
          :options="encoderOptions"
          :disabled="video.disabled || !encoderOptions.length"
          placeholder="Select an encoder"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Bit rate (Mbps)"
        help="Maps to scrcpy --video-bit-rate; higher means better quality and more bandwidth."
      >
        <NInputNumber
          v-model:value="video.bitRateMbps"
          :min="1"
          :max="100"
          :step="0.5"
          :disabled="video.disabled"
          style="width: 100%"
        />
      </MirrorSettingRow>

      <MirrorSettingRow label="Frame rate (fps)" help="Maps to --max-fps; caps the encoded frame rate.">
        <NInputNumber
          v-model:value="video.maxFps"
          :min="1"
          :max="120"
          :step="1"
          :disabled="video.disabled"
          style="width: 100%"
        />
      </MirrorSettingRow>

      <MirrorSettingRow label="Resolution" :help="resolutionHint">
        <MirrorSearchableSelect
          v-model:value="video.resolution"
          :options="resolutionOptions"
          :disabled="video.disabled"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Crop region"
        help="Maps to scrcpy --crop, format width:height:x:y, e.g. 1080:1920:0:0; sent over WebSocket."
      >
        <NInput
          v-model:value="video.crop"
          placeholder="width:height:x:y"
          :disabled="video.disabled"
          spellcheck="false"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Display orientation (capture)"
        help="Maps to --display-orientation: rotates the encoded video (not just the browser preview). 0° follows the device; takes effect after ~1 second."
      >
        <MirrorSearchableSelect
          v-model:value="video.captureOrientation"
          :options="orientationOptions"
          :disabled="video.disabled"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Key frame interval (seconds)"
        help="I-frame interval; sent over WebSocket after connecting; some devices may ignore it."
      >
        <NInputNumber
          v-model:value="video.iFrameInterval"
          :min="1"
          :max="60"
          :step="1"
          :disabled="video.disabled"
          style="width: 100%"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Preview rotation (°)"
        help="Rotates only the browser preview canvas; change Display orientation (capture) to rotate the cast video."
      >
        <NInputNumber
          v-model:value="video.rotationDeg"
          :min="0"
          :max="360"
          :step="90"
          :disabled="video.disabled"
          style="width: 100%"
        />
      </MirrorSettingRow>
    </NForm>
  </NCollapseItem>
</template>
