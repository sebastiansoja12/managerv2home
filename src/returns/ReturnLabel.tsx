import {useEffect, useRef} from "react";
import {useLanguage} from "../i18n/LanguageProvider";
import type {ReturnCreated} from "./returnApi";

type ReturnLabelProps = {
    companyName: string;
    created: ReturnCreated;
};

export default function ReturnLabel({companyName, created}: ReturnLabelProps) {
    const {texts} = useLanguage();
    const barcode = useRef<SVGSVGElement>(null);
    const returnNumber = created.returnTrackingNumber.value;

    useEffect(() => {
        import("jsbarcode").then(({default: drawBarcode}) => {
            if (barcode.current) {
                drawBarcode(barcode.current, returnNumber, {format: "CODE128", displayValue: true, height: 72});
            }
        }).catch(() => undefined);
    }, [returnNumber]);

    return (
        <section aria-label={texts.returnRequest.label.title} className="return-label grid gap-3 rounded-xl border-2 border-black bg-white p-4 text-black">
            <div className="flex justify-between gap-3">
                <strong>{companyName}</strong>
                <span>{texts.returnRequest.label.title}</span>
            </div>
            <svg aria-label={returnNumber} className="h-auto max-w-full" ref={barcode} role="img"/>
            <dl className="grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[auto_1fr] print:grid-cols-[auto_1fr]">
                <dt>{texts.returnRequest.label.returnToken}</dt>
                <dd className="font-semibold wrap-anywhere">{created.returnToken}</dd>
                <dt>{texts.returnRequest.label.originalTrackingNumber}</dt>
                <dd className="wrap-anywhere">{created.originalTrackingNumber.value}</dd>
            </dl>
        </section>
    );
}
