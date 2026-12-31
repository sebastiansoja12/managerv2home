import {useNavigate, useParams} from "react-router-dom";
import FunctionPage from "../components/FunctionPage";
import {useLanguage} from "../i18n/LanguageProvider";
import ChangeDataFlow from "../shipments/ChangeDataFlow";
import ShipmentNumberForm from "../shipments/ShipmentNumberForm";

export default function ChangeDataPage() {
    const {trackingNumber} = useParams();
    const {texts} = useLanguage();
    const navigate = useNavigate();
    return (
        <FunctionPage subtitle={texts.changeData.subtitle} title={texts.changeData.title}>
            {trackingNumber ? <ChangeDataFlow key={trackingNumber} trackingNumber={trackingNumber}/> : (
                <ShipmentNumberForm onSubmit={(entered) => navigate(`/change-data/${encodeURIComponent(entered)}`)} submitLabel={texts.changeData.next}/>
            )}
        </FunctionPage>
    );
}
