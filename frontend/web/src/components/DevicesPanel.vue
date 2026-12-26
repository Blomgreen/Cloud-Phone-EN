<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { MonitorSmartphone } from "lucide-vue-next";

import { requestConfirm } from "../utils/confirm-dialog.js";

import AddDeviceModal from "./AddDeviceModal.vue";
import AppIcon from "./AppIcon.vue";
import DeviceCard from "./DeviceCard.vue";
import DeviceGalleryContextMenu from "./DeviceGalleryContextMenu.vue";
import EmptyState from "./ui/EmptyState.vue";
import PageHeader from "./ui/PageHeader.vue";
import PanelAlert from "./ui/PanelAlert.vue";
import SkeletonCard from "./ui/SkeletonCard.vue";
import { useAppFeedback } from "../composables/useAppFeedback.js";
import { POLL_INTERVAL_MS, useControlLeaseRegistry } from "../composables/useDeviceControl.js";
import { getErrorMessage } from "../utils/api.js";
import { disconnectWirelessDevice } from "../utils/devices-api.js";
import { formatRefreshTime, summarizeDevices } from "../utils/device-format.js";
import { logInfo } from "../utils/app-event-logger.js";

const props = defineProps({
  devices: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    required: true,
  },
  error: {
    type: String,
    required: true,
  },
  lastRefreshedAt: {
    type: String,
    default: null,
  },
  adbPath: {
    type: String,
    default: "",
  },
  screenshotUrl: {
    type: Function,
    required: true,
  },
  readOnly: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["refresh", "open-device"]);

const { t } = useI18n();
const feedback = useAppFeedback();
const showAddDeviceModal = ref(false);
const contextMenu = ref(null);
const actionFeedback = ref("");

const summary = computed(() => summarizeDevices(props.devices));

// Gallery badges need to know who controls each device. The backend has no list endpoint
// (only per-serial GET), so this probes serially over the currently visible devices; a 20s round
// leaves headroom under the 45s TTL without spawning a concurrency storm.
const { leases, refreshSerials } = useControlLeaseRegistry();
let controlPollTimer = null;

function pollControlLeases() {
  void refreshSerials(props.devices.map((device) => device.serial));
}

onMounted(() => {
  pollControlLeases();
  controlPollTimer = window.setInterval(pollControlLeases, POLL_INTERVAL_MS);
});

onBeforeUnmount(() => {
  if (controlPollTimer) {
    window.clearInterval(controlPollTimer);
    controlPollTimer = null;
  }
});

watch(
  () => props.devices.map((device) => device.serial).join(","),
  () => pollControlLeases(),
);
const refreshLabel = computed(() => formatRefreshTime(props.lastRefreshedAt));
const showEmptyState = computed(
  () => !props.devices.length && !props.loading && !props.error,
);
// On first load (no data to show) skeleton cards act as placeholders: they hint at content
// size and avoid a blank panel suddenly expanding (and reflowing) when data arrives
const showSkeleton = computed(() => Boolean(props.loading) && !props.devices.length && !props.error);
const statusText = computed(() => {
  if (props.loading && !props.devices.length) {
    return t("devices.loading");
  }

  if (!props.devices.length) {
    return t("devices.empty");
  }

  return t("devices.onlineSummary", {
    online: summary.value.online,
    total: summary.value.total,
  });
});

watch(actionFeedback, (message) => {
  if (message) {
    feedback.info(message);
  }
});

function openContextMenu(payload) {
  actionFeedback.value = "";
  contextMenu.value = payload;
}

function closeContextMenu() {
  contextMenu.value = null;
}

function handleViewDeviceDetails() {
  const device = contextMenu.value?.device;
  closeContextMenu();

  if (device) {
    emit("open-device", device);
  }
}

function handleRefreshDevices() {
  logInfo("device", "devices.refresh", "Refreshing device list");
  emit("refresh");
}

async function handleDisconnectDevice() {
  const device = contextMenu.value?.device;
  closeContextMenu();

  if (!device?.serial) {
    return;
  }

  // Disconnect is a write operation (restarts adbd); under read-only share access it must be explicitly rejected rather than failing silently
  if (props.readOnly) {
    actionFeedback.value = t("access.readOnlyAction");
    return;
  }

  const confirmed = await requestConfirm({
    message: t("devices.contextMenu.disconnectConfirm", { name: device.displayName }),
    confirmText: t("devices.contextMenu.disconnect"),
    danger: true,
  });

  if (!confirmed) {
    return;
  }

  actionFeedback.value = "";

  try {
    await disconnectWirelessDevice(device.serial);
    actionFeedback.value = t("devices.contextMenu.disconnectSuccess", {
      name: device.displayName,
    });
    logInfo("device", "devices.disconnect", `Disconnected wireless device: ${device.displayName}`, {
      deviceSerial: device.serial,
      deviceName: device.displayName,
    });
    handleRefreshDevices();
  } catch (error) {
    actionFeedback.value = getErrorMessage(error, t("devices.contextMenu.disconnectFailed"));
  }
}
</script>

<template>
  <section class="devices-view">
    <PageHeader
      :eyebrow="t('devices.eyebrow')"
      :title="t('devices.title')"
      :help="t('devices.desc')"
      :meta="t('devices.lastUpdate', { time: refreshLabel })"
    >
      <template #actions>
        <span class="status-pill">{{ statusText }}</span>
        <button
          type="button"
          class="panel-header__add-device"
          :aria-label="t('devices.addDevice')"
          :title="readOnly ? t('access.readOnlyAction') : t('devices.addDevice')"
          :disabled="readOnly"
          @click="showAddDeviceModal = true"
        >
          <AppIcon name="plus" />
        </button>
      </template>
    </PageHeader>

    <PanelAlert
      v-if="error"
      type="error"
      :message="error"
      :action-label="t('common.retry')"
      @action="handleRefreshDevices"
    />

    <PanelAlert
      v-if="summary.offline > 0"
      type="warning"
      :message="t('devices.offlineHint', { count: summary.offline })"
    />

    <SkeletonCard
      v-if="showSkeleton"
      :count="6"
      height="14rem"
      :label="t('devices.loading')"
    />

    <EmptyState
      v-else-if="showEmptyState"
      :icon="MonitorSmartphone"
      :title="t('devices.notFound')"
      :description="t('devices.connectHint')"
      :action-label="readOnly ? '' : t('devices.addDevice')"
      @action="showAddDeviceModal = true"
    />

    <div v-else-if="devices.length" class="devices-view__gallery-wrap">
      <div class="device-gallery">
        <DeviceCard
          v-for="device in devices"
          :key="device.serial"
          :device="device"
          :screenshot-url="screenshotUrl(device.serial)"
          :control="leases[device.serial] ?? null"
          @open="emit('open-device', $event)"
          @contextmenu="openContextMenu"
        />
      </div>
    </div>

    <DeviceGalleryContextMenu
      :open="Boolean(contextMenu)"
      :x="contextMenu?.x ?? 0"
      :y="contextMenu?.y ?? 0"
      :device="contextMenu?.device ?? null"
      @close="closeContextMenu"
      @view-details="handleViewDeviceDetails"
      @disconnect="handleDisconnectDevice"
    />

    <AddDeviceModal
      v-if="showAddDeviceModal && !readOnly"
      :devices="devices"
      @close="showAddDeviceModal = false"
    />
  </section>
</template>
