const lifetime = new AbortController();
const options = { signal: lifetime.signal };

document.querySelectorAll<HTMLButtonElement>(".enlarge").forEach(trigger => {
    const dialog = document.getElementById(trigger.getAttribute("aria-controls")!) as HTMLDialogElement;
    const close = dialog.querySelector("button")!;
    const viewer = dialog.querySelector<HTMLElement>(".viewer")!;

    trigger.hidden = false;
    trigger.addEventListener(
        "click",
        () => {
            trigger.focus({ preventScroll: true });
            if (document.documentElement.clientWidth < window.innerWidth) {
                document.documentElement.style.scrollbarGutter = "stable";
            }
            dialog.showModal();
            viewer.scrollTo(0, 0);
        },
        options,
    );
    close.addEventListener("click", () => dialog.close(), options);
    dialog.addEventListener(
        "close",
        () => {
            if (!document.querySelector("dialog:modal")) document.documentElement.style.scrollbarGutter = "";
        },
        options,
    );
    dialog.addEventListener(
        "click",
        event => {
            if (event.target === dialog) dialog.close();
        },
        options,
    );
    dialog.addEventListener(
        "keydown",
        event => {
            if (event.key !== "Tab") return;
            event.preventDefault();
            if (document.activeElement === close) viewer.focus();
            else close.focus();
        },
        options,
    );
});

window.addEventListener("pagehide", event => {
    if (!event.persisted) lifetime.abort();
});
