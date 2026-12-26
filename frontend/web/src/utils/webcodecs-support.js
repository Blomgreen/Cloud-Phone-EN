/**
 * Browser WebCodecs decode capability probing.
 *
 * Why probe: the cast pipeline decodes H.264 with `VideoDecoder`, but the encoder dropdown also lists
 * h265/hevc/av1. Those streams have no matching decode config on the frontend (only avc1.* is constructed),
 * resulting in a black screen. Rather than letting users hit that, ask the browser "can you decode it" before they choose.
 */

/** Use one generic codec string per codec for capability probing, without depending on a real stream. */
const CODEC_PROBE_CONFIGS = {
  h264: { codec: "avc1.42E01E" },
  h265: { codec: "hvc1.1.6.L93.B0" },
  hevc: { codec: "hvc1.1.6.L93.B0" },
  av1: { codec: "av01.0.05M.08" },
};

const UNCHECKED = Object.freeze({ checked: false, supported: new Set() });

/**
 * The web player (ws-scrcpy-annexb-player + h264-config) currently parses only H.264 Annex-B
 * and builds VideoDecoder configs with avc1.* only. Even if the browser itself can decode HEVC/AV1, they must not pass here,
 * otherwise selecting one yields a black screen.
 */
export const PLAYER_DECODABLE_CODECS = new Set(["h264"]);

/** @type {{ checked: boolean, supported: Set<string> } | null} */
let cachedSupport = null;
/** @type {Promise<{ checked: boolean, supported: Set<string> }> | null} */
let pendingProbe = null;

function hasVideoDecoder() {
  return typeof VideoDecoder !== "undefined" && typeof VideoDecoder.isConfigSupported === "function";
}

async function probeOnce() {
  const supported = new Set();

  if (!hasVideoDecoder()) {
    return { checked: false, supported };
  }

  for (const [codec, config] of Object.entries(CODEC_PROBE_CONFIGS)) {
    try {
      const result = await VideoDecoder.isConfigSupported(config);
      if (result?.supported) {
        supported.add(codec);
      }
    } catch {
      // The browser rejects the configuration (including unrecognized codec strings) → treat as unsupported.
    }
  }

  return { checked: true, supported };
}

/** Synchronously read the latest probe result; returns checked=false when never probed, and callers let it pass accordingly. */
export function getVideoCodecSupport() {
  return cachedSupport ?? UNCHECKED;
}

/** Probe once and cache; concurrent calls reuse the same Promise. */
export function probeVideoCodecSupport() {
  if (cachedSupport) {
    return Promise.resolve(cachedSupport);
  }

  if (!pendingProbe) {
    pendingProbe = probeOnce().then(
      (snapshot) => {
        cachedSupport = snapshot;
        pendingProbe = null;
        return snapshot;
      },
      () => {
        const fallback = { checked: false, supported: new Set() };
        cachedSupport = fallback;
        pendingProbe = null;
        return fallback;
      },
    );
  }

  return pendingProbe;
}

/**
 * @param {string} codec
 * @param {{ checked: boolean, supported: Set<string> }} [snapshot]
 */
export function isVideoCodecSupported(codec, snapshot = getVideoCodecSupport()) {
  if (!snapshot?.checked) {
    return true;
  }

  const key = String(codec ?? "").toLowerCase();

  if (!CODEC_PROBE_CONFIGS[key]) {
    return true;
  }

  return snapshot.supported.has(key);
}

/**
 * Why an encoder entry is unusable: player = the web player does not implement it; browser = browser WebCodecs cannot decode it.
 * @param {string} codec
 * @param {{ checked: boolean, supported: Set<string> }} [snapshot]
 * @returns {"player" | "browser" | null}
 */
export function getEncoderBlockReason(codec, snapshot = getVideoCodecSupport()) {
  const key = String(codec ?? "").toLowerCase();

  if (!PLAYER_DECODABLE_CODECS.has(key)) {
    return "player";
  }

  if (snapshot?.checked && CODEC_PROBE_CONFIGS[key] && !snapshot.supported.has(key)) {
    return "browser";
  }

  return null;
}

/** For tests / re-probing only. */
export function resetVideoCodecSupportProbe() {
  cachedSupport = null;
  pendingProbe = null;
}
