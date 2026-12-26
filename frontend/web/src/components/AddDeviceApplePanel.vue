<script setup>
/**
 * Apple (WebDriverAgent signed install) onboarding panel.
 *
 * Why only presentation remains here: state and requests moved to add-device/useAppleWdaPipeline.js,
 * and the progress area / preparation items / login form were split into three child components
 * (T-433). This component only destructures the composable refs and binds them to the children,
 * so changes do not require reading template and request logic at once.
 *
 * Note: destructuring is key - `<script setup>` only auto-unwraps top-level refs in templates;
 * passing pipeline.appleId to a child would pass a Ref object instead of a string.
 */
import { Icon } from "@iconify/vue";
import { useI18n } from "vue-i18n";

import AddDeviceAppleLoginForm from "./add-device/AddDeviceAppleLoginForm.vue";
import AddDeviceApplePrepareCard from "./add-device/AddDeviceApplePrepareCard.vue";
import AddDeviceAppleProgress from "./add-device/AddDeviceAppleProgress.vue";
import { useAppleWdaPipeline } from "./add-device/useAppleWdaPipeline.js";

const props = defineProps({
  onBack: {
    type: Function,
    default: null,
  },
  onConnected: {
    type: Function,
    default: null,
  },
});

const { t } = useI18n();

const {
  prepareInfo,
  prepareError,
  loadingPrepare,
  appleId,
  password,
  skipSign,
  skipInstall,
  pipelineJob,
  pipelineError,
  running,
  currentStepIndex,
  overallProgress,
  isCompleted,
  isFailed,
  pipelineLogsText,
  stepItems,
  startPipeline,
  startSkipInstallPipeline,
} = useAppleWdaPipeline({
  // Read props via a lambda: the parent may replace onConnected during the dialog lifetime, so the value must be fetched fresh.
  onConnected: (device) => props.onConnected?.(device),
});
</script>

<template>
  <div class="apple-panel apple-panel--wizard">
    <div class="apple-panel__hero" aria-hidden="true">
      <div class="apple-panel__glow" />
      <Icon icon="mdi:apple" class="apple-panel__hero-icon" />
      <div class="apple-panel__rings">
        <span />
        <span />
        <span />
      </div>
    </div>

    <div class="apple-panel__content">
      <AddDeviceAppleProgress
        :current-step-index="currentStepIndex"
        :overall-progress="overallProgress"
        :step-items="stepItems"
        :message="pipelineJob?.message || ''"
      />

      <AddDeviceApplePrepareCard
        :loading-prepare="loadingPrepare"
        :prepare-info="prepareInfo"
        :prepare-error="prepareError"
      />

      <AddDeviceAppleLoginForm
        v-model:apple-id="appleId"
        v-model:password="password"
        v-model:skip-sign="skipSign"
        v-model:skip-install="skipInstall"
        :running="running"
        :loading-prepare="loadingPrepare"
        @submit="startPipeline()"
        @back="props.onBack?.()"
        @skip-install="startSkipInstallPipeline"
      />

      <div v-if="pipelineError || isFailed" class="apple-panel__result is-fail">
        <Icon icon="lucide:alert-circle" />
        <span>{{ pipelineError || pipelineJob?.message }}</span>
      </div>

      <section v-if="pipelineLogsText" class="apple-wizard__card">
        <h3>{{ t("devices.addDeviceModal.apple.pipeline.logsTitle") }}</h3>
        <pre class="apple-wizard__logs">{{ pipelineLogsText }}</pre>
      </section>

      <div v-if="isCompleted" class="apple-panel__result is-ok">
        <Icon icon="lucide:check-circle-2" />
        <span>{{ pipelineJob?.message || t("devices.addDeviceModal.apple.pipeline.completed") }}</span>
      </div>
    </div>
  </div>
</template>
