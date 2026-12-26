# plan · T-438

1. `utils/h264-decoder-config.js`: add `ACCEL_CANDIDATES` and `pickSupportedConfig(base, startIndex)`.
2. `utils/ws-scrcpy-annexb-player.js`: switch `#configureFromSps` to `pickSupportedConfig`; on configuration-class errors in the `error` callback, `#retryWithNextAccel()` rebuilds the decoder and steps down an acceleration tier; `_configSeq` guards against async races.
3. `utils/h264-keyframe-guard.js`: extract keyframe waiting/throttling into a standalone guard, keeping the file ≤300 lines.
4. Verify: CDP instrumentation of `VideoDecoder` observing configure/out; compare canvas size and center pixel.
5. Docs: `tasks/T-438.md`, CHANGELOG 1.28.1.