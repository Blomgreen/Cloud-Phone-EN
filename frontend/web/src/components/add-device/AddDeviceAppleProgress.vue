<script setup>
/**
 * The progress area of the Apple onboarding wizard (extracted from AddDeviceApplePanel in T-433).
 * Purely presentational: step states are derived by useAppleWdaPipeline and passed in as props;
 * this component only highlights the current step and swaps icons, without judging pipeline state itself.
 */
import { Icon } from "@iconify/vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  currentStepIndex: {
    type: Number,
    default: 0,
  },
  overallProgress: {
    type: Number,
    default: 0,
  },
  stepItems: {
    type: Array,
    required: true,
  },
  // Real-time text returned by the pipeline (possibly one hint per step from the backend); falls back to a fixed subtitle when empty.
  message: {
    type: String,
    default: "",
  },
});

const { t } = useI18n();
</script>

<template>
  <div class="apple-wizard__progress-head">
    <div class="apple-wizard__progress-meta">
      <strong>{{ t("devices.addDeviceModal.apple.pipeline.title") }}</strong>
      <span>{{ props.message || t("devices.addDeviceModal.apple.pipeline.subtitle") }}</span>
    </div>
    <div class="apple-wizard__progress-value">{{ props.overallProgress }}%</div>
  </div>

  <div class="apple-wizard__progress-track" aria-hidden="true">
    <div class="apple-wizard__progress-bar" :style="{ width: `${props.overallProgress}%` }" />
  </div>

  <ol class="apple-wizard__steps">
    <li
      v-for="(step, index) in props.stepItems"
      :key="step.id"
      class="apple-wizard__step"
      :class="[
        `apple-wizard__step--${step.state}`,
        { 'apple-wizard__step--current': index === props.currentStepIndex },
      ]"
    >
      <span class="apple-wizard__step-index">
        <Icon
          v-if="step.state === 'done'"
          icon="lucide:check"
        />
        <Icon
          v-else-if="step.state === 'error'"
          icon="lucide:x"
        />
        <Icon
          v-else-if="step.state === 'active'"
          icon="lucide:loader-circle"
          class="apple-wizard__spin"
        />
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="apple-wizard__step-label">{{ step.label }}</span>
    </li>
  </ol>
</template>
