import {type FormEvent, useCallback, useEffect, useId, useState} from "react";
import {useLocation} from "react-router-dom";
import {codeOf, statusOf} from "../api/apiClient";
import {useAction} from "../api/useAction";
import FunctionPage from "../components/FunctionPage";
import CodeField, {CODE_LENGTH} from "../components/ui/CodeField";
import Notice from "../components/ui/Notice";
import TextField from "../components/ui/TextField";
import {useLanguage} from "../i18n/LanguageProvider";
import type {Translation} from "../i18n/translations";
import {type Company, confirmReturn, fetchCompanies, requestReturnCode, type ReturnCreated, type ReturnReason} from "../returns/returnApi";
import ReturnConfirmation from "../returns/ReturnConfirmation";
import {useCountdown} from "../returns/useCountdown";

const RESEND_DELAY_SECONDS = 60;

const errorMessage = (failure: unknown, {returnRequest: {errors}, tracking}: Translation) => (
    (errors as Record<string, string>)[codeOf(failure) ?? ""]
        ?? (statusOf(failure) === 429 ? tracking.errors.tooManyRequests : errors.generic)
);

export default function ReturnPage() {
    const {texts} = useLanguage();
    const copy = texts.returnRequest;
    const location = useLocation();
    const companyId = useId();
    const reasonId = useId();
    const {busy, error, run} = useAction((problem) => errorMessage(problem, texts));
    const {seconds, start} = useCountdown();
    const [companies, setCompanies] = useState<Company[]>([]);
    const [companiesFailed, setCompaniesFailed] = useState(false);
    const [tenantId, setTenantId] = useState("");
    const [trackingNumber, setTrackingNumber] = useState<string>(location.state?.trackingNumber ?? "");
    const [email, setEmail] = useState("");
    const [reason, setReason] = useState<ReturnReason>("NO_LONGER_NEEDED");
    const [codeSent, setCodeSent] = useState(false);
    const [code, setCode] = useState("");
    const [created, setCreated] = useState<ReturnCreated | null>(null);

    const loadCompanies = useCallback(() => {
        setCompaniesFailed(false);
        fetchCompanies().then(setCompanies).catch(() => setCompaniesFailed(true));
    }, []);

    useEffect(loadCompanies, [loadCompanies]);

    const shipment = {tenantId: {value: Number(tenantId)}, trackingNumber: {value: trackingNumber.trim()}};
    const complete = tenantId && trackingNumber.trim() && email.trim();

    const sendCode = () => run(() => requestReturnCode(shipment, email.trim()), () => {
        setCodeSent(true);
        setCode("");
        start(RESEND_DELAY_SECONDS);
    });

    const submitDetails = (event: FormEvent) => {
        event.preventDefault();
        sendCode();
    };

    const confirm = (event: FormEvent) => {
        event.preventDefault();
        run(() => confirmReturn(shipment, code, reason), setCreated);
    };

    const companyName = companies.find((company) => String(company.tenantId.value) === tenantId)?.name ?? "";
    const notice = error ? <Notice kind="error">{error}</Notice> : null;

    return (
        <FunctionPage subtitle={copy.subtitle} title={copy.title}>
            {created ? <ReturnConfirmation companyName={companyName} created={created}/> : codeSent ? (
                <form className="grid gap-5" onSubmit={confirm}>
                    <Notice>{copy.code.sent}</Notice>
                    <CodeField label={copy.code.label} onValueChange={setCode} value={code}/>
                    {notice}
                    <div className="flex flex-wrap justify-end gap-3">
                        <button className="button-secondary tabular-nums" disabled={busy || seconds > 0} onClick={sendCode} type="button">
                            {seconds > 0 ? copy.code.resendIn.replace("{seconds}", String(seconds)) : copy.code.resend}
                        </button>
                        <button className="button-primary" disabled={busy || code.length !== CODE_LENGTH} type="submit">{copy.code.submit}</button>
                    </div>
                </form>
            ) : (
                <form className="grid gap-5" onSubmit={submitDetails}>
                    {companiesFailed ? (
                        <Notice kind="error">
                            {copy.tenantsError}{" "}
                            <button className="font-semibold underline" onClick={loadCompanies} type="button">{texts.common.retry}</button>
                        </Notice>
                    ) : null}
                    <div className="grid gap-1.5">
                        <label className="text-sm font-medium" htmlFor={companyId}>{copy.details.tenant}</label>
                        <select className="field" id={companyId} onChange={(event) => setTenantId(event.target.value)} required value={tenantId}>
                            <option disabled value="">{copy.details.tenantPlaceholder}</option>
                            {companies.map((company) => <option key={company.tenantId.value} value={company.tenantId.value}>{company.name}</option>)}
                        </select>
                    </div>
                    <TextField autoComplete="off" label={copy.details.trackingNumber} onValueChange={setTrackingNumber} required spellCheck={false} value={trackingNumber}/>
                    <TextField autoComplete="email" hint={copy.details.emailHint} label={copy.details.email} maxLength={255} onValueChange={setEmail} required type="email" value={email}/>
                    <div className="grid gap-1.5">
                        <label className="text-sm font-medium" htmlFor={reasonId}>{copy.details.reason}</label>
                        <select className="field" id={reasonId} onChange={(event) => setReason(event.target.value as ReturnReason)} value={reason}>
                            {Object.entries(copy.reasons).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    </div>
                    {notice}
                    <button className="button-primary sm:justify-self-end" disabled={busy || !complete} type="submit">{copy.details.submit}</button>
                </form>
            )}
        </FunctionPage>
    );
}
