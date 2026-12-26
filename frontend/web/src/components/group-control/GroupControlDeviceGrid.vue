<script setup>
/**
 * The group-control device grid (extracted from GroupControlPanel in T-430).
 * It only renders each device as a cast slot and relays selection/control events back to the parent;
 * the selection set and batch-mode roles are computed by the parent and passed down - the component holds no state.
 */
import GroupControlCastSlot from "../GroupControlCastSlot.vue";

const props = defineProps({
  devices: {
    type: Array,
    required: true,
  },
  batchMode: {
    type: Boolean,
    default: false,
  },
  screenshotUrl: {
    type: Function,
    required: true,
  },
  isDeviceActive: {
    type: Function,
    required: true,
  },
  getBatchRole: {
    type: Function,
    required: true,
  },
  registerSlot: {
    type: Function,
    required: true,
  },
});

const emit = defineEmits(["toggle-select", "control-relay"]);

function isActive(serial) {
  return props.isDeviceActive(serial);
}

function batchRoleFor(serial) {
  return props.getBatchRole(serial);
}
</script>

<template>
  <div class="group-control-grid">
    <GroupControlCastSlot
      v-for="device in props.devices"
      :key="device.serial"
      :device="device"
      :selected="isActive(device.serial)"
      :screenshot-url="props.screenshotUrl(device.serial)"
      :batch-mode="props.batchMode"
      :batch-role="batchRoleFor(device.serial)"
      :register-slot="props.registerSlot"
      @toggle-select="emit('toggle-select', device.serial)"
      @control-relay="emit('control-relay', $event)"
    />
  </div>
</template>
