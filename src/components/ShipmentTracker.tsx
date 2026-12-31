import {type FormEvent, useState} from "react";
import {useNavigate} from "react-router-dom";
import {useLanguage} from "../i18n/LanguageProvider";
import LabelBarcode from "./LabelBarcode";

export default function ShipmentTracker() {
    const {texts} = useLanguage();
    const navigate = useNavigate();
    const [trackingNumber, setTrackingNumber] = useState("");
    const entered = trackingNumber.trim();

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (entered) {
            navigate(`/track/${encodeURIComponent(entered)}`);
        }
    };

    return (
        <section className="mx-auto grid w-full max-w-5xl items-center gap-8 px-5 py-12 sm:py-16 md:grid-cols-[1fr_1.1fr] md:gap-12">
            <div>
                <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">{texts.tracker.title}</h1>
                <p className="mt-4 text-lg text-muted text-pretty">{texts.tracker.subtitle}</p>
            </div>
            <form className="overflow-hidden rounded-2xl border border-line-strong bg-card" onSubmit={submit}>
                <div className="grid gap-3 p-5 sm:p-6">
                    <label className="text-sm font-medium" htmlFor="tracking-number">{texts.tracker.label}</label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                            autoComplete="off"
                            className="field h-12 min-w-0 text-lg tabular-nums sm:flex-1"
                            id="tracking-number"
                            onChange={(event) => setTrackingNumber(event.target.value)}
                            spellCheck={false}
                            value={trackingNumber}
                        />
                        <button className="button-primary h-12 px-6" disabled={!entered} type="submit">{texts.tracker.submit}</button>
                    </div>
                </div>
                <div className="border-t border-dashed border-line-strong px-5 py-4 sm:px-6">
                    <LabelBarcode value={trackingNumber}/>
                </div>
            </form>
        </section>
    );
}
