<script setup>
import { computed, watch } from "vue";
import { NCollapseItem, NForm, NInputNumber, NSwitch } from "naive-ui";
import MirrorSearchableSelect from "./MirrorSearchableSelect.vue";

import { AUDIO_BITRATE_PRESETS_KBPS, MIRROR_AUDIO_SOURCES } from "../../utils/mirror-audio-constants.js";
import {
  ANDROID_SDK_AUDIO_DUP_MIN,
  isAudioDupSupported,
  parseDeviceSdk,
} from "../../utils/mirror-audio-platform.js";
import MirrorSettingRow from "./MirrorSettingRow.vue";

const props = defineProps({
  audio: {
    type: Object,
    required: true,
  },
  audioCodeOptions: {
    type: Array,
    required: true,
  },
  audioSources: {
    type: Array,
    required: true,
  },
  deviceSdk: {
    type: [Number, String],
    default: 0,
  },
  videoDisabled: {
    type: Boolean,
    default: false,
  },
  encodersLoading: {
    type: Boolean,
    default: false,
  },
});

const sdk = computed(() => parseDeviceSdk(props.deviceSdk));
const audioDupSupported = computed(() => isAudioDupSupported(props.deviceSdk));

const filteredAudioSources = computed(() => {
  const list = props.audioSources?.length ? props.audioSources : MIRROR_AUDIO_SOURCES;

  if (sdk.value > 0 && sdk.value < ANDROID_SDK_AUDIO_DUP_MIN) {
    return list.filter((item) => item.value !== "playback");
  }

  return list;
});

const audioActive = computed(() => props.videoDisabled || !props.audio.disabled);
const fieldsDisabled = computed(() => !audioActive.value);

const sourceOptions = computed(() =>
  filteredAudioSources.value.map((item) => ({ label: item.label, value: item.value })),
);

const audioCodeSelectOptions = computed(() =>
  props.audioCodeOptions.map((item) => ({ label: item.label, value: item.value })),
);

const bitRateOptions = computed(() =>
  AUDIO_BITRATE_PRESETS_KBPS.map((item) => ({ label: item.label, value: item.value })),
);

const webPcmHelp = computed(() => {
  const sdkHint =
    sdk.value > 0 && sdk.value < ANDROID_SDK_AUDIO_DUP_MIN
      ? `This device SDK ${sdk.value}: --audio-dup / playback requires Android 13 (SDK ${ANDROID_SDK_AUDIO_DUP_MIN})+; without duplication the phone stays muted and only the browser plays audio.`
      : "";

  if (!props.videoDisabled) {
    return ["Web casting sends PCM to the browser alongside video.", sdkHint].filter(Boolean).join(" ");
  }

  return ["Audio-only mode: 48 kHz stereo PCM played over WebSocket.", sdkHint].filter(Boolean).join(" ");
});

const audioDupHelp = computed(() => {
  if (!audioDupSupported.value && sdk.value > 0) {
    return `Requires Android 13 (SDK ${ANDROID_SDK_AUDIO_DUP_MIN}) or above; only the browser will produce sound on this device.`;
  }
  if (audioDupSupported.value) {
    return "When on, uses the playback source so the phone and the browser play audio together; when off, only the browser plays.";
  }
  return "Duplicates audio played on the device back to its speakers (requires Android 13+ and the playback source).";
});

const audioCodeHelp = computed(() => {
  if (props.encodersLoading) {
    return "Loading the device audio encoders…";
  }
  return "Maps to --audio-code; web casting transmits PCM, so this mainly aligns the desktop scrcpy configuration.";
});

watch(audioDupSupported, (supported) => {
  if (!supported) {
    props.audio.audioDup = false;
  }

  if (sdk.value > 0 && sdk.value < ANDROID_SDK_AUDIO_DUP_MIN && props.audio.source === "playback") {
    props.audio.source = "output";
  }
});
</script>

<template>
  <NCollapseItem title="Audio" name="audio" :disabled="fieldsDisabled && !videoDisabled">
    <NForm size="small" label-placement="left">
      <MirrorSettingRow label="Transport notes" variant="banner" :help="webPcmHelp" />

      <MirrorSettingRow
        v-if="!videoDisabled"
        label="Disable audio"
        help="Maps to --no-audio; when off, only video is transmitted."
        variant="checkbox"
      >
        <template #control>
          <!-- Must stay clickable: when fieldsDisabled the other fields are greyed out; if this were also disabled, "Disable audio" could never be turned back off -->
          <NSwitch v-model:value="audio.disabled" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Duplicate audio to device"
        :help="audioDupHelp"
        variant="checkbox"
      >
        <template #control>
          <NSwitch
            v-model:value="audio.audioDup"
            :disabled="fieldsDisabled || !audioDupSupported"
          />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Audio source"
        help="Maps to --audio-source; output is the device output, playback requires Android 13+ and is usually paired with audio-dup."
      >
        <MirrorSearchableSelect
          v-model:value="audio.source"
          :options="sourceOptions"
          :disabled="fieldsDisabled"
        />
      </MirrorSettingRow>

      <MirrorSettingRow label="Audio codec" :help="audioCodeHelp">
        <MirrorSearchableSelect
          v-model:value="audio.audioCode"
          :options="audioCodeSelectOptions"
          :disabled="fieldsDisabled || !audioCodeSelectOptions.length"
        />
      </MirrorSettingRow>

      <MirrorSettingRow label="Bit rate" help="Target audio encoding bitrate (kbps); affects audio quality and bandwidth.">
        <MirrorSearchableSelect
          v-model:value="audio.bitRateKbps"
          :options="bitRateOptions"
          :disabled="fieldsDisabled"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Buffer (ms)"
        help="Maps to the desktop scrcpy --audio-buffer; currently ignored by web casting, kept only as a config option."
      >
        <NInputNumber
          v-model:value="audio.bufferMs"
          :min="0"
          :max="5000"
          :step="10"
          :disabled="fieldsDisabled"
          style="width: 100%"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Output buffer (ms)"
        help="Maps to --audio-output-buffer; currently ignored by web casting."
      >
        <NInputNumber
          v-model:value="audio.outputBufferMs"
          :min="0"
          :max="5000"
          :step="10"
          :disabled="fieldsDisabled"
          style="width: 100%"
        />
      </MirrorSettingRow>
    </NForm>
  </NCollapseItem>
</template>
