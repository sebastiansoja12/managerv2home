import {type FocusEvent, type KeyboardEvent, useEffect, useRef, useState} from "react";
import {clientManagerLogin, shipmentManagerLogin} from "../config/links";
import {useLanguage} from "../i18n/LanguageProvider";

type LoginMenuProps = {
    clientLogin?: string | null;
};

const ITEM_CLASS = "grid min-h-11 w-full content-center rounded-lg px-3 py-2 text-left text-sm font-medium";

export default function LoginMenu({clientLogin}: LoginMenuProps) {
    const {language, texts} = useLanguage();
    const [open, setOpen] = useState(false);
    const container = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const clientHref = clientLogin === undefined ? clientManagerLogin(language) : clientLogin;

    useEffect(() => {
        if (!open) {
            return;
        }
        const closeOutside = (event: PointerEvent) => {
            if (!container.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("pointerdown", closeOutside);
        return () => document.removeEventListener("pointerdown", closeOutside);
    }, [open]);

    const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape" && open) {
            setOpen(false);
            trigger.current?.focus();
        }
    };

    const closeOnLeave = (event: FocusEvent) => {
        if (event.relatedTarget && !container.current?.contains(event.relatedTarget)) {
            setOpen(false);
        }
    };

    return (
        <div className="relative" onBlur={closeOnLeave} onKeyDown={closeOnEscape} ref={container}>
            <button
                aria-controls="login-menu"
                aria-expanded={open}
                className="flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover sm:px-4"
                onClick={() => setOpen((current) => !current)}
                ref={trigger}
                type="button"
            >
                {texts.nav.login}
                <svg aria-hidden="true" className={`size-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M6 9l6 6 6-6"/>
                </svg>
            </button>
            <ul
                className="absolute top-full right-0 z-20 mt-2 w-72 max-[359px]:w-62 rounded-xl border border-line bg-card p-1.5 shadow-lg shadow-foreground/10"
                hidden={!open}
                id="login-menu"
            >
                <li>
                    <a className={`${ITEM_CLASS} hover:bg-surface hover:text-primary`} href={shipmentManagerLogin(language)}>
                        {texts.login.shipmentManager}
                    </a>
                </li>
                <li>
                    {clientHref ? (
                        <a className={`${ITEM_CLASS} hover:bg-surface hover:text-primary`} href={clientHref}>
                            {texts.login.clientManager}
                        </a>
                    ) : (
                        <button className={`${ITEM_CLASS} cursor-not-allowed text-muted`} disabled type="button">
                            {texts.login.clientManager}
                            <span className="text-xs font-normal">{texts.login.comingSoon}</span>
                        </button>
                    )}
                </li>
            </ul>
        </div>
    );
}
