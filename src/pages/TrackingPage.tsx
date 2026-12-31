import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {statusOf} from "../api/apiClient";
import FunctionPage from "../components/FunctionPage";
import Notice from "../components/ui/Notice";
import {emailFunctionsEnabled} from "../config/links";
import {useLanguage} from "../i18n/LanguageProvider";
import type {Translation} from "../i18n/translations";
import {clearRecentShipments, readRecentShipments, rememberShipment} from "../shipments/recentStorage";
import RecentShipments from "../shipments/RecentShipments";
import ShipmentNumberForm from "../shipments/ShipmentNumberForm";
import TrackingActions from "../shipments/TrackingActions";
import TrackingProgress from "../shipments/TrackingProgress";
import {trackingStageOf} from "../shipments/trackingStage";
import {useShipment} from "../shipments/useShipment";

const errorMessage = (failure: unknown, {errors}: Translation["tracking"]) => {
    switch (statusOf(failure)) {
        case 404:
            return errors.notFound;
        case 429:
            return errors.tooManyRequests;
        default:
            return errors.generic;
    }
};

export default function TrackingPage({emailFunctions = emailFunctionsEnabled}: {emailFunctions?: boolean}) {
    const {trackingNumber = ""} = useParams();
    const {texts} = useLanguage();
    const navigate = useNavigate();
    const {shipment, failure, loading, reload} = useShipment(trackingNumber);
    const [recent, setRecent] = useState(readRecentShipments);
    const stage = shipment ? trackingStageOf(shipment.status) : null;

    useEffect(() => {
        if (shipment) {
            setRecent(rememberShipment(shipment.trackingNumber));
        }
    }, [shipment]);

    const track = (nextNumber: string) => {
        if (nextNumber === trackingNumber) {
            reload();
        } else {
            navigate(`/track/${encodeURIComponent(nextNumber)}`);
        }
    };

    const clearRecent = () => {
        clearRecentShipments();
        setRecent([]);
    };

    return (
        <FunctionPage subtitle={texts.tracking.subtitle} title={texts.tracking.title}>
            <ShipmentNumberForm initialNumber={trackingNumber} key={trackingNumber} onSubmit={track} submitLabel={texts.tracking.submit}/>
            {failure ? <Notice kind="error">{errorMessage(failure, texts.tracking)}</Notice> : null}
            <div aria-live="polite" className="grid gap-6 empty:hidden">
                {loading ? <p className="text-muted">{texts.tracking.loading}</p> : null}
                {shipment ? (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                            <strong className="text-lg tabular-nums wrap-anywhere">{shipment.trackingNumber}</strong>
                            <span className="rounded-full bg-primary/12 px-3 py-1 text-sm font-semibold text-primary">
                                {texts.shipmentStatus[shipment.status] ?? shipment.status}
                            </span>
                        </div>
                        {stage ? <TrackingProgress stage={stage}/> : null}
                        <p>{texts.tracking.descriptions[shipment.status] ?? texts.tracking.unknownStatus}</p>
                        {emailFunctions ? <TrackingActions shipment={shipment}/> : null}
                    </>
                ) : null}
            </div>
            <RecentShipments onClear={clearRecent} trackingNumbers={recent}/>
        </FunctionPage>
    );
}
