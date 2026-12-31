import {Link} from "react-router-dom";
import {emailFunctionsEnabled, shipmentManagerLogin} from "../config/links";
import {useLanguage} from "../i18n/LanguageProvider";

type ClientFunctionsProps = {
    emailFunctions?: boolean;
};

type TileTexts = {
    title: string;
    text: string;
};

const TILE_CLASS = "grid h-full content-start gap-1.5 rounded-2xl border border-line bg-card p-5 transition-colors hover:border-primary";

function TileContent({title, text}: TileTexts) {
    return (
        <>
            <span className="font-semibold text-primary">{title}</span>
            <span className="text-sm leading-relaxed text-muted text-pretty">{text}</span>
        </>
    );
}

export default function ClientFunctions({emailFunctions = emailFunctionsEnabled}: ClientFunctionsProps) {
    const {language, texts} = useLanguage();
    const {track, returnRequest, changeData, login} = texts.functions;
    const functions = [
        {to: "/track", tile: track},
        ...(emailFunctions ? [{to: "/return", tile: returnRequest}, {to: "/change-data", tile: changeData}] : []),
    ];

    return (
        <section aria-labelledby="client-functions" className="border-y border-line bg-surface">
            <div className="mx-auto w-full max-w-5xl px-5 py-12">
                <h2 className="mb-5 text-2xl font-semibold tracking-tight" id="client-functions">{texts.functions.title}</h2>
                <ul className={`grid gap-4 sm:grid-cols-2 ${emailFunctions ? "lg:grid-cols-4" : ""}`}>
                    {functions.map(({to, tile}) => (
                        <li key={to}><Link className={TILE_CLASS} to={to}><TileContent {...tile}/></Link></li>
                    ))}
                    <li><a className={TILE_CLASS} href={shipmentManagerLogin(language)}><TileContent {...login}/></a></li>
                </ul>
            </div>
        </section>
    );
}
