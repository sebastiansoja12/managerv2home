import {useState} from "react";
import {useLanguage} from "../i18n/LanguageProvider";
import type {ReturnCreated} from "./returnApi";
import ReturnLabel from "./ReturnLabel";

type ReturnConfirmationProps = {
    companyName: string;
    created: ReturnCreated;
};

export default function ReturnConfirmation({companyName, created}: ReturnConfirmationProps) {
    const {texts} = useLanguage();
    const {done} = texts.returnRequest;
    const [copied, setCopied] = useState(false);

    const copyToken = () => {
        navigator.clipboard?.writeText(created.returnToken).then(() => setCopied(true)).catch(() => setCopied(false));
    };

    return (
        <div className="grid gap-5">
            <h2 className="text-xl font-semibold" role="status">{done.title}</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                    <dt className="text-sm text-muted">{done.returnToken}</dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums wrap-anywhere">{created.returnToken}</dd>
                </div>
                <div>
                    <dt className="text-sm text-muted">{done.returnTrackingNumber}</dt>
                    <dd className="mt-1 text-lg tabular-nums wrap-anywhere">{created.returnTrackingNumber.value}</dd>
                </div>
            </dl>
            <p>{done.tokenIsEnough}</p>
            <div className="flex flex-wrap gap-3">
                <button aria-live="polite" className="button-secondary" onClick={copyToken} type="button">{copied ? done.copied : done.copy}</button>
                <button className="button-primary" onClick={() => window.print()} type="button">{done.printLabel}</button>
            </div>
            <ReturnLabel companyName={companyName} created={created}/>
        </div>
    );
}
