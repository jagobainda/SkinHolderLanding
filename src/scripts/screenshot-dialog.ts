document.querySelectorAll<HTMLButtonElement>(".enlarge").forEach(trigger => {
    const dialog = document.getElementById(trigger.getAttribute("aria-controls")!) as HTMLDialogElement;
    const close = dialog.querySelector("button")!;
    const viewer = dialog.querySelector<HTMLElement>(".viewer")!;
    let startedOnBackdrop = false;

    trigger.hidden = false;
    trigger.addEventListener("click", () => {
        trigger.focus({ preventScroll: true });
        if (document.documentElement.clientWidth < window.innerWidth) {
            document.documentElement.style.scrollbarGutter = "stable";
        }
        dialog.showModal();
        viewer.scrollTo(0, 0);
    });
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
        if (!document.querySelector("dialog:modal")) document.documentElement.style.scrollbarGutter = "";
    });
    dialog.addEventListener("pointerdown", event => {
        startedOnBackdrop = event.target === dialog;
    });
    dialog.addEventListener("click", event => {
        if (startedOnBackdrop && document.elementFromPoint(event.clientX, event.clientY) === dialog) dialog.close();
    });
    dialog.addEventListener("keydown", event => {
        if (event.key !== "Tab") return;
        event.preventDefault();
        if (document.activeElement === close) viewer.focus();
        else close.focus();
    });
});
