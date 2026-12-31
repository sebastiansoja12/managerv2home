import {apiGet, apiPost} from "../api/apiClient";
import type {Translation} from "../i18n/translations";

type Id<T> = {value: T};

export type ReturnReason = keyof Translation["returnRequest"]["reasons"];

export type Company = {
    tenantId: Id<number>;
    name: string;
};

export type ReturnedShipment = {
    tenantId: Id<number>;
    trackingNumber: Id<string>;
};

export type ReturnCreated = {
    originalTrackingNumber: Id<string>;
    returnTrackingNumber: Id<string>;
    returnToken: string;
};

const BASE_PATH = "/public/return-requests";

export const fetchCompanies = () => apiGet<Company[]>(`${BASE_PATH}/tenants`);

export const requestReturnCode = (shipment: ReturnedShipment, email: string) => (
    apiPost<{status: string}>(`${BASE_PATH}/codes`, {...shipment, email})
);

export const confirmReturn = (shipment: ReturnedShipment, code: string, reasonCode: ReturnReason) => (
    apiPost<ReturnCreated>(`${BASE_PATH}/codes/verifications`, {...shipment, code, reasonCode})
);
