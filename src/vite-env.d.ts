/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_MANAGER_URL: string;
    readonly VITE_CLIENT_MANAGER_URL?: string;
    readonly VITE_API_URL: string;
    readonly VITE_EMAIL_FUNCTIONS_ENABLED: string;
}
