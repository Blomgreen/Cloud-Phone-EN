<script setup>
import { ref } from "vue";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  deviceName: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["close", "send"]);

const text = ref("");

function handleClose() {
  emit("close");
}

function handleSend() {
  const value = text.value;

  if (!value) {
    return;
  }

  emit("send", value);
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="device-files-overlay"
      role="presentation"
      @click="handleClose"
    >
      <section
        class="send-text"
        role="dialog"
        aria-modal="true"
        aria-label="Send text to phone"
        @click.stop
      >
        <header class="send-text__header">
          <h3>Send text to phone</h3>
          <button
            type="button"
            class="device-files__close"
            title="Close"
            @click="handleClose"
          >
            ×
          </button>
        </header>
        <div class="send-text__body">
          <p class="send-text__hint">
            Typed into the field that is focused on the phone<template v-if="deviceName">
              ({{ deviceName }})</template
            >. Tap the field on the mirrored screen first, then send.
          </p>
          <textarea
            v-model="text"
            class="send-text__input"
            rows="3"
            placeholder="Type or paste text here, e.g. my-username"
            autofocus
            @keydown.enter.exact.prevent="handleSend"
          ></textarea>
        </div>
        <footer class="send-text__footer">
          <button type="button" class="send-text__cancel" @click="handleClose">
            Cancel
          </button>
          <button
            type="button"
            class="send-text__submit"
            :disabled="!text"
            @click="handleSend"
          >
            Send to phone
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.send-text {
  display: flex;
  flex-direction: column;
  width: min(520px, 100%);
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg-elevated);
  box-shadow: 0 24px 48px rgb(0 0 0 / 0.22);
  overflow: hidden;
}

.send-text__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--line);
}

.send-text__header h3 {
  margin: 0;
  font-size: 1rem;
}

.send-text__body {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem;
}

.send-text__hint {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.send-text__input {
  width: 100%;
  resize: vertical;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  padding: 0.6rem 0.7rem;
  font: inherit;
}

.send-text__footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  padding: 0.85rem 1rem;
  border-top: 1px solid var(--line);
}

.send-text__cancel,
.send-text__submit {
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 0.45rem 0.9rem;
  font: inherit;
  cursor: pointer;
  background: transparent;
  color: inherit;
}

.send-text__submit {
  background: var(--accent);
  border-color: transparent;
  color: #fff;
}

.send-text__submit:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>