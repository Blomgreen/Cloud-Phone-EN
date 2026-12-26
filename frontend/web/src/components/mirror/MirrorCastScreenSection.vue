<script setup>
import { computed, onMounted, watch } from "vue";
import { NCollapseItem, NDivider, NForm, NInputNumber, NSwitch } from "naive-ui";
import MirrorSearchableSelect from "./MirrorSearchableSelect.vue";

import {
  DISPLAY_IME_POLICIES,
  NEW_DISPLAY_CUSTOM,
  NEW_DISPLAY_MAIN,
  NEW_DISPLAY_OFF,
  NEW_DISPLAY_PRESET_GROUPS,
} from "../../utils/mirror-screen-constants.js";
import {
  applyNewDisplaySelect,
  ensureSuggestedDpi,
  isNewDisplayEnabled,
} from "../../utils/mirror-screen-utils.js";
import MirrorSettingRow from "./MirrorSettingRow.vue";

const props = defineProps({
  screen: {
    type: Object,
    required: true,
  },
  displays: {
    type: Array,
    required: true,
  },
  apps: {
    type: Array,
    required: true,
  },
});

const newDisplayActive = computed(() => isNewDisplayEnabled(props.screen));

const showNewDisplayDetails = computed(() => {
  const select = String(props.screen.newDisplaySelect ?? "");

  return (
    select === NEW_DISPLAY_CUSTOM ||
    (select.includes("x") && select.includes("/"))
  );
});

const displayOptions = computed(() =>
  props.displays.map((item) => ({ label: item.label, value: item.value })),
);

const newDisplaySelectOptions = computed(() => {
  const options = [
    { label: "Off (use display-id)", value: NEW_DISPLAY_OFF },
    { label: "Main screen size and density", value: NEW_DISPLAY_MAIN },
    { label: "Custom resolution / DPI", value: NEW_DISPLAY_CUSTOM },
  ];

  for (const group of NEW_DISPLAY_PRESET_GROUPS) {
    options.push({
      type: "group",
      label: group.label,
      key: group.label,
      children: group.options.map((item) => ({
        label: item.label,
        value: item.value,
      })),
    });
  }

  return options;
});

const imePolicyOptions = computed(() =>
  DISPLAY_IME_POLICIES.map((item) => ({ label: item.label, value: item.value })),
);

const appSelectOptions = computed(() => [
  { label: "No app", value: "" },
  ...props.apps.map((app) => ({
    label: `${app.label} — ${app.packageName ?? app.value}`,
    value: app.value,
  })),
]);

const displayIdHelp = computed(() => {
  if (newDisplayActive.value) {
    return "A new virtual display is enabled; this is mutually exclusive with --display-id and will be ignored.";
  }
  return "Maps to --display-id; choose the physical display to mirror.";
});

function onNewDisplaySelectChange(value) {
  applyNewDisplaySelect(props.screen, value);
  ensureSuggestedDpi(props.screen);
}

watch(
  () => [props.screen.newDisplayWidth, props.screen.newDisplayHeight],
  () => ensureSuggestedDpi(props.screen),
  { immediate: true },
);

watch(
  () => props.screen.newDisplayDpiManual,
  (manual) => {
    if (!manual) {
      ensureSuggestedDpi(props.screen);
    }
  },
);

onMounted(() => {
  const select = String(props.screen.newDisplaySelect ?? "");

  if (select) {
    onNewDisplaySelectChange(select);
  } else if (props.screen.useNewDisplay) {
    onNewDisplaySelectChange(NEW_DISPLAY_CUSTOM);
  }
});
</script>

<template>
  <NCollapseItem title="Screen" name="screen">
    <NForm size="small" label-placement="left">
      <MirrorSettingRow label="Cast display" :help="displayIdHelp">
        <MirrorSearchableSelect
          v-model:value="screen.displayId"
          :options="displayOptions"
          :disabled="newDisplayActive"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="New display"
        help="Maps to --new-display: creates a standalone virtual display and mirrors its content; mutually exclusive with display-id. Pick a preset or a custom resolution."
      >
        <MirrorSearchableSelect
          :value="screen.newDisplaySelect ?? NEW_DISPLAY_OFF"
          :options="newDisplaySelectOptions"
          @update:value="onNewDisplaySelectChange"
        />
      </MirrorSettingRow>

      <template v-if="showNewDisplayDetails">
        <NDivider style="margin: 0.35rem 0">Virtual display options</NDivider>

        <MirrorSettingRow label="Resolution" help="Virtual display width and height in pixels; presets fill these in automatically." nested>
          <div class="mirror-settings__resolution">
            <NInputNumber
              v-model:value="screen.newDisplayWidth"
              :min="320"
              :max="7680"
              :step="1"
              style="width: 100%"
            />
            <span>×</span>
            <NInputNumber
              v-model:value="screen.newDisplayHeight"
              :min="320"
              :max="7680"
              :step="1"
              style="width: 100%"
            />
          </div>
        </MirrorSettingRow>

        <MirrorSettingRow label="DPI" help="Virtual display density; suggested automatically from the resolution when Manual DPI is off." nested>
          <NInputNumber
            v-model:value="screen.newDisplayDpi"
            :min="120"
            :max="640"
            :step="1"
            :readonly="!screen.newDisplayDpiManual"
            style="width: 100%"
            @focus="screen.newDisplayDpiManual = true"
          />
        </MirrorSettingRow>

        <MirrorSettingRow
          label="Manual DPI"
          help="When on, DPI is no longer adjusted automatically from the resolution."
          variant="checkbox"
          nested
        >
          <template #control>
            <NSwitch v-model:value="screen.newDisplayDpiManual" />
          </template>
        </MirrorSettingRow>

        <MirrorSettingRow
          label="Start app"
          help="Maps to --start-app: after connecting, launches this package name on the new virtual display (not the main screen). Search for a package name at the top after expanding."
          nested
        >
          <MirrorSearchableSelect
            v-model:value="screen.newDisplayApp"
            :options="appSelectOptions"
            placeholder="No app"
            search-placeholder="Search app name or package name"
          />
        </MirrorSettingRow>
      </template>

      <MirrorSettingRow
        label="Flexible virtual display"
        help="Maps to --flex-display: lets the virtual display resize with the window ratio (requires a new display)."
        variant="checkbox"
      >
        <template #control>
          <NSwitch v-model:value="screen.flexDisplay" :disabled="!newDisplayActive" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Keep content on close"
        help="Maps to --no-vd-destroy-content: keeps the virtual display content when it is closed."
        variant="checkbox"
      >
        <template #control>
          <NSwitch v-model:value="screen.noVdDestroyContent" :disabled="!newDisplayActive" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="No system decorations"
        help="Maps to --no-vd-system-decorations: hides the virtual display system decorations (title bar, etc.)."
        variant="checkbox"
      >
        <template #control>
          <NSwitch v-model:value="screen.noVdSystemDecorations" :disabled="!newDisplayActive" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="IME policy"
        help="Maps to --display-ime-policy; local is the virtual display's local input method (recommended by escrcpy)."
      >
        <MirrorSearchableSelect
          v-model:value="screen.displayImePolicy"
          :options="imePolicyOptions"
          :disabled="!newDisplayActive"
        />
      </MirrorSettingRow>
    </NForm>
  </NCollapseItem>
</template>
