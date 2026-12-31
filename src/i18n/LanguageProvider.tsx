import {createContext, type ReactNode, useContext, useEffect, useState} from "react";
import {resolveLanguage} from "./resolveLanguage";
import {type Language, type Translation, translations} from "./translations";

const STORAGE_KEY = "manager.language";

type LanguageContextValue = {
    language: Language;
    texts: Translation;
    changeLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const readStoredLanguage = () => {
    try {
        return localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
};

const storeLanguage = (language: Language) => {
    try {
        localStorage.setItem(STORAGE_KEY, language);
    } catch {
        return;
    }
};

export function LanguageProvider({children}: {children: ReactNode}) {
    const [language, setLanguage] = useState(() => resolveLanguage(readStoredLanguage(), navigator.languages));
    const texts = translations[language];

    useEffect(() => {
        document.documentElement.lang = language;
        document.querySelector('meta[name="description"]')?.setAttribute("content", texts.description);
    }, [language, texts]);

    const changeLanguage = (nextLanguage: Language) => {
        storeLanguage(nextLanguage);
        setLanguage(nextLanguage);
    };

    return <LanguageContext value={{language, texts, changeLanguage}}>{children}</LanguageContext>;
}

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used inside LanguageProvider");
    }
    return context;
};
