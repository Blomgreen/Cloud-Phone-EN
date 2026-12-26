<script setup>
import { NCollapseItem, NForm, NInputNumber, NSwitch } from "naive-ui";

import MirrorSettingRow from "./MirrorSettingRow.vue";

defineProps({
  deviceOptions: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <NCollapseItem title="Device" name="device">
    <NForm size="small" label-placement="left">
      <MirrorSettingRow label="Show touches" help="Overlays touch position indicators on the cast canvas; useful for demonstrations." variant="checkbox">
        <template #control>
          <NSwitch v-model:value="deviceOptions.showTouches" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Stay awake"
        help="Keeps the device awake during casting to avoid the system sleeping and interrupting the session."
        variant="checkbox"
      >
        <template #control>
          <NSwitch v-model:value="deviceOptions.stayAwake" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Turn device screen off"
        help="Maps to --turn-screen-off: turns the screen off automatically after casting starts; toggle with the toolbar Screen off / Screen on buttons while casting."
        variant="checkbox"
      >
        <template #control>
          <NSwitch v-model:value="deviceOptions.turnScreenOff" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Power on screen at start"
        help="Tries to turn the device screen on when casting starts (mutually exclusive with No auto power on)."
        variant="checkbox"
      >
        <template #control>
          <NSwitch
            v-model:value="deviceOptions.powerOn"
            :disabled="deviceOptions.noPowerOn"
          />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow label="No auto power on" help="Maps to --no-power-on: does not turn the screen on when connecting." variant="checkbox">
        <template #control>
          <NSwitch v-model:value="deviceOptions.noPowerOn" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Keep virtual display active"
        help="Maps to --keep-active: periodically injects activity to reduce the chance the system reclaims the virtual display."
        variant="checkbox"
      >
        <template #control>
          <NSwitch v-model:value="deviceOptions.keepActive" />
        </template>
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Screen off timeout (seconds)"
        help="Maps to --screen-off-timeout; 0 means use the system default. Only applies in some scenarios."
      >
        <NInputNumber
          v-model:value="deviceOptions.screenOffTimeout"
          :min="0"
          :max="86400"
          :step="1"
          placeholder="0 = default"
          style="width: 100%"
        />
      </MirrorSettingRow>

      <MirrorSettingRow
        label="Device options are synced to the on-device scrcpy-server via codecOptions in WebSocket type 101."
        variant="banner"
        help="Sent by the browser after the connection is established; changes while casting require stopping and restarting (options are locked)."
      />
    </NForm>
  </NCollapseItem>
</template>
