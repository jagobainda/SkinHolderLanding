import { prefersReducedMotion, subscribeReducedMotion } from "../lib/motion/reduced-motion";
import { Spring } from "../lib/motion/spring";

const group = document.querySelector<HTMLElement>(".segmented-group")!;
const indicator = group.querySelector<HTMLElement>(".segmented-indicator")!;
const radios = [...group.querySelectorAll<HTMLInputElement>("input")];
const position = () => radios.findIndex(radio => radio.checked) * 100;
const spring = new Spring(position(), x => {
    indicator.style.transform = `translateX(${x}%)`;
});

function sync(): void {
    spring.finish(position());
}

function select(): void {
    if (prefersReducedMotion()) sync();
    else spring.to(position());
}

sync();
indicator.hidden = false;
group.dataset.springReady = "true";
group.addEventListener("change", select);
window.addEventListener("pageshow", sync);
subscribeReducedMotion(reduced => {
    if (reduced) sync();
});
