import Button from "./Button";
import React, { useRef, useEffect } from "react";
import { X } from "lucide-react";
export default function Sheet({ title, children, close, action = null }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    // Keep the commit row within the visual viewport when a mobile keyboard is present.
    const viewport = window.visualViewport;
    const adjust = () => {
      if (!viewport) return;
      el.style.maxHeight = Math.floor(viewport.height * 0.94) + "px";
      el.style.bottom =
        Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) +
        "px";
    };
    adjust();
    viewport?.addEventListener("resize", adjust);
    viewport?.addEventListener("scroll", adjust);
    return () => {
      viewport?.removeEventListener("resize", adjust);
      viewport?.removeEventListener("scroll", adjust);
      el.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (
          e.target === ref.current &&
          e.clientY < ref.current.getBoundingClientRect().top
        )
          close();
      }}
    >
      <div className="sheet-heading">
        <h2 id="sheet-title">{title}</h2>
        {action}
        <Button aria-label="닫기" onClick={close}>
          <X size={22} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
