import {render, screen, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {MemoryRouter} from "react-router-dom";
import {beforeEach, describe, expect, it, vi} from "vitest";
import App from "./App";
import LoginMenu from "./components/LoginMenu";
import {LanguageProvider} from "./i18n/LanguageProvider";
import {resolveLanguage} from "./i18n/resolveLanguage";
import {translations} from "./i18n/translations";

const texts = translations.pl;
const fetchMock = vi.fn<typeof fetch>();

let maintenance: {enabled: boolean; message: string | null};

const item = (id: string, title: string, body = "Treść") => ({
    newsId: {value: id}, title, body, publishedAt: "2026-12-31T10:00:00Z",
});

const page = (items: ReturnType<typeof item>[], number = 0, totalPages = 1) => (
    Response.json({items, page: number, size: 10, totalElements: items.length, totalPages})
);

const renderApp = (path = "/", emailFunctions = false) => render(
    <LanguageProvider><MemoryRouter initialEntries={[path]}><App emailFunctions={emailFunctions}/></MemoryRouter></LanguageProvider>,
);

const keysOf = (value: object, prefix = ""): string[] => Object.entries(value).flatMap(([key, entry]) => (
    typeof entry === "object" ? keysOf(entry, `${prefix}${key}.`) : [`${prefix}${key}`]
));

beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("manager.language", "pl");
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(page([]));
    maintenance = {enabled: false, message: null};
    vi.stubGlobal("fetch", (input: string, init?: RequestInit) => {
        if (input.endsWith("/maintenance")) {
            return Promise.resolve(Response.json(maintenance));
        }
        if (input.endsWith("/auth/csrf")) {
            return Promise.resolve(Response.json({token: "csrf-1"}));
        }
        return fetchMock(input, init);
    });
});

const shipment = (status: string, reroutable = false) => ({
    trackingNumber: "MGR-1", status, reroutable, maskedEmail: "j***@example.com",
});

const problem = (status: number, code: string) => Response.json({status, properties: {code}}, {status});

const requestAt = (index: number) => {
    const [url, init] = fetchMock.mock.calls[index];
    return {url, method: init?.method, headers: init?.headers, body: init?.body ? JSON.parse(String(init.body)) : undefined};
};

describe("tracking", () => {
    it("opens the shipment only for an entered number", async () => {
        renderApp();
        fetchMock.mockResolvedValue(Response.json(shipment("SENT")));
        const button = screen.getByRole("button", {name: texts.tracker.submit});
        await userEvent.type(screen.getByLabelText(texts.tracker.label), "   ");
        expect(button).toBeDisabled();
        await userEvent.type(screen.getByLabelText(texts.tracker.label), "MGR/1?x#2{Enter}");

        expect(await screen.findByText(texts.tracking.descriptions.SENT)).toBeInTheDocument();
        expect(fetchMock.mock.lastCall?.[0]).toBe("/v1/api/reroutes/shipments/MGR%2F1%3Fx%232");
        expect(screen.getByText(texts.tracking.stages.IN_TRANSIT).closest("li")).toHaveAttribute("aria-current", "step");
        expect(screen.queryByText(/example\.com/)).not.toBeInTheDocument();
    });

    it.each([
        [404, texts.tracking.errors.notFound],
        [429, texts.tracking.errors.tooManyRequests],
        [500, texts.tracking.errors.generic],
    ])("explains status %s", async (status, message) => {
        fetchMock.mockResolvedValue(problem(status, "ANY"));
        renderApp("/track/MGR-1");

        expect(await screen.findByRole("alert")).toHaveTextContent(message);
    });

    it("shows a status outside the usual path without progress", async () => {
        fetchMock.mockResolvedValue(Response.json(shipment("LOST")));
        renderApp("/track/MGR-1", true);

        expect(await screen.findByText(texts.tracking.descriptions.LOST)).toBeInTheDocument();
        expect(screen.queryByText(texts.tracking.stages.REGISTERED)).not.toBeInTheDocument();
    });

    it("offers only the actions the shipment allows", async () => {
        fetchMock.mockResolvedValue(Response.json(shipment("CREATED", true)));
        renderApp("/track/MGR-1", true);

        await screen.findByText(texts.tracking.descriptions.CREATED);
        expect(within(screen.getByRole("main")).getByRole("link", {name: texts.tracking.editData}))
            .toHaveAttribute("href", "/change-data/MGR-1");
        expect(screen.getByRole("button", {name: texts.tracking.requestReturn})).toBeDisabled();
    });

    it("offers no actions while email is off", async () => {
        fetchMock.mockResolvedValue(Response.json(shipment("CREATED", true)));
        renderApp("/track/MGR-1");

        await screen.findByText(texts.tracking.descriptions.CREATED);
        expect(screen.queryByRole("link", {name: texts.tracking.editData})).not.toBeInTheDocument();
    });

    it("remembers found shipments until the list is cleared", async () => {
        fetchMock.mockResolvedValue(Response.json(shipment("SENT")));
        renderApp("/track/MGR-1");
        expect(await screen.findByRole("link", {name: "MGR-1"})).toHaveAttribute("href", "/track/MGR-1");

        await userEvent.click(screen.getByRole("button", {name: texts.tracking.clearRecent}));
        expect(screen.queryByRole("link", {name: "MGR-1"})).not.toBeInTheDocument();
    });
});

describe("change of shipment data", () => {
    const party = {firstName: "Anna", lastName: "Nowak", email: "anna@example.com", telephoneNumber: "500100200", city: "Katowice", postalCode: "40-001", street: "Polna 1", countryCode: "PL"};
    const copy = texts.changeData;

    const openForm = async () => {
        fetchMock
            .mockResolvedValueOnce(Response.json(shipment("CREATED", true)))
            .mockResolvedValueOnce(Response.json({maskedEmail: "j***@example.com", expiresAt: "2026-12-31T12:00:00Z"}))
            .mockResolvedValueOnce(Response.json({...shipment("CREATED", true), sender: party, recipient: party}));
        renderApp("/change-data/MGR-1", true);
        await userEvent.click(await screen.findByRole("button", {name: copy.summary.requestToken}));
        await userEvent.type(await screen.findByLabelText(copy.token.label), "12a3456");
        await userEvent.click(screen.getByRole("button", {name: copy.token.submit}));
        return screen.findAllByLabelText(copy.fields.city);
    };

    it("saves the corrected data with the code and the CSRF header", async () => {
        const [, recipientCity] = await openForm();
        await userEvent.clear(recipientCity);
        await userEvent.type(recipientCity, " Gliwice ");
        fetchMock.mockResolvedValueOnce(Response.json({trackingNumber: "MGR-1"}, {status: 202}));
        await userEvent.click(screen.getByRole("button", {name: copy.form.submit}));

        expect(await screen.findByText(copy.done.title)).toBeInTheDocument();
        expect(requestAt(3)).toEqual({
            url: "/v1/api/reroutes/shipments/MGR-1",
            method: "PUT",
            headers: {"Content-Type": "application/json", "X-XSRF-TOKEN": "csrf-1"},
            body: {token: "123456", sender: party, recipient: {...party, city: "Gliwice"}},
        });
    });

    it("does not send incomplete data", async () => {
        const [senderCity] = await openForm();
        await userEvent.clear(senderCity);
        await userEvent.click(screen.getByRole("button", {name: copy.form.submit}));

        expect(screen.getByRole("alert")).toHaveTextContent(copy.errors.validation);
        expect(senderCity).toBeInvalid();
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it("keeps the code step after a wrong code", async () => {
        fetchMock
            .mockResolvedValueOnce(Response.json(shipment("CREATED", true)))
            .mockResolvedValueOnce(Response.json({maskedEmail: null, expiresAt: "2026-12-31T12:00:00Z"}))
            .mockResolvedValueOnce(problem(403, "INVALID_REROUTE_TOKEN"));
        renderApp("/change-data/MGR-1", true);
        await userEvent.click(await screen.findByRole("button", {name: copy.summary.requestToken}));
        await userEvent.type(await screen.findByLabelText(copy.token.label), "111111{Enter}");

        expect(await screen.findByRole("alert")).toHaveTextContent(copy.errors.invalidToken);
        expect(screen.getByLabelText(copy.token.label)).toBeInTheDocument();
    });

    it.each([
        ["REROUTE_TOKEN_ATTEMPTS_EXCEEDED", copy.errors.attemptsExceeded],
        ["REROUTE_TOKEN_REQUESTS_EXCEEDED", texts.tracking.errors.tooManyRequests],
    ])("explains the limit %s", async (code, message) => {
        fetchMock.mockResolvedValueOnce(Response.json(shipment("CREATED", true))).mockResolvedValueOnce(problem(429, code));
        renderApp("/change-data/MGR-1", true);
        await userEvent.click(await screen.findByRole("button", {name: copy.summary.requestToken}));

        expect(await screen.findByRole("alert")).toHaveTextContent(message);
    });

    it("refuses a shipment that can no longer be changed", async () => {
        fetchMock.mockResolvedValue(Response.json(shipment("SENT")));
        renderApp("/change-data/MGR-1", true);

        expect(await screen.findByText(copy.summary.notEditable)).toBeInTheDocument();
        expect(screen.queryByRole("button", {name: copy.summary.requestToken})).not.toBeInTheDocument();
    });

    it("is not available while email is off", () => {
        renderApp("/change-data/MGR-1");

        expect(screen.getByRole("heading", {name: texts.notFound.title})).toBeInTheDocument();
    });
});

describe("return", () => {
    const copy = texts.returnRequest;

    const fillDetails = async () => {
        fetchMock.mockResolvedValueOnce(Response.json([{tenantId: {value: 7}, name: "GLS"}]));
        renderApp("/return", true);
        await screen.findByRole("option", {name: "GLS"});
        await userEvent.selectOptions(screen.getByLabelText(copy.details.tenant), "GLS");
        await userEvent.type(screen.getByLabelText(copy.details.trackingNumber), " MGR-1 ");
        await userEvent.type(screen.getByLabelText(copy.details.email), "anna@example.com");
        await userEvent.selectOptions(screen.getByLabelText(copy.details.reason), "DAMAGED");
    };

    it("registers a return and shows its code", async () => {
        await fillDetails();
        fetchMock.mockResolvedValueOnce(Response.json({status: "ACCEPTED"}, {status: 202}));
        await userEvent.click(screen.getByRole("button", {name: copy.details.submit}));
        await userEvent.type(await screen.findByLabelText(copy.code.label), "123456");
        fetchMock.mockResolvedValueOnce(Response.json({
            originalTrackingNumber: {value: "MGR-1"}, returnTrackingNumber: {value: "RET-1"}, returnToken: "TOKEN-9",
        }));
        await userEvent.click(screen.getByRole("button", {name: copy.code.submit}));

        expect(await screen.findByText(copy.done.title)).toBeInTheDocument();
        expect(screen.getAllByText("TOKEN-9")).not.toHaveLength(0);
        const key = {tenantId: {value: 7}, trackingNumber: {value: "MGR-1"}};
        expect(requestAt(1).body).toEqual({...key, email: "anna@example.com"});
        expect(requestAt(2).body).toEqual({...key, code: "123456", reasonCode: "DAMAGED"});
    });

    it("explains why the system refused", async () => {
        await fillDetails();
        fetchMock.mockResolvedValueOnce(problem(429, "RETURN_REQUEST_CODE_REQUESTS_EXCEEDED"));
        await userEvent.click(screen.getByRole("button", {name: copy.details.submit}));

        expect(await screen.findByRole("alert")).toHaveTextContent(copy.errors.RETURN_REQUEST_CODE_REQUESTS_EXCEEDED);
    });

    it("lets the visitor reload the companies", async () => {
        fetchMock.mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(Response.json([{tenantId: {value: 7}, name: "GLS"}]));
        renderApp("/return", true);
        await userEvent.click(await screen.findByRole("button", {name: texts.common.retry}));

        expect(await screen.findByRole("option", {name: "GLS"})).toBeInTheDocument();
    });
});

describe("theme and maintenance", () => {
    it("switches the theme and remembers the choice", async () => {
        const {unmount} = renderApp();
        expect(document.documentElement).toHaveAttribute("data-theme", "light");
        await userEvent.click(screen.getByRole("button", {name: texts.theme.dark}));
        expect(document.documentElement).toHaveAttribute("data-theme", "dark");
        unmount();
        renderApp();

        expect(screen.getByRole("button", {name: texts.theme.light})).toBeInTheDocument();
    });

    it("shows the maintenance message only while maintenance is on", async () => {
        const {unmount} = renderApp();
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
        expect(screen.queryByText(/Wracamy o 12/)).not.toBeInTheDocument();
        unmount();
        maintenance = {enabled: true, message: "Wracamy o 12:00"};
        renderApp();

        expect(await screen.findByText(/Wracamy o 12:00/)).toBeInTheDocument();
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
        await userEvent.click(screen.getByRole("button", {name: translations.en.nav.login}));
        expect(screen.getByRole("link", {name: "Log in to Shipment Manager"})).toHaveAttribute("href", "https://manager.test/login?lang=en");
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
        expect(screen.getByRole("button", {name: texts.nav.login})).toBeInTheDocument();
    });

    it("hides functions that need an email while email is off", () => {
        renderApp();

        expect(screen.queryByRole("link", {name: texts.nav.returnRequest})).not.toBeInTheDocument();
        expect(screen.queryByRole("link", {name: texts.nav.changeData})).not.toBeInTheDocument();
        expect(screen.queryByText(texts.functions.returnRequest.title)).not.toBeInTheDocument();
    });

    it("shows them when email is on", () => {
        renderApp("/", true);

        expect(screen.getByRole("link", {name: texts.nav.returnRequest})).toHaveAttribute("href", "/return");
        expect(screen.getByRole("link", {name: texts.nav.changeData})).toHaveAttribute("href", "/change-data");
    });

    it("opens the menu with a button", async () => {
        renderApp();
        await userEvent.click(screen.getByRole("button", {name: texts.nav.openMenu}));

        expect(screen.getByRole("button", {name: texts.nav.closeMenu})).toHaveAttribute("aria-expanded", "true");
    });
});

describe("login menu", () => {
    const renderMenu = (clientLogin?: string | null) => render(
        <LanguageProvider><LoginMenu clientLogin={clientLogin}/><p>outside</p></LanguageProvider>,
    );
    const trigger = () => screen.getByRole("button", {name: texts.nav.login});

    it("offers both managers and marks the client one as not ready", async () => {
        renderMenu(null);
        expect(screen.queryByRole("link", {name: texts.login.shipmentManager})).not.toBeInTheDocument();
        await userEvent.click(trigger());

        expect(screen.getByRole("link", {name: texts.login.shipmentManager})).toHaveAttribute("href", "https://manager.test/login?lang=pl");
        expect(screen.getByRole("button", {name: new RegExp(texts.login.clientManager)})).toBeDisabled();
        expect(screen.getByText(texts.login.comingSoon)).toBeInTheDocument();
    });

    it("links to the client manager once it has an address", async () => {
        renderMenu("https://client.test/login?lang=pl");
        await userEvent.click(trigger());

        expect(screen.getByRole("link", {name: texts.login.clientManager})).toHaveAttribute("href", "https://client.test/login?lang=pl");
    });

    it("closes with Escape and with a click outside", async () => {
        renderMenu(null);
        await userEvent.click(trigger());
        await userEvent.keyboard("{Escape}");
        expect(trigger()).toHaveAttribute("aria-expanded", "false");
        expect(trigger()).toHaveFocus();

        await userEvent.click(trigger());
        await userEvent.click(screen.getByText("outside"));
        expect(trigger()).toHaveAttribute("aria-expanded", "false");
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
