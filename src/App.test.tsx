import {render, screen, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {MemoryRouter} from "react-router-dom";
import {beforeEach, describe, expect, it, vi} from "vitest";
import App from "./App";
import ClientFunctions from "./components/ClientFunctions";
import ShipmentTracker from "./components/ShipmentTracker";
import {trackingUrl} from "./config/links";
import {LanguageProvider} from "./i18n/LanguageProvider";
import {resolveLanguage} from "./i18n/resolveLanguage";
import {translations} from "./i18n/translations";

const texts = translations.pl;
const fetchMock = vi.fn<typeof fetch>();

const item = (id: string, title: string, body = "Treść") => ({
    newsId: {value: id}, title, body, publishedAt: "2026-12-31T10:00:00Z",
});

const page = (items: ReturnType<typeof item>[], number = 0, totalPages = 1) => (
    Response.json({items, page: number, size: 10, totalElements: items.length, totalPages})
);

const renderApp = (path = "/") => render(
    <LanguageProvider><MemoryRouter initialEntries={[path]}><App/></MemoryRouter></LanguageProvider>,
);

const keysOf = (value: object, prefix = ""): string[] => Object.entries(value).flatMap(([key, entry]) => (
    typeof entry === "object" ? keysOf(entry, `${prefix}${key}.`) : [`${prefix}${key}`]
));

beforeEach(() => {
    localStorage.setItem("manager.language", "pl");
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(page([]));
    vi.stubGlobal("fetch", fetchMock);
});

describe("tracking", () => {
    it.each([
        [" MGR-1 ", "https://manager.test/track/MGR-1?lang=pl"],
        ["MGR/2026?x=1", "https://manager.test/track/MGR%2F2026%3Fx%3D1?lang=pl"],
        ["A B#1", "https://manager.test/track/A%20B%231?lang=pl"],
    ])("builds a safe address for %s", (number, expected) => {
        expect(trackingUrl(number, "pl")).toBe(expected);
    });

    it("opens the tracking page only for an entered number", async () => {
        const openPage = vi.fn();
        render(<LanguageProvider><ShipmentTracker openPage={openPage}/></LanguageProvider>);
        const button = screen.getByRole("button", {name: texts.tracker.submit});
        expect(button).toBeDisabled();

        await userEvent.type(screen.getByLabelText(texts.tracker.label), "   ");
        expect(button).toBeDisabled();
        await userEvent.type(screen.getByLabelText(texts.tracker.label), "MGR-1{Enter}");

        expect(openPage).toHaveBeenCalledExactlyOnceWith("https://manager.test/track/MGR-1?lang=pl");
    });
});

describe("language", () => {
    it("prefers the stored language, then the browser, then Polish", () => {
        expect(resolveLanguage("de", ["en-US"])).toBe("de");
        expect(resolveLanguage("xx", ["fr-FR", "en-US"])).toBe("en");
        expect(resolveLanguage(null, ["fr-FR"])).toBe("pl");
    });

    it("has the same texts in every language", () => {
        expect(keysOf(translations.en)).toEqual(keysOf(translations.pl));
        expect(keysOf(translations.de)).toEqual(keysOf(translations.pl));
    });

    it("changes texts, links and news", async () => {
        renderApp();
        await userEvent.selectOptions(screen.getByLabelText(texts.nav.language), "en");

        expect(screen.getByRole("heading", {level: 1})).toHaveTextContent(translations.en.tracker.title);
        expect(screen.getByRole("link", {name: translations.en.nav.login})).toHaveAttribute("href", "https://manager.test/login?lang=en");
        expect(fetchMock.mock.lastCall?.[0]).toContain("language=EN");
        expect(document.documentElement.lang).toBe("en");
    });
});

describe("home page", () => {
    it("shows the latest news", async () => {
        fetchMock.mockResolvedValue(page([item("396400000000000123", "Nowa sortownia")]));
        renderApp();

        expect(await screen.findByRole("link", {name: "Nowa sortownia"})).toHaveAttribute("href", "/news/396400000000000123");
        expect(fetchMock.mock.calls[0][0]).toContain("size=3");
    });

    it.each([
        ["the network fails", () => Promise.reject(new TypeError("offline"))],
        ["the server fails", () => Promise.resolve(new Response("", {status: 503}))],
        ["the server returns a page", () => Promise.resolve(new Response("<html></html>"))],
        ["there is no news", () => Promise.resolve(page([]))],
    ])("keeps the tracker and login when %s", async (_case, respond) => {
        fetchMock.mockImplementation(respond);
        renderApp();
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());

        expect(screen.queryByText(texts.news.title)).not.toBeInTheDocument();
        expect(screen.getByLabelText(texts.tracker.label)).toBeEnabled();
        expect(screen.getByRole("link", {name: texts.nav.login})).toBeInTheDocument();
    });

    it("hides functions that need an email while email is off", () => {
        renderApp();

        expect(screen.queryByRole("link", {name: texts.nav.returnRequest})).not.toBeInTheDocument();
        expect(screen.queryByRole("link", {name: texts.nav.changeData})).not.toBeInTheDocument();
        expect(screen.queryByText(texts.functions.returnRequest.title)).not.toBeInTheDocument();
    });

    it("shows them when email is on", () => {
        render(<LanguageProvider><ClientFunctions emailFunctions/></LanguageProvider>);

        expect(screen.getByRole("link", {name: new RegExp(texts.functions.returnRequest.title)}))
            .toHaveAttribute("href", "https://manager.test/return-request?lang=pl");
    });

    it("opens the menu with a button", async () => {
        renderApp();
        await userEvent.click(screen.getByRole("button", {name: texts.nav.openMenu}));

        expect(screen.getByRole("button", {name: texts.nav.closeMenu})).toHaveAttribute("aria-expanded", "true");
    });
});

describe("news pages", () => {
    it("loads the next page", async () => {
        fetchMock.mockResolvedValueOnce(page([item("2", "Druga")], 0, 2)).mockResolvedValueOnce(page([item("1", "Pierwsza")], 1, 2));
        renderApp("/news");
        await userEvent.click(await screen.findByRole("button", {name: texts.news.more}));

        expect(await screen.findByText("Pierwsza")).toBeInTheDocument();
        expect(screen.getByText("Druga")).toBeInTheDocument();
        expect(screen.queryByRole("button", {name: texts.news.more})).not.toBeInTheDocument();
    });

    it("lets the visitor retry after an error", async () => {
        fetchMock.mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(page([item("1", "Pierwsza")]));
        renderApp("/news");
        await userEvent.click(await screen.findByRole("button", {name: texts.news.retry}));

        expect(await screen.findByText("Pierwsza")).toBeInTheDocument();
        expect(screen.queryByText(texts.news.error)).not.toBeInTheDocument();
    });

    it("shows markup in news as plain text", async () => {
        fetchMock.mockResolvedValue(Response.json(item("1", "Tytuł", "<script>alert(1)</script>")));
        renderApp("/news/1");

        const article = await screen.findByRole("article");
        expect(await within(article).findByText("<script>alert(1)</script>")).toBeInTheDocument();
        expect(article.querySelector("script")).toBeNull();
    });

    it("says when a news item does not exist", async () => {
        fetchMock.mockResolvedValue(new Response("", {status: 404}));
        renderApp("/news/9");

        expect(await screen.findByText(texts.news.notFound)).toBeInTheDocument();
    });

    it("shows a not found page for an unknown address", () => {
        renderApp("/unknown");

        expect(screen.getByRole("heading", {name: texts.notFound.title})).toBeInTheDocument();
    });
});
