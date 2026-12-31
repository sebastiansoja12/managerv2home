import {Link} from "react-router-dom";
import {useLanguage} from "../i18n/LanguageProvider";

type RecentShipmentsProps = {
    trackingNumbers: string[];
    onClear: () => void;
};

export default function RecentShipments({trackingNumbers, onClear}: RecentShipmentsProps) {
    const {texts} = useLanguage();
    if (!trackingNumbers.length) {
        return null;
    }
    return (
        <section aria-labelledby="recent-shipments" className="border-t border-line pt-5">
            <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold" id="recent-shipments">{texts.tracking.recent}</h2>
                <button className="min-h-9 text-sm font-medium text-primary hover:underline" onClick={onClear} type="button">{texts.tracking.clearRecent}</button>
            </div>
            <ul className="flex flex-wrap gap-2">
                {trackingNumbers.map((trackingNumber) => (
                    <li key={trackingNumber}>
                        <Link className="block rounded-lg border border-line bg-background px-3 py-2 text-sm tabular-nums wrap-anywhere hover:border-primary" to={`/track/${encodeURIComponent(trackingNumber)}`}>
                            {trackingNumber}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
