/**
 * State machine for the Apple (WebDriverAgent) onboarding flow (extracted from AddDeviceApplePanel in T-433).
 *
 * Why a separate file: the panel component was originally 383 lines, 223 of them in the script
 * section (preparation checks, pipeline polling, step-state derivation). That logic is not coupled
 * to the template; after extraction the component is presentation-only, while state and requests
 * stay maintained in one place, avoiding multiple components each holding their own pipelineJob.
 *
 * The returned values map one-to-one to the original same-named refs / functions in setup, so the
 * parent can destructure them directly.
 */
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";

import { getErrorMessage, requestJson } from "../../utils/api.js";

// Step order of the backend pipeline: the progress bar's current step and each step's state are derived from it; any reordering must match the backend.
export const APPLE_PIPELINE_STEPS = ["prepare", "login", "sign", "install", "discover", "connect"];

export function useAppleWdaPipeline(options = {}) {
  const onConnected = options.onConnected ?? null;
  const { t } = useI18n();

  const STEPS = APPLE_PIPELINE_STEPS;

  const prepareInfo = ref(null);
  const prepareError = ref("");
  const loadingPrepare = ref(true);

  const appleId = ref("");
  const password = ref("");
  const skipInstall = ref(false);
  const skipSign = ref(false);

  const pipelineJob = ref(null);
  const pipelineError = ref("");
  const running = ref(false);
  const pollTimer = ref(null);

  const currentStepIndex = computed(() => {
    const step = pipelineJob.value?.step ?? "prepare";
    const index = STEPS.indexOf(step);
    return index >= 0 ? index : 0;
  });

  const overallProgress = computed(
    () => pipelineJob.value?.progress ?? (loadingPrepare.value ? 2 : 8),
  );

  const isCompleted = computed(() => pipelineJob.value?.status === "completed");
  const isFailed = computed(() => pipelineJob.value?.status === "error");

  const pipelineLogsText = computed(() => {
    const logs = pipelineJob.value?.logs;

    if (!Array.isArray(logs) || logs.length === 0) {
      return "";
    }

    return logs
      .map((entry) => {
        const step = entry.step ? `[${entry.step}] ` : "";
        const level = entry.level ? `${entry.level}: ` : "";
        return `${step}${level}${entry.message ?? ""}`.trim();
      })
      .filter(Boolean)
      .join("\n");
  });

  const stepItems = computed(() =>
    STEPS.map((id) => ({
      id,
      label: t(`devices.addDeviceModal.apple.pipeline.steps.${id}`),
      state: resolveStepState(id),
    })),
  );

  function resolveStepState(stepId) {
    const job = pipelineJob.value;

    // When there is no job yet, mark prepare as done as soon as the preparation checks are ready (otherwise the whole progress looks stuck).
    if (!job) {
      return stepId === "prepare" && !loadingPrepare.value ? "done" : "pending";
    }

    if (job.status === "error" && job.step === stepId) {
      return "error";
    }

    const stepIndex = STEPS.indexOf(stepId);
    const activeIndex = STEPS.indexOf(job.step);

    if (job.status === "completed") {
      return "done";
    }

    if (stepIndex < activeIndex) {
      return "done";
    }

    if (stepIndex === activeIndex) {
      return job.status === "error" ? "error" : "active";
    }

    return "pending";
  }

  async function loadPrepare() {
    loadingPrepare.value = true;
    prepareError.value = "";

    try {
      prepareInfo.value = await requestJson("/api/devices/ios/wda/prepare");
    } catch (error) {
      prepareError.value = getErrorMessage(
        error,
        t("devices.addDeviceModal.apple.pipeline.prepareFailed"),
      );
    } finally {
      loadingPrepare.value = false;
    }
  }

  function stopPolling() {
    if (pollTimer.value) {
      clearInterval(pollTimer.value);
      pollTimer.value = null;
    }
  }

  async function pollPipeline(jobId) {
    const payload = await requestJson(
      `/api/devices/ios/wda/pipeline/${encodeURIComponent(jobId)}`,
    );
    pipelineJob.value = payload.job ?? null;

    if (pipelineJob.value?.status === "completed") {
      stopPolling();
      running.value = false;

      if (pipelineJob.value.result?.device) {
        onConnected?.(pipelineJob.value.result.device);
      }
    }

    if (pipelineJob.value?.status === "error") {
      stopPolling();
      running.value = false;
      pipelineError.value = pipelineJob.value.error || pipelineJob.value.message;
    }
  }

  function startPolling(jobId) {
    stopPolling();
    pollTimer.value = window.setInterval(() => {
      void pollPipeline(jobId).catch((error) => {
        pipelineError.value = getErrorMessage(
          error,
          t("devices.addDeviceModal.apple.pipeline.pollFailed"),
        );
        stopPolling();
        running.value = false;
      });
    }, 700);
  }

  async function startPipeline(submitOptions = {}) {
    pipelineError.value = "";

    const useSkipInstall = submitOptions.skipInstall ?? skipInstall.value;
    const useSkipSign = submitOptions.skipSign ?? skipSign.value;

    // The order of the three pre-checks is deliberate: login info first, then IPA, then
    // "skip install but not signing" last, so users see errors in the same order as the original implementation.
    if (!useSkipSign && (!appleId.value.trim() || !password.value.trim())) {
      pipelineError.value = t("devices.addDeviceModal.apple.pipeline.loginRequired");
      return;
    }

    if (!prepareInfo.value?.prepare?.ipaExists && !useSkipInstall) {
      pipelineError.value = t("devices.addDeviceModal.apple.pipeline.ipaMissing");
      return;
    }

    if (!prepareInfo.value?.prepare?.ipaExists && useSkipInstall && !useSkipSign) {
      pipelineError.value = t("devices.addDeviceModal.apple.pipeline.ipaMissing");
      return;
    }

    running.value = true;
    pipelineJob.value = {
      status: "running",
      step: "prepare",
      progress: 0,
      message: t("devices.addDeviceModal.apple.pipeline.starting"),
    };

    try {
      const result = await requestJson("/api/devices/ios/wda/pipeline", {
        method: "POST",
        body: {
          appleId: appleId.value.trim(),
          password: password.value,
          skipInstall: useSkipInstall,
          skipSign: useSkipSign,
        },
      });

      pipelineJob.value = result.job;
      startPolling(result.job.id);
      await pollPipeline(result.job.id);
    } catch (error) {
      running.value = false;
      pipelineError.value = getErrorMessage(
        error,
        t("devices.addDeviceModal.apple.pipeline.startFailed"),
      );
      pipelineJob.value = {
        status: "error",
        step: "prepare",
        progress: 0,
        message: pipelineError.value,
        error: pipelineError.value,
      };
    }
  }

  function startSkipInstallPipeline() {
    skipInstall.value = true;
    skipSign.value = true;
    void startPipeline({ skipInstall: true, skipSign: true });
  }

  onMounted(() => {
    void loadPrepare();
  });

  // The polling timer must be cleared on unmount: requests continuing after the dialog closes would pollute the state of the next entry.
  onBeforeUnmount(() => {
    stopPolling();
  });

  return {
    prepareInfo,
    prepareError,
    loadingPrepare,
    appleId,
    password,
    skipInstall,
    skipSign,
    pipelineJob,
    pipelineError,
    running,
    currentStepIndex,
    overallProgress,
    isCompleted,
    isFailed,
    pipelineLogsText,
    stepItems,
    loadPrepare,
    startPipeline,
    startSkipInstallPipeline,
  };
}
