import type {Language} from "../i18n/translations";

const managerUrl = import.meta.env.VITE_MANAGER_URL.replace(/\/+$/, "");

const managerLink = (path: string, language: Language) => `${managerUrl}${path}?lang=${language}`;

export const emailFunctionsEnabled = import.meta.env.VITE_EMAIL_FUNCTIONS_ENABLED === "true";

export const trackingUrl = (trackingNumber: string, language: Language) => (
    managerLink(`/track/${encodeURIComponent(trackingNumber.trim())}`, language)
);

export const managerLinks = (language: Language) => ({
    login: managerLink("/login", language),
    track: managerLink("/track", language),
    returnRequest: managerLink("/return-request", language),
    changeData: managerLink("/shipment-edit", language),
});
