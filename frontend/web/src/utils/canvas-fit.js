/**
 * Aspect-ratio adaptive canvas layout (the video picture == the canvas CSS box).
 *
 * Why a separate module: canvas is a replaced element, so `object-fit` has **no effect** on it. Previously
 * width/height:100% stretched the canvas to fill the container, non-uniformly scaling the bitmap — the picture distorted,
 * and the touch mapping (mapClientToVideoLocal in utils/canvas-rotation.js) derives the letterbox from the canvas
 * box aspect ratio; after stretching, the computed letterbox no longer matched the real picture, so taps were necessarily offset.
 *
 * The approach here: compute the real picture rectangle from "container size + video aspect ratio" and set the canvas CSS
 * box to exactly that rectangle, centered. Then
 *   1. box aspect ratio == video aspect ratio ⇒ the bitmap scales uniformly, no distortion at any container ratio;
 *   2. canvas.getBoundingClientRect() is exactly the picture rectangle ⇒ touch coordinates align 1:1 with picture pixels,
 *      the letterbox correction in canvas-rotation.js naturally reduces to 0 (no change needed to that file);
 *   3. the empty space around the picture is covered by the parent container background — the letterbox.
 */

/** Inline style properties that need snapshot/restore: restored on destroy so they do not affect other players reusing the same canvas. */
const MANAGED_STYLE_PROPS = ["position", "left", "top", "width", "height"];

export class CanvasFitLayout {
  /**
   * @param {HTMLCanvasElement | null} canvas
   */
  constructor(canvas) {
    this.canvas = canvas ?? null;
    this.host = canvas?.parentElement ?? null;
    /** Video (bitmap) size; 0 means the first frame has not arrived yet */
    this.videoSize = { width: 0, height: 0 };
    /** The picture rectangle inside the host container (CSS px, host coordinate system); read by touch/rotation mapping */
    this.contentRect = null;
    this._prevStyle = null;
    this._hostPositionPatched = false;
    this._resizeObserver = null;

    if (this.canvas && this.host) {
      this.#attach();
    }
  }

  #attach() {
    // Only add a positioning context when the host is static; the rotation wrapper may already have position set by canvas-rotation.js
    // and must not be overwritten. sync() re-checks to avoid a mismatch after an external reset.
    this.#ensureHostPositioned();

    this._prevStyle = {};
    for (const prop of MANAGED_STYLE_PROPS) {
      this._prevStyle[prop] = this.canvas.style[prop] ?? "";
    }
    this.canvas.style.position = "absolute";

    // The container size changes with window resizing, fullscreen, and preview rotation (canvas-rotation.js rewrites the wrapper width/height)
    if (typeof ResizeObserver === "function") {
      this._resizeObserver = new ResizeObserver(() => this.sync());
      this._resizeObserver.observe(this.host);
    }

    this.sync();
  }

  #ensureHostPositioned() {
    if (!this.host) {
      return;
    }
    // If inline styles are already set, skip computed style to reduce layout reads
    if (this.host.style.position) {
      return;
    }
    if (getComputedStyle(this.host).position === "static") {
      this.host.style.position = "relative";
      this._hostPositionPatched = true;
    }
  }

  /** Called after the first frame decodes; does nothing layout-wise if the size is unchanged. */
  setVideoSize(width, height) {
    const nextWidth = Math.max(0, Math.floor(Number(width) || 0));
    const nextHeight = Math.max(0, Math.floor(Number(height) || 0));
    if (nextWidth === this.videoSize.width && nextHeight === this.videoSize.height) {
      return;
    }
    this.videoSize = { width: nextWidth, height: nextHeight };
    this.sync();
  }

  /**
   * Recompute the picture rectangle from the container size and video aspect ratio and apply it as inline styles.
   * @returns {{ left: number, top: number, width: number, height: number } | null}
   */
  sync() {
    if (!this.canvas || !this.host) {
      return null;
    }
    this.#ensureHostPositioned();

    const hostWidth = Math.max(1, Math.floor(this.host.clientWidth || 0));
    const hostHeight = Math.max(1, Math.floor(this.host.clientHeight || 0));
    const { width: videoWidth, height: videoHeight } = this.videoSize;

    let width = hostWidth;
    let height = hostHeight;

    if (videoWidth > 0 && videoHeight > 0) {
      // Take the smaller of the two scale ratios ⇒ uniform scaling, fully visible; rounding each direction separately leaves
      // an aspect-ratio error < 1px, causing no visible distortion or touch offset
      const scale = Math.min(hostWidth / videoWidth, hostHeight / videoHeight);
      width = Math.max(1, Math.round(videoWidth * scale));
      height = Math.max(1, Math.round(videoHeight * scale));
    }

    const left = Math.max(0, Math.floor((hostWidth - width) / 2));
    const top = Math.max(0, Math.floor((hostHeight - height) / 2));
    this.contentRect = { left, top, width, height };

    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.canvas.style.left = `${left}px`;
    this.canvas.style.top = `${top}px`;
    return this.contentRect;
  }

  destroy() {
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;

    // Restore inline styles: players such as the audio visualizer reuse the same canvas, and leftover absolute positioning
    // and px sizes would misalign them
    if (this.canvas && this._prevStyle) {
      for (const prop of MANAGED_STYLE_PROPS) {
        this.canvas.style[prop] = this._prevStyle[prop] ?? "";
      }
    }
    if (this.host && this._hostPositionPatched && this.host.style.position === "relative") {
      this.host.style.position = "";
    }
    this._prevStyle = null;
    this._hostPositionPatched = false;
    this.contentRect = null;
  }
}
