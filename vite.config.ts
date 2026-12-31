import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import {defineConfig} from "vitest/config";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        port: 3001,
        strictPort: true,
        proxy: {"/v1/api": "http://localhost:8080"},
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: "./src/test/setup.ts",
        env: {VITE_MANAGER_URL: "https://manager.test", VITE_API_URL: "/v1/api", VITE_EMAIL_FUNCTIONS_ENABLED: "false"},
    },
});
