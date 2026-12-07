'use client';

import { useSyncExternalStore } from 'react';

/**
 * Reloj único del Hero: marca el ritmo del slider de frases y del carrusel de escenas.
 * Cada `tick` dura HERO_SCENE_MS; la frase es `tick % frases` y la escena `tick % escenas`, así
 * que cambian juntas y cada escena dura exactamente lo que su frase. Cambiar el ritmo aquí (o con
 * `setDuration`) mueve ambos, y las animaciones de las escenas usan la misma duración (--scene-t).
 *
 * "Holds": cualquier motivo de pausa (cursor sobre el panel, Hero fuera de pantalla, pestaña
 * oculta, reduced motion). Al reanudar, el tiempo que faltaba se conserva, igual que las
 * animaciones CSS en pausa: el reloj y la escena nunca se desfasan.
 */

export const HERO_SCENE_MS = 3500;

type Snapshot = { tick: number; gen: number; running: boolean; duration: number };

const SERVER: Snapshot = { tick: 0, gen: 0, running: false, duration: HERO_SCENE_MS };
let snapshot: Snapshot = SERVER;
let tick = 0;
let gen = 0;
let duration = HERO_SCENE_MS;
let elapsed = 0;
let segmentStart = 0;
let timer = 0;
const holds = new Set<string>(['idle']);
const listeners = new Set<() => void>();
let visibilityBound = false;

function emit() {
    snapshot = { tick, gen, running: holds.size === 0, duration };
    listeners.forEach((l) => l());
}

function stopTimer() {
    if (!timer) return;
    window.clearTimeout(timer);
    timer = 0;
    elapsed += performance.now() - segmentStart;
}

function schedule() {
    if (timer) {
        window.clearTimeout(timer);
        timer = 0;
    }
    if (holds.size) return;
    segmentStart = performance.now();
    timer = window.setTimeout(() => {
        timer = 0;
        tick += 1;
        elapsed = 0;
        schedule();
        emit();
    }, Math.max(0, duration - elapsed));
}

function setHold(key: string, on: boolean) {
    const wasRunning = holds.size === 0;
    if (on) holds.add(key);
    else holds.delete(key);
    const isRunning = holds.size === 0;
    if (wasRunning === isRunning) return;
    if (isRunning) schedule();
    else stopTimer();
    emit();
}

export const heroClock = {
    setHold,
    /** Salta a un paso concreto y reinicia su tiempo. */
    goTo(next: number) {
        stopTimer();
        tick = next;
        gen += 1;
        elapsed = 0;
        schedule();
        emit();
    },
    /** Reinicia el tiempo del paso actual (p. ej. cuando monta el carrusel a mitad de un paso). */
    restart() {
        stopTimer();
        gen += 1;
        elapsed = 0;
        schedule();
        emit();
    },
    setDuration(ms: number) {
        if (ms === duration) return;
        duration = ms;
        if (holds.size === 0) schedule();
        emit();
    },
};

function subscribe(cb: () => void) {
    listeners.add(cb);
    if (!visibilityBound) {
        visibilityBound = true;
        const onVisibility = () => setHold('hidden', document.visibilityState !== 'visible');
        document.addEventListener('visibilitychange', onVisibility);
        onVisibility();
    }
    if (listeners.size === 1) setHold('idle', false);
    return () => {
        listeners.delete(cb);
        if (listeners.size === 0) setHold('idle', true);
    };
}

export function useHeroClock() {
    return useSyncExternalStore(subscribe, () => snapshot, () => SERVER);
}
