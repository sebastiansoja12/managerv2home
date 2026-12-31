import {Link} from "react-router-dom";
import {useLanguage} from "../i18n/LanguageProvider";
import type {ShipmentSummary} from "./shipmentApi";
import {trackingStageOf} from "./trackingStage";

type ActionProps = {
    available: boolean;
    label: string;
    hint: string;
    to: string;
    trackingNumber: string;
};

function Action({available, label, hint, to, trackingNumber}: ActionProps) {
    if (available) {
        return <Link className="button-secondary" state={{trackingNumber}} to={to}>{label}</Link>;
    }
    return (
        <div className="grid content-start gap-1.5 text-center">
            <button className="button-secondary" disabled type="button">{label}</button>
            <span className="text-xs text-muted">{hint}</span>
        </div>
    );
}

export default function TrackingActions({shipment}: {shipment: ShipmentSummary}) {
    const {texts} = useLanguage();
    const onUsualPath = trackingStageOf(shipment.status) !== null;
    const returnable = shipment.status === "DELIVERY";

    if (!onUsualPath && !shipment.reroutable) {
        return null;
    }
    return (
        <div className="grid items-start gap-3 sm:grid-cols-2">
            <Action
                available={shipment.reroutable}
                hint={texts.tracking.editUnavailable}
                label={texts.tracking.editData}
                to={`/change-data/${encodeURIComponent(shipment.trackingNumber)}`}
                trackingNumber={shipment.trackingNumber}
            />
            {onUsualPath ? (
                <Action
                    available={returnable}
                    hint={texts.tracking.returnUnavailable}
                    label={texts.tracking.requestReturn}
                    to="/return"
                    trackingNumber={shipment.trackingNumber}
                />
            ) : null}
        </div>
    );
}
