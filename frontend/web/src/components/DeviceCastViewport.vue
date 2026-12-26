<script setup>
import { computed, nextTick, onBeforeUnmount, ref, toRef, unref, watch } from "vue";

import { useDeviceCast } from "../composables/useDeviceCast.js";
import {
  getFullscreenElement,
  toggleBrowserFullscreen,
} from "../utils/browser-fullscreen.js";

const props = defineProps({
  device: {
    type: Object,
    required: true,
  },
  casting: {
    type: Boolean,
    required: true,
  },
});

const emit = defineEmits(["cast-failed", "fullscreen-change", "screen-size-change"]);

const canvasRef = ref(null);
const rotatorRef = ref(null);
const viewportRef = ref(null);
const castOptionsRef = defineModel("castOptions", {
  type: Object,
  default: () => ({ maxSize: 1024 }),
});

const cast = useDeviceCast(
  toRef(() => props.device),
  canvasRef,
  castOptionsRef,
  rotatorRef,
  viewportRef,
);

function resolveCastRecordingSupported(castOptions) {
  const checker = cast.isCastRecordingSupported;

  if (typeof checker === "function") {
    return checker(castOptions);
  }

  return false;
}

const status = computed(() => cast.status.value);
const errorMessage = computed(() => cast.errorMessage.value);
const startupLogText = computed(() => cast.startupLogText.value);
const showStartupLogs = computed(() => cast.showStartupLogs.value);
const isRecording = computed(() => cast.isRecording.value);
const recordingElapsedMs = computed(() => cast.recordingElapsedMs.value);
const castVideoRecordingSupported = computed(() => Boolean(unref(cast.castVideoRecordingSupported)));
const castAudioRecordingSupported = computed(() => Boolean(unref(cast.castAudioRecordingSupported)));
const isCastRecordingSupported = computed(() =>
  resolveCastRecordingSupported(castOptionsRef.value),
);
const displayScreenOn = computed(() => cast.displayScreenOn.value);

const isStreaming = computed(() => status.value === "streaming");
const isStarting = computed(() => status.value === "starting");
const hasError = computed(() => status.value === "error");
const screenshotFlashActive = ref(false);
const isFullscreen = ref(false);

function syncFullscreenState() {
  const viewportEl = viewportRef.value;
  const workspaceEl = viewportEl?.closest(".device-workspace") ?? null;
  const fullscreenEl = getFullscreenElement();
  const nextFullscreen =
    fullscreenEl === viewportEl ||
    (workspaceEl != null &&
      (fullscreenEl === workspaceEl ||
        fullscreenEl === document.documentElement ||
        fullscreenEl === document.body));

  isFullscreen.value = nextFullscreen;
  emit("fullscreen-change", nextFullscreen);
}

function toggleFullscreen() {
  const viewportEl = viewportRef.value;
  const workspaceEl = viewportEl?.closest(".device-workspace") ?? null;
  const targetEl = workspaceEl ?? viewportEl;
  if (!targetEl) {
    return;
  }
  // Same API as multi-app: hide browser chrome (address bar).
  void toggleBrowserFullscreen(targetEl);
}

function playScreenshotFlash() {
  screenshotFlashActive.value = false;

  void nextTick(() => {
    screenshotFlashActive.value = true;
  });
}

function onScreenshotFlashEnd(event) {
  if (event.animationName !== "device-cast-screenshot-flash") {
    return;
  }

  screenshotFlashActive.value = false;
}

function onViewportPointerDown() {
  void cast.resumeCastAudio();
}

watch(hasError, (failed, wasFailed) => {
  if (failed && !wasFailed && (props.casting || status.value === "starting")) {
    emit("cast-failed");
  }
});

watch(
  () => {
    const size = cast.getEffectiveScreenSize();
    return `${size.width}x${size.height}`;
  },
  () => {
    const size = cast.getEffectiveScreenSize();
    emit("screen-size-change", { width: size.width, height: size.height });
  },
);

if (typeof document !== "undefined") {
  document.addEventListener("fullscreenchange", syncFullscreenState);
}

onBeforeUnmount(() => {
  if (typeof document !== "undefined") {
    document.removeEventListener("fullscreenchange", syncFullscreenState);
  }
});

defineExpose({
  activeCastMode: cast.activeCastMode,
  beginCast: (payload) => cast.beginCast(payload),
  stopCast: (options) => cast.stopCast(options),
  sendNavigation: (...args) => cast.sendNavigation(...args),
  sendNavigationPress: (...args) => cast.sendNavigationPress(...args),
  displayScreenOn: cast.displayScreenOn,
  applyPreviewRotation: (...args) => cast.applyPreviewRotation(...args),
  playScreenshotFlash,
  status: cast.status,
  errorMessage: cast.errorMessage,
  isRecording: cast.isRecording,
  recordingElapsedMs: cast.recordingElapsedMs,
  castVideoRecordingSupported: cast.castVideoRecordingSupported,
  castAudioRecordingSupported: cast.castAudioRecordingSupported,
  isCastRecordingSupported: resolveCastRecordingSupported,
  startCastRecording: (...args) => cast.startCastRecording(...args),
  stopCastRecording: (...args) => cast.stopCastRecording(...args),
  toggleCastRecording: (...args) => cast.toggleCastRecording(...args),
  resumeCastAudio: (...args) => cast.resumeCastAudio(...args),
  sendCameraControl: (...args) => cast.sendCameraControl(...args),
  sendInjectText: (...args) => cast.sendInjectText(...args),
  pasteClipboardToDevice: (...args) => cast.pasteClipboardToDevice(...args),
  copyClipboardFromDevice: (...args) => cast.copyClipboardFromDevice(...args),
  getEffectiveScreenSize: () => cast.getEffectiveScreenSize(),
});
</script>

<template>
  <div ref="viewportRef" class="device-cast-viewport">
    <button
      type="button"
      class="device-cast-viewport__fullscreen-btn"
      :title="isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'"
      @click="toggleFullscreen"
    >
      {{ isFullscreen ? "Exit fullscreen" : "Fullscreen" }}
    </button>
    <div
      class="device-cast-viewport__stage"
      :class="{ 'device-cast-viewport__stage--idle': !casting && !isStreaming && !isStarting }"
      @pointerdown="onViewportPointerDown"
    >
      <div ref="rotatorRef" class="device-cast-viewport__rotator">
        <canvas
          ref="canvasRef"
          class="device-cast-viewport__canvas device-cast-viewport__canvas--interactive"
          :aria-label="`${device.displayName} cast`"
        />
      </div>
    </div>

    <div
      v-if="!casting || !device.connected"
      class="device-cast-viewport__placeholder"
    >
      <p v-if="!device.connected">Device is not online; cannot cast.</p>
      <p v-else-if="!casting">Click "Start casting" on the left to preview the device screen.</p>
    </div>
    <div
      v-else-if="!isStarting && !isStreaming && !hasError"
      class="device-cast-viewport__overlay"
    >
      <p>Preparing the cast connection…</p>
    </div>
    <div v-else-if="showStartupLogs" class="device-cast-viewport__overlay device-cast-viewport__overlay--logs">
      <div class="device-cast-viewport__log-panel">
        <p class="device-cast-viewport__log-title">
          {{
            device.platform === "harmony"
              ? "Starting HarmonyOS casting…"
              : device.platform === "ios"
                ? "Starting iOS casting…"
                : "Starting scrcpy casting…"
          }}
        </p>
        <pre class="device-cast-viewport__log-text">{{ startupLogText }}</pre>
      </div>
    </div>
    <div v-else-if="hasError" class="device-cast-viewport__overlay device-cast-viewport__overlay--error">
      <p>{{ errorMessage }}</p>
      <span v-if="device.platform !== 'harmony' && device.platform !== 'ios'" class="device-cast-viewport__hint">
        Make sure the device is connected via adb, that node tools/build-scrcpy-server.mjs has been run, and that you are using Chrome/Edge.
      </span>
    </div>
    <div
      v-if="screenshotFlashActive"
      class="device-cast-viewport__screenshot-flash"
      aria-hidden="true"
      @animationend="onScreenshotFlashEnd"
    />
  </div>
</template>
