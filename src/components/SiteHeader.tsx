import {useState} from "react";
import {Link, NavLink} from "react-router-dom";
import {emailFunctionsEnabled} from "../config/links";
import {useLanguage} from "../i18n/LanguageProvider";
import ThemeToggle from "../theme/ThemeToggle";
import LanguageSelect from "./LanguageSelect";
import LoginMenu from "./LoginMenu";

type SiteHeaderProps = {
    emailFunctions?: boolean;
};

const LINK_CLASS = "rounded-lg px-3 py-2.5 font-medium whitespace-nowrap hover:bg-surface hover:text-primary aria-[current=page]:text-primary";

export default function SiteHeader({emailFunctions = emailFunctionsEnabled}: SiteHeaderProps) {
    const {texts} = useLanguage();
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);
    const pages = [
        {to: "/track", label: texts.nav.track},
        ...(emailFunctions ? [
            {to: "/return", label: texts.nav.returnRequest},
            {to: "/change-data", label: texts.nav.changeData},
        ] : []),
        {to: "/news", label: texts.nav.news},
    ];

    return (
        <header className="border-b border-line bg-card print:hidden">
            <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-2 px-4 py-3 sm:gap-x-3 sm:px-5">
                <Link aria-label={`Manager, ${texts.nav.home}`} className="mr-auto flex items-center gap-2.5 text-lg font-semibold lg:mr-3" onClick={closeMenu} to="/">
                    <img alt="" className="size-8" height="32" src="/favicon.svg" width="32"/>
                    <span className="max-[359px]:hidden">Manager</span>
                </Link>
                <nav aria-label={texts.nav.label} className={`${menuOpen ? "grid" : "hidden"} order-last w-full lg:order-none lg:mr-auto lg:flex lg:w-auto`} id="main-navigation">
                    {pages.map(({to, label}) => <NavLink className={LINK_CLASS} key={to} onClick={closeMenu} to={to}>{label}</NavLink>)}
                </nav>
                <div className={`${menuOpen ? "flex" : "hidden"} order-last w-full gap-2 px-3 pt-1 sm:order-none sm:flex sm:w-auto sm:p-0`}>
                    <ThemeToggle/>
                    <LanguageSelect/>
                </div>
                <LoginMenu/>
                <button
                    aria-controls="main-navigation"
                    aria-expanded={menuOpen}
                    aria-label={menuOpen ? texts.nav.closeMenu : texts.nav.openMenu}
                    className="flex size-10 items-center justify-center rounded-lg border border-line lg:hidden"
                    onClick={() => setMenuOpen((open) => !open)}
                    type="button"
                >
                    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24">
                        <path d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}/>
                    </svg>
                </button>
            </div>
        </header>
    );
}
