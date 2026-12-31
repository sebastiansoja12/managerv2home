import {type ClientTexts, clientTexts} from "./clientTexts";

const pl = {
    locale: "pl-PL",
    description: "Śledzenie przesyłek, aktualności i logowanie do systemu Manager.",
    nav: {label: "Główna nawigacja", home: "Strona główna", track: "Śledź", returnRequest: "Zwrot", changeData: "Zmień dane", news: "Aktualności", login: "Zaloguj się", openMenu: "Otwórz menu", closeMenu: "Zamknij menu", language: "Język"},
    login: {shipmentManager: "Zaloguj się do Shipment Manager", clientManager: "Zaloguj się do Client Manager", comingSoon: "Wkrótce"},
    tracker: {title: "Gdzie jest Twoja przesyłka?", subtitle: "Wpisz numer z etykiety lub wiadomości e-mail.", label: "Numer przesyłki", submit: "Śledź"},
    functions: {
        title: "Co chcesz zrobić?",
        track: {title: "Śledź przesyłkę", text: "Sprawdź, na jakim etapie jest przesyłka."},
        returnRequest: {title: "Zgłoś zwrot", text: "Odeślij doręczoną przesyłkę. Potwierdzisz to kodem z e-maila."},
        changeData: {title: "Zmień dane przesyłki", text: "Popraw dane odbiorcy, zanim przesyłka ruszy w drogę."},
        login: {title: "Pracujesz z systemem?", text: "Zaloguj się do Managera i przejdź do swojego oddziału."},
    },
    news: {title: "Co nowego", pageTitle: "Aktualności", all: "Wszystkie aktualności", back: "Wróć do aktualności", loading: "Ładowanie...", error: "Nie udało się pobrać aktualności.", retry: "Spróbuj ponownie", empty: "Nie ma jeszcze aktualności.", more: "Pokaż więcej", notFound: "Nie ma takiej aktualności."},
    notFound: {title: "Nie ma takiej strony", text: "Adres jest nieprawidłowy albo strona została usunięta.", home: "Przejdź na stronę główną"},
};

type SiteTexts = typeof pl;

export type Translation = SiteTexts & ClientTexts;

const en: SiteTexts = {
    locale: "en-GB",
    description: "Shipment tracking, news and login to the Manager system.",
    nav: {label: "Main navigation", home: "Home page", track: "Track", returnRequest: "Return", changeData: "Change data", news: "News", login: "Log in", openMenu: "Open menu", closeMenu: "Close menu", language: "Language"},
    login: {shipmentManager: "Log in to Shipment Manager", clientManager: "Log in to Client Manager", comingSoon: "Coming soon"},
    tracker: {title: "Where is your shipment?", subtitle: "Enter the number from the label or the email.", label: "Tracking number", submit: "Track"},
    functions: {
        title: "What would you like to do?",
        track: {title: "Track a shipment", text: "See which stage the shipment has reached."},
        returnRequest: {title: "Request a return", text: "Send back a delivered shipment. You confirm it with a code from an email."},
        changeData: {title: "Change shipment data", text: "Correct the recipient's data before the shipment sets off."},
        login: {title: "Work with the system?", text: "Log in to Manager and go to your department."},
    },
    news: {title: "What's new", pageTitle: "News", all: "All news", back: "Back to news", loading: "Loading...", error: "The news could not be loaded.", retry: "Try again", empty: "There is no news yet.", more: "Show more", notFound: "This news item does not exist."},
    notFound: {title: "This page does not exist", text: "The address is wrong or the page has been removed.", home: "Go to the home page"},
};

const de: SiteTexts = {
    locale: "de-DE",
    description: "Sendungsverfolgung, Neuigkeiten und Anmeldung im System Manager.",
    nav: {label: "Hauptnavigation", home: "Startseite", track: "Verfolgen", returnRequest: "Rückgabe", changeData: "Daten ändern", news: "Neuigkeiten", login: "Anmelden", openMenu: "Menü öffnen", closeMenu: "Menü schließen", language: "Sprache"},
    login: {shipmentManager: "Anmelden bei Shipment Manager", clientManager: "Anmelden bei Client Manager", comingSoon: "Demnächst"},
    tracker: {title: "Wo ist Ihre Sendung?", subtitle: "Geben Sie die Nummer vom Etikett oder aus der E-Mail ein.", label: "Sendungsnummer", submit: "Verfolgen"},
    functions: {
        title: "Was möchten Sie tun?",
        track: {title: "Sendung verfolgen", text: "Sehen Sie, in welcher Phase die Sendung ist."},
        returnRequest: {title: "Rückgabe anmelden", text: "Eine zugestellte Sendung zurückschicken. Sie bestätigen das mit einem Code aus der E-Mail."},
        changeData: {title: "Sendungsdaten ändern", text: "Empfängerdaten korrigieren, bevor die Sendung unterwegs ist."},
        login: {title: "Arbeiten Sie mit dem System?", text: "Melden Sie sich bei Manager an und öffnen Sie Ihre Niederlassung."},
    },
    news: {title: "Was ist neu", pageTitle: "Neuigkeiten", all: "Alle Neuigkeiten", back: "Zurück zu den Neuigkeiten", loading: "Wird geladen...", error: "Die Neuigkeiten konnten nicht geladen werden.", retry: "Erneut versuchen", empty: "Es gibt noch keine Neuigkeiten.", more: "Mehr anzeigen", notFound: "Diese Neuigkeit existiert nicht."},
    notFound: {title: "Diese Seite existiert nicht", text: "Die Adresse ist falsch oder die Seite wurde entfernt.", home: "Zur Startseite"},
};

export const translations = {
    pl: {...pl, ...clientTexts.pl},
    en: {...en, ...clientTexts.en},
    de: {...de, ...clientTexts.de},
};

export type Language = keyof typeof translations;

export const languages = Object.keys(translations) as Language[];
