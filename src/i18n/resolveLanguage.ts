import {type Language, languages} from "./translations";

const supported = (value?: string | null) => (
    languages.find((language) => language === value?.toLowerCase().split("-")[0])
);

export const resolveLanguage = (stored: string | null, browserLanguages: readonly string[]): Language => (
    supported(stored) ?? browserLanguages.map(supported).find(Boolean) ?? "pl"
);
