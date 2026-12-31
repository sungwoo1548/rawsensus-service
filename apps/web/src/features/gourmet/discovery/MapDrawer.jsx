import React, { useRef, useState, useLayoutEffect } from "react";
import { ChevronUp } from "lucide-react";
import Button from "../../../ui/Button";

export default function MapDrawer({ item, hasMap, children }) {
  const [expanded, setExpanded] = useState(false);
  const start = useRef(null);
  const moved = useRef(false);
  const body = useRef(null);
  useLayoutEffect(() => {
    body.current.scrollTop = 0;
  }, [item.id, expanded]);
  return (
    <div className="gd-drawer" data-expanded={expanded || undefined}>
      {hasMap && (
        <Button
          className="gd-handle"
          aria-label={expanded ? "메뉴 접기" : "메뉴 펼치기"}
          aria-expanded={expanded}
          onPointerDown={(e) => {
            start.current = e.clientY;
            moved.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (start.current === null) return;
            const diff = e.clientY - start.current;
            start.current = null;
            if (Math.abs(diff) < 22) return;
            moved.current = true;
            setExpanded(diff < 0);
          }}
          onPointerCancel={() => {
            start.current = null;
          }}
          onClick={(e) => {
            if (!moved.current || e.detail === 0)
              setExpanded((value) => !value);
          }}
        >
          <span />
          <ChevronUp size={17} />
        </Button>
      )}
      <div className="gd-drawer-body" ref={body}>
        {children}
      </div>
    </div>
  );
}
