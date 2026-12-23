const mediaQuery = matchMedia("(prefers-reduced-motion: reduce)");

export function prefersReducedMotion(): boolean {
    return mediaQuery.matches;
}

export function subscribeReducedMotion(listener: (reduced: boolean) => void): void {
    mediaQuery.addEventListener("change", event => listener(event.matches));
}
