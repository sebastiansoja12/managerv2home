const STORAGE_KEY = "manager.home.recentShipments";

const LIMIT = 5;

export const readRecentShipments = (): string[] => {
    try {
        const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        return Array.isArray(stored) ? stored.filter((entry) => typeof entry === "string").slice(0, LIMIT) : [];
    } catch {
        return [];
    }
};

const write = (trackingNumbers: string[]) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trackingNumbers));
    } catch {
        return;
    }
};

export const rememberShipment = (trackingNumber: string) => {
    const next = [trackingNumber, ...readRecentShipments().filter((entry) => entry !== trackingNumber)].slice(0, LIMIT);
    write(next);
    return next;
};

export const clearRecentShipments = () => write([]);
