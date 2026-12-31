import React from "react";
import Button from "../../../ui/Button";
import { options, limits } from "../../../../shared/sensory";
import Entry from "../Entry";
import { Photo } from "./Itinerary";

function StopPicker({ course, draft, change }) {
  const active = String(draft.mapInfo?.point);
  return (
    <div className="course-picker" role="group" aria-label="코스에서 식당 선택">
      {course.map(({ key, point, name, post }, index) => (
        <Button
          key={key}
          aria-pressed={active === String(point)}
          onClick={() =>
            change({
              place: name,
              mapInfo: post.mapInfo,
              dish: draft.place === name && draft.dish ? draft.dish : post.dish,
            })
          }
        >
          <Photo post={post} />
          <span className="course-step">{index + 1}</span>
          {name}
        </Button>
      ))}
    </div>
  );
}

function Flavor({ draft, change }) {
  const tasting = draft.tasting || {};
  const update = (value) => change({ tasting: { ...tasting, ...value } });
  return (
    <>
      <label>
        이 집을 기억할 한마디
        <input
          maxLength={limits.signature}
          value={tasting.signature || ""}
          onChange={(e) => update({ signature: e.target.value })}
          placeholder="끝 조각엔 소금만 톡."
        />
      </label>
      <h2 className="course-sub">첫입에 가장 선명한 맛</h2>
      <div className="walk-pills course-flavors">
        {options.lead.map((lead) => (
          <Button
            key={lead}
            aria-pressed={tasting.lead === lead}
            onClick={() =>
              update({
                lead: tasting.lead === lead ? "" : lead,
                nuance: "",
                support: "",
                intensity: "",
              })
            }
          >
            {lead}
          </Button>
        ))}
      </div>
    </>
  );
}

export default function StopEntry(props) {
  return (
    <div className="walk-body">
      <div className="walk-lead">
        <span>산책 코스 · 방문 기록</span>
        <h1>{props.draft.id ? "한 끼 다듬기" : "어디에 들르셨나요?"}</h1>
      </div>
      <Entry
        {...props}
        before={<StopPicker {...props} />}
        after={<Flavor {...props} />}
      />
    </div>
  );
}
