import { render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CoffeeSteam from "./CoffeeSteam";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("pauses steam offscreen and when reduced motion is requested", () => {
  const media = Object.assign(new EventTarget(), { matches: true });
  vi.stubGlobal("matchMedia", () => media);
  let setVisible!: (visible: boolean) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        setVisible = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect = disconnect;
    },
  );

  const request = vi.fn().mockReturnValue(7);
  const cancel = vi.fn();
  vi.stubGlobal("requestAnimationFrame", request);
  vi.stubGlobal("cancelAnimationFrame", cancel);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    canvas: { width: 8, height: 8 },
    createImageData: () => ({ data: new Uint8ClampedArray(8 * 8 * 4) }),
  } as unknown as CanvasRenderingContext2D);

  const { container, unmount } = render(<CoffeeSteam />);
  expect(container.querySelector("canvas")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  setVisible(true);
  expect(request).not.toHaveBeenCalled();

  media.matches = false;
  media.dispatchEvent(new Event("change"));
  expect(request).toHaveBeenCalledTimes(1);
  setVisible(false);
  expect(cancel).toHaveBeenCalledWith(7);
  setVisible(true);
  expect(request).toHaveBeenCalledTimes(2);
  unmount();
  expect(disconnect).toHaveBeenCalledOnce();
  media.dispatchEvent(new Event("change"));
  expect(request).toHaveBeenCalledTimes(2);
});
