import {type FormEvent, useState} from "react";
import TextField from "../components/ui/TextField";
import {useLanguage} from "../i18n/LanguageProvider";

type ShipmentNumberFormProps = {
    initialNumber?: string;
    submitLabel: string;
    onSubmit: (trackingNumber: string) => void;
};

export default function ShipmentNumberForm({initialNumber = "", submitLabel, onSubmit}: ShipmentNumberFormProps) {
    const {texts} = useLanguage();
    const [trackingNumber, setTrackingNumber] = useState(initialNumber);
    const entered = trackingNumber.trim();

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (entered) {
            onSubmit(entered);
        }
    };

    return (
        <form className="grid items-end gap-3 sm:grid-cols-[1fr_auto]" onSubmit={submit}>
            <TextField autoComplete="off" label={texts.tracker.label} onValueChange={setTrackingNumber} spellCheck={false} value={trackingNumber}/>
            <button className="button-primary" disabled={!entered} type="submit">{submitLabel}</button>
        </form>
    );
}
