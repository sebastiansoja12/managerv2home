import {useLanguage} from "../i18n/LanguageProvider";
import {useTheme} from "./theme";

const MOON = "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z";

const SUN = "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4";

export default function ThemeToggle() {
    const {texts} = useLanguage();
    const {theme, toggle} = useTheme();
    const label = theme === "dark" ? texts.theme.light : texts.theme.dark;
    return (
        <button aria-label={label} className="flex size-10 items-center justify-center rounded-lg border border-line bg-card hover:border-line-strong" onClick={toggle} title={label} type="button">
            <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                <path d={theme === "dark" ? SUN : MOON}/>
            </svg>
        </button>
    );
}
