import {apiGet, apiPost, apiPut} from "../api/apiClient";
import type {Translation} from "../i18n/translations";

export type ShipmentStatus = keyof Translation["shipmentStatus"];

export type ShipmentSummary = {
    trackingNumber: string;
    status: ShipmentStatus;
    reroutable: boolean;
    maskedEmail: string | null;
};

export type Party = {
    firstName: string;
    lastName: string;
    email: string;
    telephoneNumber: string;
    street: string;
    postalCode: string;
    city: string;
    countryCode?: string;
};

export type CodeIssued = {
    maskedEmail: string | null;
    expiresAt: string;
};

export type ShipmentParties = {
    sender: Party;
    recipient: Party;
};

const shipmentPath = (trackingNumber: string) => `/reroutes/shipments/${encodeURIComponent(trackingNumber)}`;

export const fetchShipment = (trackingNumber: string) => apiGet<ShipmentSummary>(shipmentPath(trackingNumber));

export const requestChangeCode = (trackingNumber: string) => (
    apiPost<CodeIssued>(`${shipmentPath(trackingNumber)}/tokens`)
);

export const verifyChangeCode = (trackingNumber: string, token: string) => (
    apiPost<ShipmentParties>(`${shipmentPath(trackingNumber)}/tokens/verifications`, {token})
);

export const changeShipmentData = (trackingNumber: string, token: string, {sender, recipient}: ShipmentParties) => (
    apiPut<{trackingNumber: string}>(shipmentPath(trackingNumber), {token, sender, recipient})
);
