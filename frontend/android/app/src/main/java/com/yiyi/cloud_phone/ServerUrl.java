package com.yiyi.cloud_phone;

/**
 * Single source of truth for the backend address and protocol.
 *
 * Background: the client used to hardcode "http://" and "ws://" in 7 places; once the backend
 * got TLS, none of those calls could connect. The protocol is decided by the address the user
 * enters (wss is derived from https); the default stays http so existing deployments are unaffected.
 */
public final class ServerUrl {
    public static final String SCHEME_HTTP = "http";
    public static final String SCHEME_HTTPS = "https";

    private static volatile String scheme = SCHEME_HTTP;

    private ServerUrl() {
    }

    public static void setScheme(String value) {
        scheme = SCHEME_HTTPS.equalsIgnoreCase(value) ? SCHEME_HTTPS : SCHEME_HTTP;
    }

    public static String getScheme() {
        return scheme;
    }

    public static boolean isHttps() {
        return SCHEME_HTTPS.equals(scheme);
    }

    public static String httpBase(String host, int port) {
        return scheme + "://" + host + ":" + port;
    }

    public static String httpUrl(String host, int port, String path) {
        return httpBase(host, port) + path;
    }

    public static String wsBase(String host, int port) {
        return (isHttps() ? "wss" : "ws") + "://" + host + ":" + port;
    }

    public static String wsUrl(String host, int port, String path) {
        return wsBase(host, port) + path;
    }

    /**
     * Splits the user-entered address into "protocol + host".
     * Accepts "https://1.2.3.4", "http://example.lan", and "1.2.3.4".
     */
    public static Split splitInput(String raw) {
        String value = raw == null ? "" : raw.trim();
        String parsedScheme = SCHEME_HTTP;
        String lower = value.toLowerCase(java.util.Locale.ROOT);

        if (lower.startsWith("https://")) {
            parsedScheme = SCHEME_HTTPS;
            value = value.substring("https://".length());
        } else if (lower.startsWith("http://")) {
            value = value.substring("http://".length());
        }

        int slashIndex = value.indexOf('/');

        if (slashIndex >= 0) {
            value = value.substring(0, slashIndex);
        }

        return new Split(parsedScheme, value.trim());
    }

    public static final class Split {
        public final String scheme;
        public final String host;

        Split(String scheme, String host) {
            this.scheme = scheme;
            this.host = host;
        }
    }
}
