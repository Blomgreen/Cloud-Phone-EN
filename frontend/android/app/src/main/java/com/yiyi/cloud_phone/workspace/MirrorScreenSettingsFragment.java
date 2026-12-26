package com.yiyi.cloud_phone.workspace;

import com.yiyi.cloud_phone.workspace.CastMirrorScreenUtils;

import org.json.JSONObject;

public class MirrorScreenSettingsFragment extends CastSettingsTabFragment {
    @Override
    protected void buildForm(CastFormBuilder form) {
        JSONObject screen = CastJson.section(host.getMirrorSettings(), "screen");
        form.addTextField(
                "Cast screen (display-id)",
                "Ignored when a new virtual display is enabled.",
                CastJson.text(screen, "displayId", ""),
                value -> CastJson.putText(screen, "displayId", value)
        );
        form.addSpinner(
                "New display",
                "Creates an independent virtual display and mirrors its content.",
                CastOptionLists.newDisplayPresets(),
                CastJson.text(screen, "newDisplaySelect", ""),
                value -> CastMirrorScreenUtils.applyNewDisplaySelect(screen, value)
        );
        form.addNumberField(
                "Virtual display width",
                "Pixels.",
                String.valueOf(CastJson.integer(screen, "newDisplayWidth", 1920)),
                false,
                value -> {
                    CastJson.putInt(screen, "newDisplayWidth", parseInt(value, 1920));
                    CastMirrorScreenUtils.ensureSuggestedDpi(screen);
                }
        );
        form.addNumberField(
                "Virtual display height",
                "Pixels.",
                String.valueOf(CastJson.integer(screen, "newDisplayHeight", 1080)),
                false,
                value -> {
                    CastJson.putInt(screen, "newDisplayHeight", parseInt(value, 1080));
                    CastMirrorScreenUtils.ensureSuggestedDpi(screen);
                }
        );
        form.addNumberField(
                "DPI",
                "Virtual display density.",
                String.valueOf(CastJson.integer(screen, "newDisplayDpi", 420)),
                false,
                value -> CastJson.putInt(screen, "newDisplayDpi", parseInt(value, 420))
        );
        form.addSwitch(
                "Manual DPI",
                "When on, no automatic DPI suggestion.",
                CastJson.bool(screen, "newDisplayDpiManual", false),
                value -> {
                    CastJson.putBool(screen, "newDisplayDpiManual", value);
                    CastMirrorScreenUtils.ensureSuggestedDpi(screen);
                }
        );
        form.addTextField(
                "Startup app package name",
                "Launches this app on the new virtual display after connecting.",
                CastJson.text(screen, "newDisplayApp", ""),
                value -> CastJson.putText(screen, "newDisplayApp", value)
        );
        form.addSwitch(
                "Resizable virtual display",
                "Lets the virtual display resize with the window aspect ratio.",
                CastJson.bool(screen, "flexDisplay", false),
                value -> CastJson.putBool(screen, "flexDisplay", value)
        );
        form.addSwitch(
                "Keep content on close",
                "Keeps the content when the virtual display is closed.",
                CastJson.bool(screen, "noVdDestroyContent", false),
                value -> CastJson.putBool(screen, "noVdDestroyContent", value)
        );
        form.addSwitch(
                "No system decorations",
                "Hides the virtual display system decorations.",
                CastJson.bool(screen, "noVdSystemDecorations", false),
                value -> CastJson.putBool(screen, "noVdSystemDecorations", value)
        );
        form.addSpinner(
                "IME policy",
                "local uses the virtual display's local input method.",
                CastOptionLists.imePolicies(),
                CastJson.text(screen, "displayImePolicy", ""),
                value -> CastJson.putText(screen, "displayImePolicy", value)
        );
    }

    private static int parseInt(String raw, int fallback) {
        try {
            return Integer.parseInt(raw);
        } catch (Exception error) {
            return fallback;
        }
    }
}
