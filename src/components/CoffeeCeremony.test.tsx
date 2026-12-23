import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CoffeeCeremony from "./CoffeeCeremony";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mount(reduced = false) {
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  vi.stubGlobal("matchMedia", () => motion);
  let setVisible!: (visible: boolean) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        setVisible = (isIntersecting) =>
          act(() => {
            callback([{ isIntersecting }]);
          });
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  let paused = true;
  const play = vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockImplementation(function (this: HTMLMediaElement) {
      paused = false;
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
  const pause = vi
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(function (this: HTMLMediaElement) {
      paused = true;
      this.dispatchEvent(new Event("pause"));
    });
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(
    () => paused,
  );
  const { container, unmount } = render(<CoffeeCeremony />);
  const video = container.querySelector("video")!;
  return { motion, setVisible, disconnect, video, play, pause, unmount };
}

it("respects reduced motion until play is explicitly selected", () => {
  const { setVisible, play, pause, motion } = mount(true);
  setVisible(true);
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Play ceremony" }));
  expect(play).toHaveBeenCalledOnce();
  act(() => {
    motion.dispatchEvent(new Event("change"));
  });
  expect(pause).toHaveBeenCalledOnce();
});

it("pauses off screen and preserves manual pause on return", () => {
  const { setVisible, play, pause, unmount, disconnect } = mount();
  setVisible(true);
  setVisible(false);
  expect(pause).toHaveBeenCalledOnce();
  setVisible(true);
  expect(play).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("button", { name: "Pause ceremony" }));
  setVisible(false);
  setVisible(true);
  expect(play).toHaveBeenCalledTimes(2);
  unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});

it("seeks to each scene while paused and falls back to the poster after a playback error", () => {
  const { video, play } = mount(true);
  for (const [name, start] of [
    ["Roast", 11],
    ["Pour", 5.5],
    ["Brew", 0],
  ] as const) {
    const button = screen.getByRole("button", { name });
    fireEvent.click(button);
    expect(video.currentTime).toBe(start);
    expect(button).toHaveAttribute("aria-pressed", "true");
  }
  expect(play).not.toHaveBeenCalled();
  fireEvent.error(video);
  expect(screen.getByRole("img", { name: /jebena/i })).toBeVisible();
  expect(screen.queryByRole("group")).toBeNull();
});
