import {useLanguage} from "../i18n/LanguageProvider";
import {type Language, languages} from "../i18n/translations";

export default function LanguageSelect() {
    const {language, texts, changeLanguage} = useLanguage();
    return (
        <select
            aria-label={texts.nav.language}
            className="h-10 rounded-lg border border-line bg-card px-2 text-sm font-medium"
            onChange={(event) => changeLanguage(event.target.value as Language)}
            value={language}
        >
            {languages.map((option) => <option key={option} value={option}>{option.toUpperCase()}</option>)}
        </select>
    );
}
