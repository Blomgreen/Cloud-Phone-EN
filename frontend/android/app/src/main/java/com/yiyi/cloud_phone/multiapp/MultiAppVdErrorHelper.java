package com.yiyi.cloud_phone.multiapp;

final class MultiAppVdErrorHelper {
    private MultiAppVdErrorHelper() {
    }

    static boolean isVirtualDisplayError(String text) {
        String lower = String.valueOf(text).toLowerCase();
        return lower.contains("virtual_display")
                || lower.contains("add_trusted_display")
                || lower.contains("could not create display")
                || lower.contains("could not create virtual display")
                || lower.contains("trusted virtual display");
    }

    static String formatUserMessage(String detail) {
        String base =
                "The device system does not allow creating a virtual display (common on Android 15 and some Huawei models missing the ADD_TRUSTED_DISPLAY permission)."
                        + "Multi-app independent windows rely on a virtual display, so they cannot be used on this device.";
        String trimmed = detail == null ? "" : detail.trim();
        if (trimmed.isEmpty()) {
            return base;
        }
        if (trimmed.contains("does not allow creating a virtual display")) {
            return trimmed;
        }
        return base + "\n\nTechnical details: " + trimmed;
    }
}
