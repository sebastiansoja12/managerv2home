import {Route, Routes} from "react-router-dom";
import MaintenanceNotice from "./components/MaintenanceNotice";
import ScrollToTop from "./components/ScrollToTop";
import SiteHeader from "./components/SiteHeader";
import {emailFunctionsEnabled} from "./config/links";
import ChangeDataPage from "./pages/ChangeDataPage";
import HomePage from "./pages/HomePage";
import NewsItemPage from "./pages/NewsItemPage";
import NewsListPage from "./pages/NewsListPage";
import NotFoundPage from "./pages/NotFoundPage";
import ReturnPage from "./pages/ReturnPage";
import TrackingPage from "./pages/TrackingPage";

type AppProps = {
    emailFunctions?: boolean;
};

export default function App({emailFunctions = emailFunctionsEnabled}: AppProps) {
    return (
        <div className="flex min-h-dvh flex-col">
            <ScrollToTop/>
            <SiteHeader emailFunctions={emailFunctions}/>
            <MaintenanceNotice/>
            <main className="flex-1">
                <Routes>
                    <Route element={<HomePage emailFunctions={emailFunctions}/>} path="/"/>
                    <Route element={<TrackingPage emailFunctions={emailFunctions}/>} path="/track/:trackingNumber?"/>
                    {emailFunctions ? (
                        <>
                            <Route element={<ReturnPage/>} path="/return"/>
                            <Route element={<ChangeDataPage/>} path="/change-data/:trackingNumber?"/>
                        </>
                    ) : null}
                    <Route element={<NewsListPage/>} path="/news"/>
                    <Route element={<NewsItemPage/>} path="/news/:newsId"/>
                    <Route element={<NotFoundPage/>} path="*"/>
                </Routes>
            </main>
            <footer className="border-t border-line bg-card print:hidden">
                <p className="mx-auto w-full max-w-5xl px-5 py-6 text-sm text-muted">Manager 2027.1</p>
            </footer>
        </div>
    );
}
