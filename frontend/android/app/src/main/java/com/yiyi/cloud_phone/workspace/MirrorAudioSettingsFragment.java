package com.yiyi.cloud_phone.workspace;

import org.json.JSONObject;

public class MirrorAudioSettingsFragment extends CastSettingsTabFragment {
    @Override
    protected void buildForm(CastFormBuilder form) {
        JSONObject audio = CastJson.section(host.getMirrorSettings(), "audio");
        JSONObject video = CastJson.section(host.getMirrorSettings(), "video");
        boolean videoDisabled = CastJson.bool(video, "disabled", false);
        int sdk = host.getDeviceSdk();
        boolean audioDupSupported = sdk <= 0 || sdk >= 33;

        form.addBanner("Web casting sends PCM to the browser alongside video; audio-only mode is 48 kHz stereo PCM.");

        if (!videoDisabled) {
            form.addSwitch(
                    "Disable audio",
                    "Maps to --no-audio.",
                    CastJson.bool(audio, "disabled", false),
                    value -> CastJson.putBool(audio, "disabled", value)
            );
        }

        form.addSwitch(
                "Copy audio to device",
                audioDupSupported
                        ? "When on, both the phone and the browser play sound; requires Android 13+."
                        : "This device has a lower SDK; browser playback only.",
                CastJson.bool(audio, "audioDup", false),
                value -> CastJson.putBool(audio, "audioDup", value)
        );
        form.addSpinner(
                "Audio source",
                "output is device output; playback requires Android 13+.",
                CastOptionLists.audioSources(),
                CastJson.text(audio, "source", "output"),
                value -> CastJson.putText(audio, "source", value)
        );
        form.addSpinner(
                "Audio codec",
                "Maps to --audio-code; web casting transfers PCM.",
                CastOptionLists.audioCodes(),
                CastJson.text(audio, "audioCode", "opus"),
                value -> {
                    CastJson.putText(audio, "audioCode", value);
                    CastJson.putText(audio, "codec", value);
                }
        );
        form.addSpinner(
                "Bitrate",
                "Target audio codec bitrate (kbps).",
                CastOptionLists.audioBitrates(),
                String.valueOf(CastJson.integer(audio, "bitRateKbps", 128)),
                value -> CastJson.putInt(audio, "bitRateKbps", parseInt(value, 128))
        );
        form.addNumberField(
                "Buffer (ms)",
                "Ignored by web casting for now; kept as a config option.",
                String.valueOf(CastJson.integer(audio, "bufferMs", 0)),
                false,
                value -> CastJson.putInt(audio, "bufferMs", parseInt(value, 0))
        );
        form.addNumberField(
                "Output buffer (ms)",
                "Ignored by web casting for now.",
                String.valueOf(CastJson.integer(audio, "outputBufferMs", 0)),
                false,
                value -> CastJson.putInt(audio, "outputBufferMs", parseInt(value, 0))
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
