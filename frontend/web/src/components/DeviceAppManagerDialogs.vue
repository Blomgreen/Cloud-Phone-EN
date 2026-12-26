<script setup>
defineProps({
  detailOpen: { type: Boolean, default: false },
  detail: { type: Object, default: null },
  detailLoading: { type: Boolean, default: false },
  detailError: { type: String, default: "" },
  selectedPackage: { type: String, default: null },
  selected: { type: Object, default: null },
  actionBusy: { type: Boolean, default: false },
  packageNamesOnly: { type: Boolean, default: false },
  uninstallTarget: { type: Object, default: null },
});

const emit = defineEmits([
  "close-detail",
  "request-uninstall",
  "freeze-toggle",
  "extract-apk",
  "open-data-dir",
  "cancel-uninstall",
  "confirm-uninstall",
]);
</script>

<template>
  <div
    v-if="detailOpen"
    class="device-apps__detail-modal"
    role="dialog"
    aria-modal="true"
    aria-label="App details"
    @click="emit('close-detail')"
  >
    <div class="device-apps__detail-card" @click.stop>
      <header class="device-apps__detail-header">
        <div class="device-apps__detail-headings">
          <h4 class="device-apps__detail-title">
            {{ packageNamesOnly ? selectedPackage : detail?.label ?? selectedPackage }}
          </h4>
          <p class="device-apps__detail-sub">{{ selectedPackage }}</p>
        </div>
        <button type="button" class="device-files__close" title="Close" @click="emit('close-detail')">
          ×
        </button>
      </header>

      <div class="device-apps__detail-body" aria-live="polite">
        <p v-if="detailLoading" class="device-files__status">Loading details…</p>
        <p v-else-if="detailError" class="device-files__status device-files__status--error">
          {{ detailError }}
        </p>
        <div v-else-if="detail" class="device-apps__detail-inner">
          <dl class="device-apps__dl">
            <div>
              <dt>Package name</dt>
              <dd>{{ detail.packageName }}</dd>
            </div>
            <div v-if="detail.versionName || detail.versionCode">
              <dt>Version</dt>
              <dd>
                {{ detail.versionName || "—" }}
                <span v-if="detail.versionCode" class="device-apps__muted"
                  >({{ detail.versionCode }})</span
                >
              </dd>
            </div>
            <div v-if="detail.targetSdkVersion || detail.minSdkVersion">
              <dt>SDK</dt>
              <dd>
                target {{ detail.targetSdkVersion || "—" }} / min
                {{ detail.minSdkVersion || "—" }}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{{ detail.enabled ? "Enabled" : "Frozen (user)" }}</dd>
            </div>
            <div v-if="detail.dataDir">
              <dt>Data directory</dt>
              <dd class="device-apps__mono">{{ detail.dataDir }}</dd>
            </div>
            <div v-if="detail.codePath">
              <dt>Install path</dt>
              <dd class="device-apps__mono">{{ detail.codePath }}</dd>
            </div>
          </dl>
        </div>

        <div class="device-apps__detail-btns">
          <button
            type="button"
            class="device-apps__btn"
            :disabled="actionBusy || detail?.system"
            :title="detail?.system ? 'Uninstalling a system app is not recommended' : ''"
            @click="emit('request-uninstall')"
          >
            Uninstall…
          </button>
          <button
            type="button"
            class="device-apps__btn"
            :disabled="actionBusy"
            @click="emit('freeze-toggle')"
          >
            {{ detail?.enabled ? "Freeze" : "Unfreeze" }}
          </button>
          <button
            type="button"
            class="device-apps__btn"
            :disabled="actionBusy"
            @click="emit('extract-apk')"
          >
            Extract APK
          </button>
          <button
            type="button"
            class="device-apps__btn"
            :disabled="!detail?.dataDir"
            @click="emit('open-data-dir')"
          >
            Open data directory
          </button>
        </div>
      </div>
    </div>
  </div>

  <div
    v-if="uninstallTarget"
    class="device-apps__confirm"
    role="alertdialog"
    aria-modal="true"
    aria-labelledby="apps-uninstall-title"
  >
    <div class="device-apps__confirm-card" @click.stop>
      <h4 id="apps-uninstall-title">Confirm uninstall</h4>
      <p>
        "{{ uninstallTarget.label }}" ({{ uninstallTarget.packageName }}) will be uninstalled. This cannot be undone.
      </p>
      <div class="device-apps__confirm-actions">
        <button
          type="button"
          class="device-apps__btn"
          :disabled="actionBusy"
          @click="emit('cancel-uninstall')"
        >
          Cancel
        </button>
        <button
          type="button"
          class="device-apps__btn device-apps__btn--danger"
          :disabled="actionBusy"
          @click="emit('confirm-uninstall')"
        >
          Confirm uninstall
        </button>
      </div>
    </div>
  </div>
</template>
