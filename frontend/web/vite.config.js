import vue from "@vitejs/plugin-vue";
import basicSsl from "@vitejs/plugin-basic-ssl";
import { defineConfig } from "vite";

import { applyProjectEnv } from "../../tools/env-loader.js";

const { host, backendPort, frontendPort, backendOrigin } = applyProjectEnv();

const apiProxy = {
  target: backendOrigin,
  changeOrigin: true,
  ws: true,
  timeout: 120_000,
  proxyTimeout: 120_000,
  configure(proxy) {
    proxy.on("error", (error, request) => {
      console.error(
        `[vite] http proxy error: ${request?.url ?? "/api"} -> ${backendOrigin}`,
        error.message,
      );
      console.error(
        "[vite] Ensure backend is running: npm run dev (root) or npm run dev:backend",
      );
    });
  },
};

function backendHealthPlugin() {
  return {
    name: "cloud-phone-backend-health",
    configureServer(server) {
      server.httpServer?.once("listening", () => {
        fetch(`${backendOrigin}/health`)
          .then((response) => {
            // /health is protected and may return 401 when backend is healthy.
            if (!response.ok && ![401, 403].includes(response.status)) {
              throw new Error(`HTTP ${response.status}`);
            }
          })
          .catch(() => {
            console.warn(
              `\n[vite] Backend is not reachable at ${backendOrigin}.`,
            );
            console.warn("[vite] Start API first: npm run dev:backend\n");
          });
      });
    },
  };
}

export default defineConfig({
  plugins: [vue(), basicSsl(), backendHealthPlugin()],
  define: {
      // The esm-bundler build of vue-i18n leaves these capability switches to the bundler config: when undefined it takes the
      // non-JIT branch, assembling messages at runtime with new Function, which CSP script-src blocks
      // (symptom: a fully white page with a single EvalError in the console). With JIT enabled the AST assembles
      // render functions directly with no eval at all, so text renders correctly without 'unsafe-eval'.
      __INTLIFY_JIT_COMPILATION__: true,
      __INTLIFY_DROP_MESSAGE_COMPILER__: false,
      __INTLIFY_PROD_DEVTOOLS__: false,
      __VUE_I18N_FULL_INSTALL__: true,
      __VUE_I18N_LEGACY_API__: false,
      __VUE_PROD_DEVTOOLS__: false,
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
  server: {
    host,
    port: frontendPort,
    https: true,
    proxy: {
      "/api": apiProxy,
    },
  },
  preview: {
    host,
    port: frontendPort,
    proxy: {
      "/api": apiProxy,
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});