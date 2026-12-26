<script setup>
import { computed, ref, watch } from "vue";

import AppIcon from "./AppIcon.vue";
import { useDeviceFileTransfer } from "../composables/useDeviceFileTransfer.js";
import { fetchDeviceFiles } from "../utils/device-files-api.js";
import { formatFileSize } from "../utils/device-files-format.js";
import {
  DEVICE_FILES_DEFAULT_OPEN,
  DEVICE_FS_ROOT,
  joinDevicePath,
  normalizeDevicePath,
  resolveDevicePath,
} from "../utils/device-file-path.js";
import { getErrorMessage } from "../utils/api.js";

const props = defineProps({
  device: {
    type: Object,
    required: true,
  },
  open: {
    type: Boolean,
    default: false,
  },
  openPath: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(["close"]);

const loading = ref(false);
const errorMessage = ref("");
const addressInput = ref(DEVICE_FILES_DEFAULT_OPEN);
const currentPath = ref(DEVICE_FILES_DEFAULT_OPEN);
const parentPath = ref(null);
const atRoot = ref(false);
const entries = ref([]);
const navHistory = ref([DEVICE_FILES_DEFAULT_OPEN]);
const navIndex = ref(0);

const serialRef = computed(() => props.device?.serial ?? "");

const {
  transferBusy,
  uploadInputRef,
  downloadEntry,
  triggerUpload,
  onUploadSelected,
} = useDeviceFileTransfer(serialRef, currentPath, {
  setError: (msg) => {
    errorMessage.value = msg;
  },
  onDone: () => {
    void loadDirectory(currentPath.value);
  },
});

const canGoBack = computed(() => navIndex.value > 0);
const canGoForward = computed(() => navIndex.value < navHistory.value.length - 1);
const isEmpty = computed(() => !loading.value && !errorMessage.value && entries.value.length === 0);
const navDisabled = computed(() => loading.value || transferBusy.value);

const backButtonTitle = computed(() => (canGoBack.value ? "Back" : "No back history"));
const forwardButtonTitle = computed(() => (canGoForward.value ? "Forward" : "No forward history"));
const upButtonTitle = computed(() => {
  if (atRoot.value) {
    return "Already at the filesystem root (/); cannot go up";
  }

  return parentPath.value ? `Up: ${parentPath.value}` : "Up";
});

function rememberHistory(path) {
  const normalized = path || DEVICE_FILES_DEFAULT_OPEN;

  if (navHistory.value[navIndex.value] === normalized) {
    return;
  }

  navHistory.value = navHistory.value.slice(0, navIndex.value + 1);
  navHistory.value.push(normalized);
  navIndex.value = navHistory.value.length - 1;
}

async function loadDirectory(path = currentPath.value, options = {}) {
  if (!props.device?.serial) {
    errorMessage.value = "Invalid device serial number";
    return;
  }

  loading.value = true;
  errorMessage.value = "";

  try {
    const listing = await fetchDeviceFiles(props.device.serial, path);
    currentPath.value = listing.path ?? DEVICE_FILES_DEFAULT_OPEN;
    addressInput.value = currentPath.value;
    parentPath.value = listing.parentPath ?? null;
    atRoot.value = listing.atRoot ?? currentPath.value === DEVICE_FS_ROOT;
    entries.value = listing.entries ?? [];

    if (!options.fromHistory) {
      rememberHistory(currentPath.value);
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error, "Failed to read directory");
    entries.value = [];
  } finally {
    loading.value = false;
  }
}

function handleClose() {
  emit("close");
}

function handleBackdropClick(event) {
  if (event.target === event.currentTarget) {
    handleClose();
  }
}

function goBack() {
  if (!canGoBack.value || navDisabled.value) {
    return;
  }

  navIndex.value -= 1;
  void loadDirectory(navHistory.value[navIndex.value], { fromHistory: true });
}

function goForward() {
  if (!canGoForward.value || navDisabled.value) {
    return;
  }

  navIndex.value += 1;
  void loadDirectory(navHistory.value[navIndex.value], { fromHistory: true });
}

function goUp() {
  if (navDisabled.value) {
    return;
  }

  if (atRoot.value || parentPath.value == null) {
    errorMessage.value = "Already at the filesystem root (/); cannot go up";
    return;
  }

  void loadDirectory(parentPath.value);
}

function goToAddress() {
  const trimmed = addressInput.value.trim();
  const next = trimmed === "" ? DEVICE_FS_ROOT : trimmed;
  void loadDirectory(next);
}

function openEntry(entry) {
  if (entry.type === "file") {
    return;
  }

  if (entry.type === "directory") {
    void loadDirectory(joinDevicePath(currentPath.value, entry.name));
    return;
  }

  if (entry.type === "symlink" && entry.linkTarget) {
    try {
      const target = entry.linkTarget.startsWith("/")
        ? normalizeDevicePath(entry.linkTarget)
        : joinDevicePath(currentPath.value, entry.linkTarget);
      void loadDirectory(target);
    } catch (error) {
      errorMessage.value = getErrorMessage(error, "Failed to open link target");
    }
  }
}

function entryIcon(entry) {
  if (entry.type === "directory") {
    return "folder-open";
  }

  if (entry.type === "symlink") {
    return "link";
  }

  return "file";
}

function entrySizeLabel(entry) {
  if (entry.type === "directory") {
    return "—";
  }

  return formatFileSize(entry.size);
}

function resetExplorer(startPath = DEVICE_FILES_DEFAULT_OPEN) {
  const start = normalizeDevicePath(startPath);
  navHistory.value = [start];
  navIndex.value = 0;
  currentPath.value = start;
  addressInput.value = start;
  parentPath.value = null;
  atRoot.value = false;
  errorMessage.value = "";
  entries.value = [];
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      const start =
        props.openPath && String(props.openPath).trim()
          ? resolveDevicePath(props.openPath)
          : DEVICE_FILES_DEFAULT_OPEN;
      resetExplorer(start);
      void loadDirectory(start, { fromHistory: true });
    }
  },
);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="device-files-overlay"
      role="presentation"
      @click="handleBackdropClick"
    >
      <section
        class="device-files"
        role="dialog"
        aria-modal="true"
        aria-label="File manager"
        @click.stop
      >
        <header class="device-files__header">
          <div class="device-files__title">
            <AppIcon name="folder" />
            <div>
              <h3>File manager</h3>
              <p>{{ device.displayName }} · {{ device.serial }}</p>
            </div>
          </div>
          <button type="button" class="device-files__close" title="Close" @click="handleClose">
            ×
          </button>
        </header>

        <div class="device-files__nav">
          <button
            type="button"
            class="device-files__nav-btn"
            :disabled="!canGoBack || navDisabled"
            :title="backButtonTitle"
            @click="goBack"
          >
            <AppIcon name="chevron-left" />
          </button>
          <button
            type="button"
            class="device-files__nav-btn"
            :disabled="!canGoForward || navDisabled"
            :title="forwardButtonTitle"
            @click="goForward"
          >
            <AppIcon name="chevron-right" />
          </button>
          <button
            type="button"
            class="device-files__nav-btn"
            :disabled="navDisabled"
            :title="upButtonTitle"
            @click="goUp"
          >
            <AppIcon name="chevron-up" />
          </button>
          <button
            type="button"
            class="device-files__nav-btn"
            :disabled="navDisabled"
            title="Refresh"
            @click="loadDirectory(currentPath)"
          >
            <AppIcon name="refresh" />
          </button>
          <button
            type="button"
            class="device-files__nav-btn"
            :disabled="navDisabled"
            title="Upload files to the current directory"
            @click="triggerUpload"
          >
            <AppIcon name="upload" />
          </button>
          <input
            ref="uploadInputRef"
            type="file"
            class="visually-hidden"
            @change="onUploadSelected"
          />
          <form class="device-files__address" @submit.prevent="goToAddress">
            <label class="visually-hidden" for="device-files-path">Path</label>
            <input
              id="device-files-path"
              v-model="addressInput"
              type="text"
              class="device-files__address-input"
              spellcheck="false"
              autocomplete="off"
              :disabled="navDisabled"
            />
            <button type="submit" class="device-files__address-go" :disabled="navDisabled">
              Go
            </button>
          </form>
        </div>

        <div class="device-files__list-head" aria-hidden="true">
          <span class="device-files__col device-files__col--name">Name</span>
          <span class="device-files__col device-files__col--size">Size</span>
          <span class="device-files__col device-files__col--modified">Modified</span>
          <span class="device-files__col device-files__col--actions">Actions</span>
        </div>

        <div class="device-files__body">
          <p v-if="loading || transferBusy" class="device-files__status">
            {{ transferBusy ? "Transferring files…" : "Reading directory…" }}
          </p>
          <p v-else-if="errorMessage" class="device-files__status device-files__status--error">
            {{ errorMessage }}
          </p>
          <p v-else-if="isEmpty" class="device-files__status">This folder is empty</p>
          <ul v-else class="device-files__entries" role="list">
            <li
              v-for="entry in entries"
              :key="entry.name"
              class="device-files__row"
              :class="{
                'device-files__row--dir': entry.type === 'directory',
                'device-files__row--link': entry.type === 'symlink',
              }"
            >
              <button
                type="button"
                class="device-files__entry"
                @click="openEntry(entry)"
              >
                <span class="device-files__col device-files__col--name">
                  <AppIcon :name="entryIcon(entry)" class="device-files__entry-icon" />
                  <span class="device-files__entry-name">{{ entry.name }}</span>
                </span>
                <span class="device-files__col device-files__col--size">
                  {{ entrySizeLabel(entry) }}
                </span>
                <span class="device-files__col device-files__col--modified">
                  {{ entry.modified || "—" }}
                </span>
              </button>
              <div class="device-files__col device-files__col--actions">
                <button
                  v-if="entry.type === 'file'"
                  type="button"
                  class="device-files__action-btn"
                  title="Download to computer"
                  :disabled="navDisabled"
                  @click="downloadEntry(entry)"
                >
                  <AppIcon name="download" />
                </button>
              </div>
            </li>
          </ul>
        </div>

        <footer class="device-files__footer">
          <span>{{ entries.length }} item(s)</span>
          <span class="device-files__footer-path">{{ currentPath }}</span>
        </footer>
      </section>
    </div>
  </Teleport>
</template>
