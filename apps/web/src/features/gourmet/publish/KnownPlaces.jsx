import React from "react";
import { MapPin } from "lucide-react";
import Button from "../../../ui/Button";

// Ask before reusing a pin. Different branches can share a restaurant name.
export default function KnownPlaces({ items, form, change }) {
  const matches = new Map();
  for (const m of items) {
    if (!m.point || m.place !== form.place.trim()) continue;
    const key = m.point.join(",");
    if (!matches.has(key)) matches.set(key, m);
  }
  if (!matches.size) return null;
  return (
    <div className="ge-reuse">
      <b>이 위치에서 드셨나요?</b>
      {Array.from(matches, ([key, m]) => (
        <Button
          key={key}
          onClick={() =>
            change({ point: m.point, address: m.address || form.address })
          }
        >
          <MapPin size={15} />
          {m.address || m.place + " · " + key}
        </Button>
      ))}
    </div>
  );
}
