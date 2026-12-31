import {emailFunctionsEnabled, managerLinks} from "../config/links";
import {useLanguage} from "../i18n/LanguageProvider";

type ClientFunctionsProps = {
    emailFunctions?: boolean;
};

export default function ClientFunctions({emailFunctions = emailFunctionsEnabled}: ClientFunctionsProps) {
    const {language, texts} = useLanguage();
    const links = managerLinks(language);
    const functions = [
        {...texts.functions.track, href: links.track},
        ...(emailFunctions ? [
            {...texts.functions.returnRequest, href: links.returnRequest},
            {...texts.functions.changeData, href: links.changeData},
        ] : []),
        {...texts.functions.login, href: links.login},
    ];

    return (
        <section aria-labelledby="client-functions" className="border-y border-line bg-surface">
            <div className="mx-auto w-full max-w-5xl px-5 py-12">
                <h2 className="mb-5 text-2xl font-semibold tracking-tight" id="client-functions">{texts.functions.title}</h2>
                <ul className={`grid gap-4 sm:grid-cols-2 ${emailFunctions ? "lg:grid-cols-4" : ""}`}>
                    {functions.map((item) => (
                        <li key={item.href}>
                            <a className="grid h-full content-start gap-1.5 rounded-2xl border border-line bg-card p-5 transition-colors hover:border-primary" href={item.href}>
                                <span className="font-semibold text-primary">{item.title}</span>
                                <span className="text-sm leading-relaxed text-muted">{item.text}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
