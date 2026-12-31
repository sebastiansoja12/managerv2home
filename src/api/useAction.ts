import {useCallback, useEffect, useRef, useState} from "react";

export const useAction = (messageOf: (error: unknown) => string) => {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const mounted = useRef(true);
    const describe = useRef(messageOf);
    describe.current = messageOf;

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);

    const run = useCallback(async <T>(action: () => Promise<T>, onSuccess: (result: T) => void) => {
        setBusy(true);
        setError(null);
        try {
            const result = await action();
            if (mounted.current) {
                onSuccess(result);
            }
        } catch (failure) {
            if (mounted.current) {
                setError(describe.current(failure));
            }
        } finally {
            if (mounted.current) {
                setBusy(false);
            }
        }
    }, []);

    return {busy, error, run, setError};
};
