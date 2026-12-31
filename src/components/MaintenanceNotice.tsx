import {useEffect, useState} from "react";
import {apiGet} from "../api/apiClient";
import {useLanguage} from "../i18n/LanguageProvider";

type Maintenance = {
    enabled: boolean;
    message: string | null;
};

const CHECK_INTERVAL = 60000;

export default function MaintenanceNotice() {
    const {texts} = useLanguage();
    const [maintenance, setMaintenance] = useState<Maintenance | null>(null);

    useEffect(() => {
        let current = true;
        const check = () => {
            if (document.hidden) {
                return;
            }
            apiGet<Maintenance>("/maintenance")
                .then((status) => current && setMaintenance(status))
                .catch(() => undefined);
        };
        check();
        const timer = window.setInterval(check, CHECK_INTERVAL);
        document.addEventListener("visibilitychange", check);
        return () => {
            current = false;
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", check);
        };
    }, []);

    if (!maintenance?.enabled) {
        return null;
    }
    return (
        <div className="border-b border-warning/40 bg-warning/12" role="status">
            <p className="mx-auto w-full max-w-5xl px-5 py-3 text-sm">
                <strong>{texts.maintenance.title}.</strong> {maintenance.message?.trim() || texts.maintenance.text}
            </p>
        </div>
    );
}
