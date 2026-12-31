import {Route, Routes} from "react-router-dom";
import SiteHeader from "./components/SiteHeader";
import HomePage from "./pages/HomePage";
import NewsItemPage from "./pages/NewsItemPage";
import NewsListPage from "./pages/NewsListPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader/>
            <main className="flex-1">
                <Routes>
                    <Route element={<HomePage/>} path="/"/>
                    <Route element={<NewsListPage/>} path="/news"/>
                    <Route element={<NewsItemPage/>} path="/news/:newsId"/>
                    <Route element={<NotFoundPage/>} path="*"/>
                </Routes>
            </main>
            <footer className="border-t border-line bg-card">
                <p className="mx-auto w-full max-w-5xl px-5 py-6 text-sm text-muted">Manager 2027.1</p>
            </footer>
        </div>
    );
}
