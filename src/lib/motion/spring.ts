export class Spring {
    private target: number;
    private velocity = 0;
    private frame = 0;
    private last = 0;

    constructor(
        private value: number,
        private readonly onUpdate: (value: number) => void,
    ) {
        this.target = value;
    }

    to(target: number): void {
        this.target = target;
        if (!this.frame) {
            this.last = performance.now();
            this.frame = requestAnimationFrame(this.tick);
        }
    }

    private readonly tick = (now: number): void => {
        const dt = Math.min(Math.max((now - this.last) / 1000, 0), 0.064);
        this.last = now;
        const w = 28;
        const y = this.value - this.target;
        const c = this.velocity + w * y;
        const e = Math.exp(-w * dt);
        this.value = this.target + (y + c * dt) * e;
        this.velocity = (this.velocity - w * c * dt) * e;

        if (Math.abs(this.value - this.target) < 0.08 && Math.abs(this.velocity) < 0.2) {
            this.finish();
            return;
        }
        this.onUpdate(this.value);
        this.frame = requestAnimationFrame(this.tick);
    };

    finish(target = this.target): void {
        this.dispose();
        this.value = this.target = target;
        this.velocity = 0;
        this.onUpdate(this.value);
    }

    dispose(): void {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
    }
}
