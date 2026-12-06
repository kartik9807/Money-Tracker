import { useEffect, useRef, useState } from "react";

// Animates a number from its previous value to the new one
export const useCountUp = (target, duration = 700, precision = 0) => {
    const [value, setValue] = useState(0);
    const previous = useRef(0);

    useEffect(() => {
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            setValue(target);
            previous.current = target;
            return;
        }

        const from = previous.current;
        const start = performance.now();
        let frame;

        const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(from + (target - from) * eased);

            if (progress < 1) frame = requestAnimationFrame(tick);
            else previous.current = target;
        };

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target, duration]);

    const multiplier = 10 ** precision;
    return Math.round(value * multiplier) / multiplier;
};