import {useLanguage} from "../i18n/LanguageProvider";

export default function NewsDate({value}: {value: string}) {
    const {texts} = useLanguage();
    return (
        <time className="text-sm text-muted" dateTime={value}>
            {new Intl.DateTimeFormat(texts.locale, {dateStyle: "long"}).format(new Date(value))}
        </time>
    );
}
