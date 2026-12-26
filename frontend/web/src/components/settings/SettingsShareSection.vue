<script setup>
/**
 * The "Read-only share" card on the Settings page.
 *
 * Why this card exists: previously, showing the screen to a colleague meant handing over the
 * admin password - which also granted install, uninstall and terminal access. What is generated
 * here is a time-limited, read-only, revocable link. The plaintext link appears only once in the
 * create response (the server keeps only a hash), so it must be shown and copied right away.
 */
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { NInput, NSelect } from "naive-ui";

import UiButton from "../ui/UiButton.vue";
import { useAppFeedback } from "../../composables/useAppFeedback.js";
import { getErrorMessage } from "../../utils/api.js";
import { requestConfirm } from "../../utils/confirm-dialog.js";
import { formatDate } from "../../utils/format-date.js";
import { logInfo, logWarn } from "../../utils/app-event-logger.js";
import {
  SHARE_TTL_HOURS,
  createShareLink,
  fetchShareLinks,
  revokeShareLink,
} from "../../utils/share-api.js";

const { t } = useI18n();
const feedback = useAppFeedback();

const label = ref("");
const ttlHours = ref(SHARE_TTL_HOURS[2] ?? 24);
const generating = ref(false);
const loading = ref(false);
const denied = ref(false);
const links = ref([]);
/** The freshly generated link: kept only for this session; a page refresh loses it (the server cannot return it). */
const fresh = ref(null);
const copied = ref(false);

const ttlOptions = computed(() =>
  SHARE_TTL_HOURS.map((hours) => ({ label: t("share.ttlHours", { hours }), value: hours })),
);

function describeError(error, fallbackKey) {
  return getErrorMessage(error, t(fallbackKey));
}

async function loadLinks() {
  loading.value = true;

  try {
    const result = await fetchShareLinks();
    denied.value = result.denied;
    links.value = result.items;

    if (result.denied) {
      logWarn("share", "share.list.denied", "Current credentials cannot manage share links", {
        details: { message: result.message },
      });
    }
  } catch (error) {
    // A failed list fetch must not break generation too: just notify; the form stays usable
    feedback.error(describeError(error, "share.listFailed"));
    logWarn("share", "share.list.failed", "Failed to fetch share links");
  } finally {
    loading.value = false;
  }
}

async function handleGenerate() {
  if (generating.value) {
    return;
  }

  generating.value = true;
  copied.value = false;

  try {
    const result = await createShareLink({ label: label.value, ttlMinutes: ttlHours.value * 60 });
    fresh.value = {
      id: result.share?.id ?? "",
      label: result.share?.label ?? label.value,
      expiresAt: result.share?.expiresAt ?? null,
      link: result.link,
    };
    logInfo("share", "share.create", `Generated read-only share link: ${fresh.value.label}`, {
      details: { ttlMinutes: ttlHours.value * 60 },
    });
    await loadLinks();
  } catch (error) {
    feedback.error(describeError(error, "share.createFailed"));
    logWarn("share", "share.create.failed", "Failed to generate read-only share link");
  } finally {
    generating.value = false;
  }
}

async function writeToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Non-secure contexts (http + LAN IP) have no clipboard API; fall back to select-and-copy
  const holder = document.createElement("textarea");
  holder.value = text;
  holder.setAttribute("readonly", "");
  holder.style.position = "fixed";
  holder.style.opacity = "0";
  document.body.appendChild(holder);
  holder.select();

  try {
    if (!document.execCommand("copy")) {
      throw new Error("copy command rejected");
    }
  } finally {
    document.body.removeChild(holder);
  }
}

async function handleCopy() {
  const link = fresh.value?.link;

  if (!link) {
    return;
  }

  try {
    await writeToClipboard(link);
    copied.value = true;
    feedback.success(t("share.copied"));
  } catch {
    // Not silent: when copying fails the link is still selectable, so prompt the user to copy manually
    copied.value = false;
    feedback.error(t("share.copyFailed"));
  }
}

async function handleRevoke(item) {
  const name = item?.label || t("share.untitled");
  const confirmed = await requestConfirm({
    message: t("share.revokeConfirm", { label: name }),
    confirmText: t("share.revoke"),
    danger: true,
  });

  if (!confirmed) {
    return;
  }

  const result = await revokeShareLink(item.id);

  if (!result.ok) {
    feedback.error(result.message || t("share.revokeFailed"));
    logWarn("share", "share.revoke.failed", `Failed to revoke share link: ${name}`);
    return;
  }

  if (fresh.value?.id && fresh.value.id === item.id) {
    fresh.value = null;
  }

  feedback.success(t("share.revoked"));
  logInfo("share", "share.revoke", `Revoked share link: ${name}`);
  await loadLinks();
}

onMounted(loadLinks);
</script>

<template>
  <div class="settings-section shell-panel-content">
    <p v-if="denied" class="share-denied">{{ t("share.adminOnly") }}</p>

    <template v-else>
      <p class="share-intro">{{ t("share.desc") }}</p>

      <form class="share-form" @submit.prevent="handleGenerate">
        <dl class="shell-form-rows">
          <div class="shell-form-row">
            <dt class="shell-form-row__label">{{ t("share.label") }}</dt>
            <dd class="shell-form-row__control">
              <NInput
                v-model:value="label"
                size="small"
                :maxlength="40"
                :placeholder="t('share.labelPlaceholder')"
              />
            </dd>
          </div>
          <div class="shell-form-row">
            <dt class="shell-form-row__label">{{ t("share.ttl") }}</dt>
            <dd class="shell-form-row__control">
              <NSelect v-model:value="ttlHours" :options="ttlOptions" size="small" />
            </dd>
          </div>
        </dl>

        <div class="shell-form-actions">
          <UiButton variant="primary" attr-type="submit" :loading="generating">
            {{ generating ? t("share.generating") : t("share.generate") }}
          </UiButton>
          <UiButton variant="ghost" :loading="loading" @click="loadLinks">
            {{ t("share.refresh") }}
          </UiButton>
        </div>
      </form>

      <section v-if="fresh" class="share-fresh">
        <h4 class="share-fresh__title">{{ t("share.createdTitle") }}</h4>
        <p class="share-fresh__hint">{{ t("share.createdHint") }}</p>
        <div class="share-fresh__row">
          <code class="share-fresh__link">{{ fresh.link }}</code>
          <UiButton size="small" :block="false" @click="handleCopy">
            {{ copied ? t("share.copied") : t("share.copy") }}
          </UiButton>
        </div>
        <p class="share-fresh__meta">
          {{ t("share.expiresAt", { time: formatDate(fresh.expiresAt) }) }}
        </p>
      </section>

      <h4 class="share-list__title">{{ t("share.listTitle") }}</h4>
      <p v-if="!links.length" class="share-list__empty">{{ t("share.listEmpty") }}</p>
      <ul v-else class="share-list">
        <li v-for="item in links" :key="item.id" class="share-list__item">
          <div class="share-list__main">
            <strong class="share-list__label">{{ item.label || t("share.untitled") }}</strong>
            <p class="share-list__meta">
              <span>{{ t("share.colExpires") }} · {{ formatDate(item.expiresAt) }}</span>
              <span>
                {{ t("share.colLastUsed") }} ·
                {{ item.lastUsedAt ? formatDate(item.lastUsedAt) : t("share.neverUsed") }}
              </span>
            </p>
          </div>
          <UiButton variant="ghost" size="small" @click="handleRevoke(item)">
            {{ t("share.revoke") }}
          </UiButton>
        </li>
      </ul>
    </template>
  </div>
</template>
