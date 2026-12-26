package com.yiyi.cloud_phone.workspace;

import org.json.JSONObject;

public class MirrorVideoSettingsFragment extends CastSettingsTabFragment {
    @Override
    protected void buildForm(CastFormBuilder form) {
        JSONObject video = CastJson.section(host.getMirrorSettings(), "video");
        form.addSwitch(
                "Disable video (audio only)",
                "When on, audio only; requires Android 11+.",
                CastJson.bool(video, "disabled", false),
                value -> CastJson.putBool(video, "disabled", value)
        );
        form.addSpinner(
                "Video encoder",
                "Prefers the H.264 hardware encoder.",
                CastOptionLists.videoEncoders(),
                CastJson.text(video, "encoder", ""),
                value -> CastJson.putText(video, "encoder", value)
        );
        form.addNumberField(
                "Bitrate (Mbps)",
                "Maps to scrcpy --video-bit-rate.",
                String.valueOf(CastJson.number(video, "bitRateMbps", 5)),
                true,
                value -> CastJson.putNumber(video, "bitRateMbps", parseDouble(value, 5))
        );
        form.addNumberField(
                "Refresh rate (fps)",
                "Maps to --max-fps.",
                String.valueOf(CastJson.integer(video, "maxFps", 60)),
                false,
                value -> CastJson.putInt(video, "maxFps", parseInt(value, 60))
        );
        form.addSpinner(
                "Resolution",
                "Max encode long side, scaled proportionally.",
                CastOptionLists.resolutions(),
                CastJson.text(video, "resolution", "1080p"),
                value -> CastJson.putText(video, "resolution", value)
        );
        form.addTextField(
                "Crop region",
                "Format W:H:x:y; empty means no crop.",
                CastJson.text(video, "crop", ""),
                value -> CastJson.putText(video, "crop", value)
        );
        form.addSpinner(
                "Display orientation (capture)",
                "Rotates the encoded video, not just the preview.",
                CastOptionLists.captureOrientations(),
                CastJson.text(video, "captureOrientation", "0"),
                value -> CastJson.putText(video, "captureOrientation", value)
        );
        form.addNumberField(
                "Keyframe interval (s)",
                "I-frame interval; some devices may ignore it.",
                String.valueOf(CastJson.integer(video, "iFrameInterval", 10)),
                false,
                value -> CastJson.putInt(video, "iFrameInterval", parseInt(value, 10))
        );
        form.addNumberField(
                "Preview rotation (°)",
                "Rotates only the client preview; does not affect device-side capture.",
                String.valueOf(CastJson.integer(video, "rotationDeg", 0)),
                false,
                value -> CastJson.putInt(video, "rotationDeg", parseInt(value, 0))
        );
    }

    private static int parseInt(String raw, int fallback) {
        try {
            return Integer.parseInt(raw);
        } catch (Exception error) {
            return fallback;
        }
    }

    private static double parseDouble(String raw, double fallback) {
        try {
            return Double.parseDouble(raw);
        } catch (Exception error) {
            return fallback;
        }
    }
}
