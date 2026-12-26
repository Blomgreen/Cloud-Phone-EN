<script setup>
import { computed, reactive, ref, watch } from "vue";
import { NButton, NCollapse, NCollapseItem, NForm, NInputNumber, NSpin, NSwitch, NText } from "naive-ui";

import { useAppFeedback } from "../../composables/useAppFeedback.js";
import { useCameraCastOptions } from "../../composables/useCameraCastOptions.js";
import PanelAlert from "../ui/PanelAlert.vue";
import {
  CAMERA_AR_OPTIONS,
  CAMERA_FACING_OPTIONS,
  CAMERA_MIN_SDK,
  createDefaultCameraSettings,
} from "../../utils/camera-cast-defaults.js";
import { MIRROR_AUDIO_SOURCES } from "../../utils/mirror-audio-constants.js";
import { MIRROR_RESOLUTIONS } from "../../utils/mirror-cast-constants.js";
import { applyVideoEncoderSelection, formatCodecPrefix } from "../../utils/mirror-encoder-utils.js";
import { useVideoEncoderOptions } from "../../composables/useVideoEncoderOptions.js";
import MirrorCastAudioSection from "./MirrorCastAudioSection.vue";
import MirrorSearchableSelect from "./MirrorSearchableSelect.vue";
import MirrorSettingRow from "./MirrorSettingRow.vue";

const props = defineProps({
  serial: {
    type: String,
    required: true,
  },
  deviceSdk: {
    type: [Number, String],
    default: 0,
  },
  casting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["settings-change", "camera-control"]);

const settings = reactive(createDefaultCameraSettings());
const expandedPanels = ref(["camera", "video", "audio"]);

const {
  loading,
  encodersLoading,
  error,
  encodersError,
  cameras,
  videoEncoders,
  audioCodeOptions,
} = useCameraCastOptions(() => props.serial);
const feedback = useAppFeedback();

watch(error, (message) => {
  if (message) {
    feedback.error(message);
  }
});

watch(encodersError, (message) => {
  if (message) {
    feedback.warning(message);
  }
});

const sdkNumber = computed(() => Number(props.deviceSdk) || 0);
const sdkSupported = computed(() => sdkNumber.value >= CAMERA_MIN_SDK);
const locked = computed(() => props.casting);

const resolutionOptions = computed(() =>
  MIRROR_RESOLUTIONS.map((item) => ({ label: item.label, value: item.value })),
);

const cameraIdOptions = computed(() => {
  const items = cameras.value.map((camera) => ({
    value: camera.id,
    label: `${camera.id} (${camera.facing}, ${camera.sensorWidth}×${camera.sensorHeight})`,
  }));

  return [{ value: "", label: "Auto (by facing)" }, ...items];
});

const sizeOptions = computed(() => {
  const selectedId = settings.camera.cameraId;
  const facing = settings.camera.facing;
  const camera =
    cameras.value.find((item) => item.id === selectedId) ||
    cameras.value.find((item) => item.facing === facing) ||
    cameras.value[0];

  if (!camera?.sizes?.length) {
    return [{ value: "", label: "Auto (determined by resolution/aspect ratio)" }];
  }

  return [
    { value: "", label: "Auto (determined by resolution/aspect ratio)" },
    ...camera.sizes.map((size) => ({
      value: `${size.width}x${size.height}`,
      label: `${size.width}×${size.height}`,
    })),
  ];
});

const { options: encoderOptions } = useVideoEncoderOptions(
  computed(() => videoEncoders.value),
  () => ({ video: settings.camera }),
  ({ from, to }) => {
    feedback.warning(
      to
        ? `This browser cannot decode ${formatCodecPrefix(from.codec)}; fell back to ${formatCodecPrefix(to.codec)} (${to.value}).`
        : `This browser cannot decode ${formatCodecPrefix(from.codec)} and the device provides no other encoder; the cast will show a black screen.`,
    );
  },
);

const cameraAudioSources = computed(() =>
  MIRROR_AUDIO_SOURCES.filter((item) => ["mic", "output", "playback"].includes(item.value)),
);

watch(
  () => settings.camera.encoder,
  (encoder) => {
    const option = encoderOptions.value.find((item) => item.value === encoder);

    if (option) {
      applyVideoEncoderSelection({ video: settings.camera }, option);
    }
  },
);

watch(
  () => settings.camera.cameraId,
  () => {
    if (!sizeOptions.value.some((item) => item.value === settings.camera.size)) {
      settings.camera.size = "";
    }
  },
);

watch(settings, () => emit("settings-change"), { deep: true });

function getSettings() {
  return {
    camera: { ...settings.camera },
    audio: { ...settings.audio },
  };
}

function sendCameraControl(type, payload = {}) {
  emit("camera-control", { type, ...payload });
}

defineExpose({ getSettings });
</script>

<template>
  <div class="mirror-settings">
    <NSpin :show="loading">
      <PanelAlert
        v-if="!sdkSupported"
        type="warning"
        :message="`Camera casting requires Android 12 (API 31) or above; current device SDK is ${sdkNumber || 'unknown'}.`"
      />

      <NCollapse v-else-if="!error" v-model:expanded-names="expandedPanels">
        <NCollapseItem title="Camera" name="camera">
          <NForm size="small" :show-label="true" label-placement="left">
            <MirrorSettingRow
              label="Camera"
              help="Maps to scrcpy --camera-id; leave empty to pick the first matching camera by facing."
            >
              <MirrorSearchableSelect
                v-model:value="settings.camera.cameraId"
                :options="cameraIdOptions"
                :disabled="locked"
              />
            </MirrorSettingRow>

            <MirrorSettingRow label="Facing" help="Maps to --camera-facing; mutually exclusive with camera ID (ignored when an ID is set).">
              <MirrorSearchableSelect
                v-model:value="settings.camera.facing"
                :options="CAMERA_FACING_OPTIONS"
                :disabled="locked || Boolean(settings.camera.cameraId)"
              />
            </MirrorSettingRow>

            <MirrorSettingRow label="Capture size" help="Maps to --camera-size; chosen automatically from resolution and aspect ratio when empty.">
              <MirrorSearchableSelect
                v-model:value="settings.camera.size"
                :options="sizeOptions"
                :disabled="locked"
              />
            </MirrorSettingRow>

            <MirrorSettingRow
              label="Aspect ratio"
              help="Maps to --camera-ar; mutually exclusive with an explicit size; used to filter resolutions when no size is set."
            >
              <MirrorSearchableSelect
                v-model:value="settings.camera.aspectRatio"
                :options="CAMERA_AR_OPTIONS"
                :disabled="locked || Boolean(settings.camera.size)"
              />
            </MirrorSettingRow>

            <MirrorSettingRow label="Capture frame rate" help="Maps to --camera-fps; defaults to 30.">
              <NInputNumber
                v-model:value="settings.camera.fps"
                :min="1"
                :max="240"
                :disabled="locked"
                style="width: 100%"
              />
            </MirrorSettingRow>

            <MirrorSettingRow
              label="High-speed mode"
              help="Maps to --camera-high-speed; requires a frame rate to be set and the device to support high-speed sizes."
              variant="checkbox"
            >
              <template #control>
                <NSwitch v-model:value="settings.camera.highSpeed" :disabled="locked" />
              </template>
            </MirrorSettingRow>

            <MirrorSettingRow label="Turn on torch at start" help="Maps to --camera-torch." variant="checkbox">
              <template #control>
                <NSwitch v-model:value="settings.camera.torch" :disabled="locked" />
              </template>
            </MirrorSettingRow>

            <MirrorSettingRow label="Initial zoom" help="Maps to --camera-zoom; adjustable with the buttons below while casting.">
              <NInputNumber
                v-model:value="settings.camera.zoom"
                :min="1"
                :max="30"
                :step="0.1"
                :disabled="locked"
                style="width: 100%"
              />
            </MirrorSettingRow>

            <MirrorSettingRow v-if="casting" label="Controls while casting">
              <NSpace>
                <NButton size="small" @click="sendCameraControl('torch', { on: true })">Torch on</NButton>
                <NButton size="small" @click="sendCameraControl('torch', { on: false })">Torch off</NButton>
                <NButton size="small" @click="sendCameraControl('zoom-in')">Zoom+</NButton>
                <NButton size="small" @click="sendCameraControl('zoom-out')">Zoom−</NButton>
              </NSpace>
            </MirrorSettingRow>
          </NForm>
        </NCollapseItem>

        <NCollapseItem title="Video encoding" name="video">
          <NForm size="small" :show-label="true" label-placement="left">
            <MirrorSettingRow label="Max size (long edge)" :help="'Maps to scrcpy -m / max_size; applies when camera-size is not set.'">
              <MirrorSearchableSelect
                v-model:value="settings.camera.resolution"
                :options="resolutionOptions"
                :disabled="locked || Boolean(settings.camera.size)"
              />
            </MirrorSettingRow>

            <MirrorSettingRow label="Video bitrate (Mbps)" help="A higher bitrate is recommended for camera video.">
              <NInputNumber
                v-model:value="settings.camera.bitRateMbps"
                :min="1"
                :max="100"
                :disabled="locked"
                style="width: 100%"
              />
            </MirrorSettingRow>

            <MirrorSettingRow label="Max encode frame rate" help="Maps to max_fps; the smaller of this and the capture frame rate takes effect.">
              <NInputNumber
                v-model:value="settings.camera.maxFps"
                :min="1"
                :max="120"
                :disabled="locked"
                style="width: 100%"
              />
            </MirrorSettingRow>

            <MirrorSettingRow label="Video encoder" :help="encodersError || 'H.264 hardware encoding preferred.'">
              <MirrorSearchableSelect
                v-model:value="settings.camera.encoder"
                :options="encoderOptions"
                :disabled="locked || encodersLoading || !encoderOptions.length"
                placeholder="Select an encoder"
              />
            </MirrorSettingRow>
          </NForm>
        </NCollapseItem>

        <MirrorCastAudioSection
          :audio="settings.audio"
          :device-sdk="deviceSdk"
          :audio-code-options="audioCodeOptions"
          :audio-sources="cameraAudioSources"
          :encoders-loading="encodersLoading"
        />
      </NCollapse>

      <div v-if="casting" class="mirror-settings__lock">
        <NText strong>Casting in progress; options are locked</NText>
        <NText depth="3">Stop the cast to change them</NText>
      </div>
    </NSpin>
  </div>
</template>
