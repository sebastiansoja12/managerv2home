import {useEffect, useState} from "react";

export const useCountdown = () => {
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        if (seconds <= 0) {
            return;
        }
        const timer = window.setTimeout(() => setSeconds((left) => left - 1), 1000);
        return () => window.clearTimeout(timer);
    }, [seconds]);

    return {seconds, start: setSeconds};
};
