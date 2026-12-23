const mediaQuery = matchMedia("(prefers-reduced-motion: reduce)");

export function prefersReducedMotion(): boolean {
    return mediaQuery.matches;
}

export function subscribeReducedMotion(listener: (reduced: boolean) => void): () => void {
    const onChange = (event: MediaQueryListEvent) => listener(event.matches);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
}
