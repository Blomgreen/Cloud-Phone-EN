import { reactive } from "vue";

/**
 * A minimal Promise bridge for app-level confirm dialogs.
 *
 * Why not window.confirm:
 * - the native browser dialog has uncontrollable style and language on read-only shares/mobile, and blocks the whole render thread;
 * - the native dialog cannot highlight "dangerous actions" in red or carry rich-text context such as the current holder;
 * - calling the native dialog directly inside a component makes testing and accessibility hard to cover.
 */

const state = reactive({
  open: false,
  title: "",
  message: "",
  confirmText: "",
  cancelText: "",
  danger: false,
  /** @type {((value: boolean) => void) | null} */
  resolve: null,
});

export const confirmState = state;

/**
 * @param {{ title?: string, message?: string, confirmText?: string, cancelText?: string, danger?: boolean }} options
 * @returns {Promise<boolean>} true=confirmed, false=cancelled/closed
 */
export function requestConfirm(options = {}) {
  // Only one pending confirm dialog is allowed at a time: an older request settles as "cancelled" so the Promise never hangs forever.
  if (state.resolve) {
    state.resolve(false);
    state.resolve = null;
  }

  return new Promise((resolve) => {
    state.resolve = resolve;
    state.title = options.title ?? "";
    state.message = options.message ?? "";
    state.confirmText = options.confirmText ?? "";
    state.cancelText = options.cancelText ?? "";
    state.danger = Boolean(options.danger);
    state.open = true;
  });
}

/** @param {boolean} value */
export function settleConfirm(value) {
  const resolve = state.resolve;
  state.resolve = null;
  state.open = false;
  resolve?.(Boolean(value));
}
