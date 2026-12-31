import {type FormEvent, useState} from "react";
import {Link} from "react-router-dom";
import {codeOf, statusOf} from "../api/apiClient";
import {useAction} from "../api/useAction";
import CodeField, {CODE_LENGTH} from "../components/ui/CodeField";
import Notice from "../components/ui/Notice";
import {useLanguage} from "../i18n/LanguageProvider";
import type {Translation} from "../i18n/translations";
import PartyFields from "./PartyFields";
import {invalidPartyFields, trimParty} from "./partyValidation";
import {changeShipmentData, type CodeIssued, requestChangeCode, type ShipmentParties, verifyChangeCode} from "./shipmentApi";
import {useShipment} from "./useShipment";

const errorMessage = (failure: unknown, {changeData: {errors}, tracking}: Translation) => {
    switch (statusOf(failure)) {
        case 400:
            return errors.validation;
        case 403:
            return errors.invalidToken;
        case 404:
            return errors.notFound;
        case 409:
            return errors.notEditable;
        case 410:
            return errors.tokenExpired;
        case 422:
            return errors.missingEmail;
        case 429:
            return codeOf(failure) === "REROUTE_TOKEN_ATTEMPTS_EXCEEDED" ? errors.attemptsExceeded : tracking.errors.tooManyRequests;
        default:
            return errors.generic;
    }
};

export default function ChangeDataFlow({trackingNumber}: {trackingNumber: string}) {
    const {texts} = useLanguage();
    const copy = texts.changeData;
    const {shipment, failure, loading, reload} = useShipment(trackingNumber);
    const {busy, error, run, setError} = useAction((problem) => errorMessage(problem, texts));
    const [issued, setIssued] = useState<CodeIssued | null>(null);
    const [code, setCode] = useState("");
    const [parties, setParties] = useState<ShipmentParties | null>(null);
    const [checked, setChecked] = useState(false);
    const [done, setDone] = useState(false);

    const sendCode = () => run(() => requestChangeCode(trackingNumber), (result) => {
        setIssued(result);
        setCode("");
    });

    const verify = (event: FormEvent) => {
        event.preventDefault();
        run(() => verifyChangeCode(trackingNumber, code), ({sender, recipient}) => setParties({sender, recipient}));
    };

    const save = (event: FormEvent) => {
        event.preventDefault();
        if (!parties) {
            return;
        }
        setChecked(true);
        if (invalidPartyFields(parties.sender).length || invalidPartyFields(parties.recipient).length) {
            setError(copy.errors.validation);
            return;
        }
        const trimmed = {sender: trimParty(parties.sender), recipient: trimParty(parties.recipient)};
        run(() => changeShipmentData(trackingNumber, code, trimmed), () => setDone(true));
    };

    if (loading) {
        return <p className="text-muted" role="status">{texts.tracking.loading}</p>;
    }
    if (!shipment) {
        return (
            <>
                <Notice kind="error">{errorMessage(failure, texts)}</Notice>
                <div className="flex flex-wrap gap-3">
                    <button className="button-secondary" onClick={reload} type="button">{texts.common.retry}</button>
                    <Link className="button-secondary" to="/change-data">{copy.next}</Link>
                </div>
            </>
        );
    }
    if (done) {
        return (
            <div className="grid justify-items-start gap-3" role="status">
                <h2 className="text-xl font-semibold">{copy.done.title}</h2>
                <p>{copy.done.description}</p>
                <Link className="button-secondary mt-2" to={`/track/${encodeURIComponent(trackingNumber)}`}>{texts.functions.track.title}</Link>
            </div>
        );
    }

    const notice = error ? <Notice kind="error">{error}</Notice> : null;
    const heading = (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <strong className="text-lg tabular-nums wrap-anywhere">{shipment.trackingNumber}</strong>
            <span className="rounded-full bg-primary/12 px-3 py-1 text-sm font-semibold text-primary">{texts.shipmentStatus[shipment.status] ?? shipment.status}</span>
        </div>
    );

    if (!shipment.reroutable) {
        return <>{heading}<Notice kind="warning">{copy.summary.notEditable}</Notice></>;
    }
    if (parties) {
        return (
            <form className="grid gap-6" noValidate onSubmit={save}>
                {heading}
                <p className="text-muted">{copy.form.description}</p>
                <PartyFields invalidFields={checked ? invalidPartyFields(parties.sender) : []} legend={copy.form.sender} onChange={(sender) => setParties({...parties, sender})} party={parties.sender}/>
                <PartyFields invalidFields={checked ? invalidPartyFields(parties.recipient) : []} legend={copy.form.recipient} onChange={(recipient) => setParties({...parties, recipient})} party={parties.recipient}/>
                {notice}
                <button className="button-primary sm:justify-self-end" disabled={busy} type="submit">{copy.form.submit}</button>
            </form>
        );
    }
    if (issued) {
        const time = new Date(issued.expiresAt).toLocaleTimeString(texts.locale, {hour: "2-digit", minute: "2-digit"});
        return (
            <form className="grid gap-5" onSubmit={verify}>
                {heading}
                <Notice>{copy.token.sent.replace("{email}", issued.maskedEmail ?? "")}</Notice>
                <CodeField hint={copy.token.validUntil.replace("{time}", time)} label={copy.token.label} onValueChange={setCode} value={code}/>
                {notice}
                <div className="flex flex-wrap justify-end gap-3">
                    <button className="button-secondary" disabled={busy} onClick={sendCode} type="button">{copy.token.resend}</button>
                    <button className="button-primary" disabled={busy || code.length !== CODE_LENGTH} type="submit">{copy.token.submit}</button>
                </div>
            </form>
        );
    }
    return (
        <>
            {heading}
            <p>{copy.summary.description}</p>
            {shipment.maskedEmail ? <p className="text-sm text-muted">{copy.summary.emailHint.replace("{email}", shipment.maskedEmail)}</p> : null}
            {notice}
            <button className="button-primary sm:justify-self-start" disabled={busy} onClick={sendCode} type="button">{copy.summary.requestToken}</button>
        </>
    );
}
