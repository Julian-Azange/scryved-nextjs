"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { setLenis } from "@/src/components/motion/lenis";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        // Con reduced motion se deja el scroll nativo (sin inercia).
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            touchMultiplier: 2,
        });
        setLenis(lenis);

        let raf = 0;
        function loop(time: number) {
            lenis.raf(time);
            raf = requestAnimationFrame(loop);
        }
        raf = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(raf);
            setLenis(null);
            lenis.destroy();
        };
    }, []);

    return <>{children}</>;
}
