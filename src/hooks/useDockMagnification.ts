import { useEffect, useRef } from "react";

export function useDockMagnification(suspended: boolean, reduced: boolean) {
  const dock = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = dock.current;
    if (!element) return;
    const root: HTMLElement = element;
    const buttons = [...root.querySelectorAll<HTMLButtonElement>(".dock-item")];
    const icons = buttons.map(
      (button) => button.querySelector<HTMLElement>(".app-icon")!,
    );
    const glass = root.querySelector<HTMLElement>(".dock-glass")!;
    let frame = 0,
      last = 0,
      dockWidth = 334;
    let centers: number[] = [];
    const current = buttons.map(() => 0),
      target = buttons.map(() => 0);
    function draw(now: number) {
      const dt = Math.min(32, now - (last || now - 16));
      last = now;
      const easing = 1 - Math.exp(-dt / 65);
      let moving = false;
      for (let i = 0; i < current.length; i++) {
        current[i] += (target[i] - current[i]) * easing;
        if (Math.abs(target[i] - current[i]) < 0.001) current[i] = target[i];
        else moving = true;
      }
      const extras = current.map((value) => value * 19);
      const total = extras.reduce((a, b) => a + b, 0);
      let preceding = 0;
      buttons.forEach((button, index) => {
        const shift = preceding + extras[index] / 2 - total / 2;
        button.style.transform = `translate3d(${shift}px,0,0)`;
        icons[index].style.transform =
          `translate3d(0,${-current[index] * 13}px,0) scale(${1 + current[index] * 0.35})`;
        preceding += extras[index];
      });
      glass.style.transform = `scaleX(${1 + total / dockWidth})`;
      frame = moving ? requestAnimationFrame(draw) : 0;
      if (!moving) last = 0;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function enter(event: PointerEvent) {
      if (suspended || reduced || event.pointerType !== "mouse") return;
      // Measure once when entering, not on every pointer movement or frame.
      const bounds = root.getBoundingClientRect();
      dockWidth = bounds.width || 334;
      centers = buttons.map(
        (button) =>
          bounds.left + button.offsetLeft + button.offsetWidth / 2 + 12,
      );
      move(event);
    }
    function move(event: PointerEvent) {
      if (
        suspended ||
        reduced ||
        event.pointerType !== "mouse" ||
        !centers.length
      )
        return;
      centers.forEach((center, i) => {
        const distance = Math.min(1, Math.abs(event.clientX - center) / 135);
        target[i] = (Math.cos(distance * Math.PI) + 1) / 2;
      });
      schedule();
    }
    function leave() {
      target.fill(0);
      centers = [];
      schedule();
    }
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      buttons.forEach((button) => button.style.removeProperty("transform"));
      icons.forEach((icon) => icon.style.removeProperty("transform"));
      glass.style.removeProperty("transform");
    };
  }, [suspended, reduced]);
  return dock;
}
