import { useEffect } from "react";

// On mobile the keyboard can shrink only the visual viewport. Keep the
// active field and the editor's save action above it, without blocking zoom.
export default function useKeyboard(viewport) {
  useEffect(() => {
    const visual = window.visualViewport;
    if (!visual) return;
    const main = viewport.current;
    const frame = main.parentElement;
    function sync() {
      const keyboard = visual.scale === 1 && innerHeight - visual.height > 110;
      frame.toggleAttribute("data-keyboard", keyboard);
      if (!keyboard) return;
      frame.style.setProperty("--visible-height", visual.height + "px");
      frame.style.setProperty("--visible-top", visual.offsetTop + "px");
      const control = document.activeElement;
      if (
        control instanceof HTMLElement &&
        main.contains(control) &&
        control.matches("input,textarea") &&
        !control.closest("dialog")
      ) {
        control.scrollIntoView({ block: "nearest" });
      }
    }
    visual.addEventListener("resize", sync);
    visual.addEventListener("scroll", sync);
    return () => {
      visual.removeEventListener("resize", sync);
      visual.removeEventListener("scroll", sync);
    };
  }, [viewport]);
}
