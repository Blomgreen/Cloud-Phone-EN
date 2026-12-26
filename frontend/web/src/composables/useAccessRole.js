import { computed, reactive } from "vue";

import { fetchAccessRole } from "../utils/share-api.js";
import { logInfo, logWarn } from "../utils/app-event-logger.js";

/**
 * Global access role (admin / viewer / unknown).
 *
 * Why a module-level singleton instead of a request per component:
 * The role is "a one-time fact for the whole console" — the banner, the device gallery, the workspace toolbar, and the settings page
 * all read the same value; each component doing its own GET /api/access wastes requests and produces transient inconsistencies
 * (the banner already shows read-only while buttons are still clickable). A reactive singleton is queried once at startup
 * and refreshed explicitly via refresh() afterwards.
 */
const state = reactive({
  role: "unknown",
  readOnly: false,
  ready: false,
});

export async function refreshAccessRole() {
  try {
    const access = await fetchAccessRole();

    if (state.role !== access.role) {
      logInfo("auth", "access.role", `Access role: ${access.role}`);
    }

    state.role = access.role;
    state.readOnly = access.readOnly;

    return { ...access };
  } catch (error) {
    // Failing to determine the role does not mean admin: better to stay unknown (no read-only banner, but write operations will hit 401/403 on their own),
    // rather than misreading a viewer as admin.
    state.role = "unknown";
    state.readOnly = false;
    logWarn("auth", "access.role.failed", "Failed to query the access role", {
      details: { error: error instanceof Error ? error.message : String(error ?? "") },
    });

    return { role: "unknown", readOnly: false };
  } finally {
    state.ready = true;
  }
}

/**
 * Flip authState into "a signed-in viewer session".
 * Share access has no admin session, but the console shell only checks authenticated —
 * so this rewrites it in one place instead of scattering three assignments through AppShell.
 */
export function markViewerSession(authState) {
  if (!authState) {
    return;
  }

  authState.authenticated = true;
  authState.requiresPasswordChange = false;
  authState.booting = false;
}

export function useAccessRole() {
  return {
    role: computed(() => state.role),
    readOnly: computed(() => state.readOnly),
    ready: computed(() => state.ready),
    refresh: refreshAccessRole,
  };
}
