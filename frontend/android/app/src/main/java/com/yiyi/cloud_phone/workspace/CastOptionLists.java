package com.yiyi.cloud_phone.workspace;

import java.util.ArrayList;
import java.util.List;

public final class CastOptionLists {
    public static final class Option {
        public final String value;
        public final String label;

        Option(String value, String label) {
            this.value = value;
            this.label = label;
        }
    }

    private CastOptionLists() {
    }

    public static List<Option> castModes() {
        List<Option> items = new ArrayList<>();
        items.add(new Option(CastMode.MIRROR.id, "Mirror cast"));
        items.add(new Option(CastMode.MULTI_APP.id, "Multi-app cast"));
        items.add(new Option(CastMode.CAMERA.id, "Camera"));
        return items;
    }

    static List<Option> resolutions() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("original", "Original (device native)"));
        items.add(new Option("4k", "4K (long side 2160)"));
        items.add(new Option("1440p", "1440p (long side 1440)"));
        items.add(new Option("1080p", "1080p (long side 1920)"));
        items.add(new Option("720p", "720p (long side 1280)"));
        items.add(new Option("540p", "540p (long side 960)"));
        return items;
    }

    static List<Option> captureOrientations() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("0", "0°"));
        items.add(new Option("90", "90°"));
        items.add(new Option("180", "180°"));
        items.add(new Option("270", "270°"));
        items.add(new Option("flip0", "0° flip"));
        items.add(new Option("flip90", "90° flip"));
        items.add(new Option("flip180", "180° flip"));
        items.add(new Option("flip270", "270° flip"));
        return items;
    }

    static List<Option> audioSources() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("output", "Device output (REMOTE_SUBMIX)"));
        items.add(new Option("playback", "Playback capture (playback)"));
        items.add(new Option("mic", "Microphone (mic)"));
        items.add(new Option("mic-unprocessed", "Microphone unprocessed"));
        items.add(new Option("mic-camcorder", "Microphone camcorder"));
        items.add(new Option("mic-voice-recognition", "Voice recognition"));
        items.add(new Option("mic-voice-communication", "Voice communication microphone"));
        items.add(new Option("voice-call", "Voice call"));
        items.add(new Option("voice-call-uplink", "Voice call uplink"));
        items.add(new Option("voice-call-downlink", "Voice call downlink"));
        items.add(new Option("voice-performance", "Voice performance / karaoke"));
        return items;
    }

    static List<Option> cameraAudioSources() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("mic", "Microphone (mic)"));
        items.add(new Option("output", "Device output"));
        items.add(new Option("playback", "Playback capture"));
        return items;
    }

    static List<Option> audioCodes() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("opus", "opus (default)"));
        items.add(new Option("aac", "aac"));
        items.add(new Option("flac", "flac"));
        items.add(new Option("raw", "raw（PCM）"));
        return items;
    }

    static List<Option> audioBitrates() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("64", "64 Kbps"));
        items.add(new Option("128", "128 Kbps (default)"));
        items.add(new Option("192", "192 Kbps"));
        items.add(new Option("256", "256 Kbps"));
        return items;
    }

    static List<Option> videoEncoders() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("", "Auto (default)"));
        items.add(new Option("c2.android.avc.encoder", "c2.android.avc.encoder"));
        items.add(new Option("OMX.google.h264.encoder", "OMX.google.h264.encoder"));
        return items;
    }

    static List<Option> cameraFacings() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("", "Auto (first available)"));
        items.add(new Option("back", "Rear"));
        items.add(new Option("front", "Front"));
        items.add(new Option("external", "External"));
        return items;
    }

    static List<Option> cameraAspectRatios() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("", "Auto (largest size)"));
        items.add(new Option("sensor", "Sensor aspect ratio"));
        items.add(new Option("16:9", "16:9"));
        items.add(new Option("4:3", "4:3"));
        items.add(new Option("1:1", "1:1"));
        return items;
    }

    static List<Option> newDisplayPresets() {
        return CastNewDisplayPresets.all();
    }

    static List<Option> imePolicies() {
        List<Option> items = new ArrayList<>();
        items.add(new Option("", "Default"));
        items.add(new Option("local", "local (virtual display local IME)"));
        items.add(new Option("fallback", "fallback"));
        items.add(new Option("hide", "hide"));
        return items;
    }

    static String labelFor(List<Option> options, String value) {
        for (Option option : options) {
            if (option.value.equals(value)) {
                return option.label;
            }
        }
        return value == null || value.isEmpty() ? "—" : value;
    }

    static int indexOf(List<Option> options, String value) {
        for (int index = 0; index < options.size(); index += 1) {
            if (options.get(index).value.equals(value)) {
                return index;
            }
        }
        return 0;
    }
}
