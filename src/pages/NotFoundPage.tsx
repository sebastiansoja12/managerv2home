import {Link} from "react-router-dom";
import {usePageTitle} from "../components/usePageTitle";
import {useLanguage} from "../i18n/LanguageProvider";

export default function NotFoundPage() {
    const {texts} = useLanguage();
    usePageTitle(texts.notFound.title);
    return (
        <section className="mx-auto w-full max-w-2xl px-5 py-16">
            <h1 className="text-3xl font-semibold tracking-tight">{texts.notFound.title}</h1>
            <p className="mt-3 text-muted">{texts.notFound.text}</p>
            <Link className="mt-6 inline-block font-medium text-primary hover:underline" to="/">{texts.notFound.home}</Link>
        </section>
    );
}
