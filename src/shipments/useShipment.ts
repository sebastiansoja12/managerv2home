import {useCallback, useEffect, useRef, useState} from "react";
import {fetchShipment, type ShipmentSummary} from "./shipmentApi";

type ShipmentState = {
    shipment: ShipmentSummary | null;
    failure: unknown;
    loading: boolean;
};

const initialState = (trackingNumber: string): ShipmentState => ({
    shipment: null, failure: null, loading: Boolean(trackingNumber),
});

export const useShipment = (trackingNumber: string) => {
    const [state, setState] = useState(() => initialState(trackingNumber));
    const latestLookup = useRef(0);

    const reload = useCallback(() => {
        const lookup = ++latestLookup.current;
        setState(initialState(trackingNumber));
        if (!trackingNumber) {
            return;
        }
        fetchShipment(trackingNumber)
            .then((shipment) => lookup === latestLookup.current && setState({shipment, failure: null, loading: false}))
            .catch((failure: unknown) => lookup === latestLookup.current && setState({shipment: null, failure, loading: false}));
    }, [trackingNumber]);

    useEffect(() => {
        reload();
        return () => {
            latestLookup.current++;
        };
    }, [reload]);

    return {...state, reload};
};
