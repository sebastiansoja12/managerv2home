import {useState} from "react";
import {Link} from "react-router-dom";
import {emailFunctionsEnabled, managerLinks} from "../config/links";
import {useLanguage} from "../i18n/LanguageProvider";
import LanguageSelect from "./LanguageSelect";

type SiteHeaderProps = {
    emailFunctions?: boolean;
};

const LINK_CLASS = "rounded-lg px-3 py-2.5 font-medium hover:bg-surface hover:text-primary";

export default function SiteHeader({emailFunctions = emailFunctionsEnabled}: SiteHeaderProps) {
    const {language, texts} = useLanguage();
    const [menuOpen, setMenuOpen] = useState(false);
    const links = managerLinks(language);
    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="border-b border-line bg-card">
            <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-2 gap-y-2 px-4 py-3 sm:gap-x-3 sm:px-5">
                <Link aria-label={`Manager, ${texts.nav.home}`} className="mr-auto flex items-center gap-2.5 text-lg font-semibold md:mr-4" onClick={closeMenu} to="/">
                    <img alt="" className="size-8" height="32" src="/favicon.svg" width="32"/>
                    <span className="max-[374px]:hidden">Manager</span>
                </Link>
                <nav aria-label={texts.nav.label} className={`${menuOpen ? "grid" : "hidden"} order-last w-full md:order-none md:mr-auto md:flex md:w-auto`} id="main-navigation">
                    <a className={LINK_CLASS} href={links.track}>{texts.nav.track}</a>
                    {emailFunctions ? (
                        <>
                            <a className={LINK_CLASS} href={links.returnRequest}>{texts.nav.returnRequest}</a>
                            <a className={LINK_CLASS} href={links.changeData}>{texts.nav.changeData}</a>
                        </>
                    ) : null}
                    <Link className={LINK_CLASS} onClick={closeMenu} to="/news">{texts.nav.news}</Link>
                </nav>
                <LanguageSelect/>
                <a className="flex h-10 items-center whitespace-nowrap rounded-lg bg-primary px-3 text-sm sm:px-4 font-semibold text-white transition-colors hover:bg-primary-hover" href={links.login}>
                    {texts.nav.login}
                </a>
                <button
                    aria-controls="main-navigation"
                    aria-expanded={menuOpen}
                    aria-label={menuOpen ? texts.nav.closeMenu : texts.nav.openMenu}
                    className="flex size-10 items-center justify-center rounded-lg border border-line md:hidden"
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
