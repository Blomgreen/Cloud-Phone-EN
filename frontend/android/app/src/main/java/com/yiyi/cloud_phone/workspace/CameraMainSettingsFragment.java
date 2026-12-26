package com.yiyi.cloud_phone.workspace;

import org.json.JSONObject;

public class CameraMainSettingsFragment extends CastSettingsTabFragment {
    private static final int CAMERA_MIN_SDK = 31;

    @Override
    protected void buildForm(CastFormBuilder form) {
        JSONObject camera = CastJson.section(host.getCameraSettings(), "camera");
        int sdk = host.getDeviceSdk();
        if (sdk > 0 && sdk < CAMERA_MIN_SDK) {
            form.addBanner("Camera casting requires Android 12 (API 31) or above; current SDK " + sdk + ".");
        }

        form.addTextField(
                "Camera ID",
                "Leave empty to pick the first camera matching the orientation.",
                CastJson.text(camera, "cameraId", ""),
                value -> CastJson.putText(camera, "cameraId", value)
        );
        form.addSpinner(
                "Orientation",
                "Mutually exclusive with camera ID (ignored when an ID is given).",
                CastOptionLists.cameraFacings(),
                CastJson.text(camera, "facing", "back"),
                value -> CastJson.putText(camera, "facing", value)
        );
        form.addTextField(
                "Capture size",
                "e.g. 1920x1080; empty selects automatically.",
                CastJson.text(camera, "size", ""),
                value -> CastJson.putText(camera, "size", value)
        );
        form.addSpinner(
                "Aspect ratio",
                "Used to filter resolutions when no size is given.",
                CastOptionLists.cameraAspectRatios(),
                CastJson.text(camera, "aspectRatio", ""),
                value -> CastJson.putText(camera, "aspectRatio", value)
        );
        form.addNumberField(
                "Capture frame rate",
                "Maps to --camera-fps; default 30.",
                String.valueOf(CastJson.integer(camera, "fps", 30)),
                false,
                value -> CastJson.putInt(camera, "fps", parseInt(value, 30))
        );
        form.addSwitch(
                "High-speed mode",
                "Requires device support for high-speed sizes.",
                CastJson.bool(camera, "highSpeed", false),
                value -> CastJson.putBool(camera, "highSpeed", value)
        );
        form.addSwitch(
                "Turn on torch at start",
                "Maps to --camera-torch.",
                CastJson.bool(camera, "torch", false),
                value -> CastJson.putBool(camera, "torch", value)
        );
        form.addNumberField(
                "Initial zoom",
                "Maps to --camera-zoom.",
                String.valueOf(CastJson.number(camera, "zoom", 1)),
                true,
                value -> CastJson.putNumber(camera, "zoom", parseDouble(value, 1))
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
