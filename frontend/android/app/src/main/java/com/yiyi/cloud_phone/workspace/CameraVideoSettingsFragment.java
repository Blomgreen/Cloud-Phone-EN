package com.yiyi.cloud_phone.workspace;

import org.json.JSONObject;

public class CameraVideoSettingsFragment extends CastSettingsTabFragment {
    @Override
    protected void buildForm(CastFormBuilder form) {
        JSONObject camera = CastJson.section(host.getCameraSettings(), "camera");
        form.addSpinner(
                "Max long side",
                "Applies when camera-size is not specified.",
                CastOptionLists.resolutions(),
                CastJson.text(camera, "resolution", "1080p"),
                value -> CastJson.putText(camera, "resolution", value)
        );
        form.addNumberField(
                "Video bitrate (Mbps)",
                "A higher bitrate is recommended for camera video.",
                String.valueOf(CastJson.number(camera, "bitRateMbps", 8)),
                true,
                value -> CastJson.putNumber(camera, "bitRateMbps", parseDouble(value, 8))
        );
        form.addNumberField(
                "Max encode frame rate",
                "The smaller of this and the capture frame rate applies.",
                String.valueOf(CastJson.integer(camera, "maxFps", 30)),
                false,
                value -> CastJson.putInt(camera, "maxFps", parseInt(value, 30))
        );
        form.addSpinner(
                "Video encoder",
                "Prefers H.264 hardware encoding.",
                CastOptionLists.videoEncoders(),
                CastJson.text(camera, "encoder", ""),
                value -> CastJson.putText(camera, "encoder", value)
        );
        form.addNumberField(
                "Keyframe interval (s)",
                "I-frame interval.",
                String.valueOf(CastJson.integer(camera, "iFrameInterval", 10)),
                false,
                value -> CastJson.putInt(camera, "iFrameInterval", parseInt(value, 10))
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
