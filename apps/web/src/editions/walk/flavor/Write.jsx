import React from "react";
import { Check, MapPin } from "lucide-react";
import { options, limits } from "../../../../shared/sensory";
import Button from "../../../ui/Button";
import Entry from "../Entry";

function Tasting({ draft, change, places }) {
  const t = draft.tasting || {};
  const textures = t.textures || [];
  const set = (next) => change({ tasting: { ...t, ...next } });
  function texture(word) {
    set({
      textures: textures.includes(word)
        ? textures.filter((w) => w !== word)
        : [...textures, word].slice(-limits.textures),
    });
  }
  function lead(word) {
    set({
      lead: t.lead === word ? "" : word,
      nuance: "",
      support: "",
      intensity: "",
    });
  }
  const active = places.find(
    (p) => String(p.point) === String(draft.mapInfo?.point),
  );
  return (
    <>
      <div className="walk-lead">
        <span>내 입맛 지도에 남기기</span>
        <h1>한입에 어떤 느낌이 났어요?</h1>
      </div>
      <div className="walk-field-title">식감 · 두 가지까지</div>
      <div className="walk-pills">
        {options.textures.map((w) => (
          <Button
            key={w}
            onClick={() => texture(w)}
            aria-pressed={textures.includes(w)}
          >
            {w}
          </Button>
        ))}
      </div>
      <div className="walk-field-title">첫맛</div>
      <div className="walk-pills">
        {options.lead.map((w) => (
          <Button key={w} onClick={() => lead(w)} aria-pressed={w === t.lead}>
            {w}
          </Button>
        ))}
      </div>
      <label>
        떠오른 재료
        <input
          placeholder="구운 빵가루, 돼지 등심"
          value={t.ingredient || ""}
          maxLength={limits.ingredient}
          onChange={(e) => set({ ingredient: e.target.value })}
        />
      </label>
      {places.length > 0 && (
        <>
          <div className="walk-field-title">다녀온 식당</div>
          <div className="walk-pills flavor-stops">
            {places.map((p) => (
              <Button
                key={p.key}
                aria-pressed={active === p}
                onClick={() =>
                  change({
                    place: p.name,
                    dish: p.post.dish,
                    mapInfo: p.post.mapInfo,
                  })
                }
              >
                {active === p ? <Check size={15} /> : <MapPin size={15} />}
                {p.name}
              </Button>
            ))}
            <Button
              onClick={() =>
                change({ place: "", dish: "", mapInfo: undefined })
              }
            >
              직접 입력
            </Button>
          </div>
        </>
      )}
    </>
  );
}

export default function Write(props) {
  return (
    <div className="flavor-write">
      <Entry {...props} before={<Tasting {...props} />} />
    </div>
  );
}
