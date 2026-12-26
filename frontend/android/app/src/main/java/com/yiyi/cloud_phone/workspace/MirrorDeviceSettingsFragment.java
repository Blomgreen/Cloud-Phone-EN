package com.yiyi.cloud_phone.workspace;

import org.json.JSONObject;

public class MirrorDeviceSettingsFragment extends CastSettingsTabFragment {
    @Override
    protected void buildForm(CastFormBuilder form) {
        JSONObject device = CastJson.section(host.getMirrorSettings(), "device");
        form.addSwitch(
                "Show touch points",
                "Overlays touch position indicators on the cast.",
                CastJson.bool(device, "showTouches", false),
                value -> CastJson.putBool(device, "showTouches", value)
        );
        form.addSwitch(
                "Keep awake",
                "Keeps the device awake during casting where possible.",
                CastJson.bool(device, "stayAwake", false),
                value -> CastJson.putBool(device, "stayAwake", value)
        );
        form.addSwitch(
                "Turn off device screen",
                "Turns the screen off automatically after casting starts.",
                CastJson.bool(device, "turnScreenOff", false),
                value -> CastJson.putBool(device, "turnScreenOff", value)
        );
        form.addSwitch(
                "Turn screen on at start",
                "Mutually exclusive with no auto wake-up.",
                CastJson.bool(device, "powerOn", true),
                value -> CastJson.putBool(device, "powerOn", value)
        );
        form.addSwitch(
                "No auto wake-up",
                "Does not actively turn the screen on when connecting.",
                CastJson.bool(device, "noPowerOn", false),
                value -> CastJson.putBool(device, "noPowerOn", value)
        );
        form.addSwitch(
                "Keep virtual display active",
                "Lowers the chance the system reclaims the virtual display.",
                CastJson.bool(device, "keepActive", false),
                value -> CastJson.putBool(device, "keepActive", value)
        );
        form.addNumberField(
                "Screen-off timeout (s)",
                "0 uses the system default.",
                String.valueOf(CastJson.integer(device, "screenOffTimeout", 0)),
                false,
                value -> CastJson.putInt(device, "screenOffTimeout", parseInt(value, 0))
        );
        form.addBanner("Device options sync to scrcpy-server via codecOptions in WebSocket type 101.");
    }

    private static int parseInt(String raw, int fallback) {
        try {
            return Integer.parseInt(raw);
        } catch (Exception error) {
            return fallback;
        }
    }
}
