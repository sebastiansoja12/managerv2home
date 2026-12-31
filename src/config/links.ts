import type {Language} from "../i18n/translations";

const withoutTrailingSlash = (url?: string) => url?.replace(/\/+$/, "") ?? "";

const managerUrl = withoutTrailingSlash(import.meta.env.VITE_MANAGER_URL);

const clientManagerUrl = withoutTrailingSlash(import.meta.env.VITE_CLIENT_MANAGER_URL);

export const emailFunctionsEnabled = import.meta.env.VITE_EMAIL_FUNCTIONS_ENABLED === "true";

export const shipmentManagerLogin = (language: Language) => `${managerUrl}/login?lang=${language}`;

export const clientManagerLogin = (language: Language) => (
    clientManagerUrl ? `${clientManagerUrl}/login?lang=${language}` : null
);
