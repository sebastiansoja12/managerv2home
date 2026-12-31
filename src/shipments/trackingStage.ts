import type {ShipmentStatus} from "./shipmentApi";

export const trackingStages = ["REGISTERED", "COLLECTED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED"] as const;

export type TrackingStage = typeof trackingStages[number];

const stageByStatus: Partial<Record<ShipmentStatus, TrackingStage>> = {
    PLANNED: "REGISTERED",
    CREATED: "REGISTERED",
    PREPARED: "REGISTERED",
    COLLECTED: "COLLECTED",
    ACCEPTED: "IN_TRANSIT",
    SENT: "IN_TRANSIT",
    OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",
    HANDOVER: "DELIVERED",
    DELIVERY: "DELIVERED",
};

export const trackingStageOf = (status: ShipmentStatus) => stageByStatus[status] ?? null;
