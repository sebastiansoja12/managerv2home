import ClientFunctions from "../components/ClientFunctions";
import ShipmentTracker from "../components/ShipmentTracker";
import {usePageTitle} from "../components/usePageTitle";
import LatestNews from "../news/LatestNews";

export default function HomePage() {
    usePageTitle();
    return (
        <>
            <ShipmentTracker/>
            <ClientFunctions/>
            <div className="pt-12"><LatestNews/></div>
        </>
    );
}
