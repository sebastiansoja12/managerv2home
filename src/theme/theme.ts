import {useEffect, useState} from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "manager.home.theme";

const BROWSER_BAR = {light: "#ffffff", dark: "#131e2d"};

const readStoredTheme = (): Theme | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored === "light" || stored === "dark" ? stored : null;
    } catch {
        return null;
    }
};

const systemDark = () => window.matchMedia?.("(prefers-color-scheme: dark)");

const systemTheme = (): Theme => systemDark()?.matches ? "dark" : "light";

export const useTheme = () => {
    const [chosen, setChosen] = useState(readStoredTheme);
    const [system, setSystem] = useState(systemTheme);
    const theme = chosen ?? system;

    useEffect(() => {
        const query = systemDark();
        const followSystem = () => setSystem(systemTheme());
        query?.addEventListener("change", followSystem);
        return () => query?.removeEventListener("change", followSystem);
    }, []);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BROWSER_BAR[theme]);
    }, [theme]);

    const toggle = () => {
        const next = theme === "dark" ? "light" : "dark";
        setChosen(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            return;
        }
    };

    return {theme, toggle};
};
