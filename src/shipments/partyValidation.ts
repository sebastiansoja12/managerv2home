import type {Party} from "./shipmentApi";

export type PartyField = Exclude<keyof Party, "countryCode">;

const REQUIRED_FIELDS: PartyField[] = ["firstName", "lastName", "email", "telephoneNumber", "street", "postalCode", "city"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const invalidPartyFields = (party: Party) => REQUIRED_FIELDS.filter((field) => {
    const value = party[field]?.trim() ?? "";
    return field === "email" ? !EMAIL_PATTERN.test(value) : !value;
});

export const trimParty = (party: Party): Party => ({
    ...party,
    ...Object.fromEntries(REQUIRED_FIELDS.map((field) => [field, party[field].trim()])),
});
