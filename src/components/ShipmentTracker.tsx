import {type FormEvent, useState} from "react";
import {trackingUrl} from "../config/links";
import {useLanguage} from "../i18n/LanguageProvider";
import LabelBarcode from "./LabelBarcode";

type ShipmentTrackerProps = {
    openPage?: (url: string) => void;
};

export default function ShipmentTracker({openPage = (url) => window.location.assign(url)}: ShipmentTrackerProps) {
    const {language, texts} = useLanguage();
    const [trackingNumber, setTrackingNumber] = useState("");
    const empty = !trackingNumber.trim();

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!empty) {
            openPage(trackingUrl(trackingNumber, language));
        }
    };

    return (
        <section className="mx-auto grid w-full max-w-5xl items-center gap-8 px-5 py-14 sm:py-20 md:grid-cols-[1fr_1.1fr] md:gap-12">
            <div>
                <h1 className="text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl">{texts.tracker.title}</h1>
                <p className="mt-4 text-lg text-muted">{texts.tracker.subtitle}</p>
            </div>
            <form className="overflow-hidden rounded-2xl border border-line-strong bg-card" onSubmit={submit}>
                <div className="grid gap-3 p-5 sm:p-6">
                    <label className="text-sm font-medium" htmlFor="tracking-number">{texts.tracker.label}</label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                            autoCapitalize="characters"
                            autoComplete="off"
                            className="h-12 min-w-0 rounded-xl sm:flex-1 border border-line-strong bg-background px-4 text-lg tabular-nums"
                            id="tracking-number"
                            onChange={(event) => setTrackingNumber(event.target.value)}
                            spellCheck={false}
                            value={trackingNumber}
                        />
                        <button className="h-12 rounded-xl bg-primary px-6 font-semibold text-white transition-colors hover:bg-primary-hover disabled:bg-surface disabled:text-muted" disabled={empty} type="submit">
                            {texts.tracker.submit}
                        </button>
                    </div>
                </div>
                <div className="border-t border-dashed border-line-strong px-5 py-4 sm:px-6">
                    <LabelBarcode value={trackingNumber}/>
                </div>
            </form>
        </section>
    );
}
