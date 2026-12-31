import ClientFunctions from "../components/ClientFunctions";
import ShipmentTracker from "../components/ShipmentTracker";
import {usePageTitle} from "../components/usePageTitle";
import LatestNews from "../news/LatestNews";

type HomePageProps = {
    emailFunctions?: boolean;
};

export default function HomePage({emailFunctions}: HomePageProps) {
    usePageTitle();
    return (
        <>
            <ShipmentTracker/>
            <ClientFunctions emailFunctions={emailFunctions}/>
            <div className="pt-12 empty:hidden"><LatestNews/></div>
        </>
    );
}
