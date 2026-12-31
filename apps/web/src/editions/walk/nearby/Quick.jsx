import React from "react";
import { Check, MapPin } from "lucide-react";
import Entry from "../Entry";
import Button from "../../../ui/Button";
import { options } from "../../../../shared/sensory";
import "./directory.css";
export default function Quick(props) {
  const { draft, change, ranked } = props;
  const tasting = draft.tasting || {};
  const lead = tasting.lead;
  return (
    <div className="walk-body">
      <div className="walk-lead">
        <span>가까운 한 끼 · 빠른 기록</span>
        <h1>어디에서 먹었나요?</h1>
      </div>
      <div className="near-presets">
        {ranked.map(({ post }) => {
          const same = post.place === draft.place;
          return (
            <Button
              key={post.id}
              aria-pressed={same}
              onClick={() =>
                change({
                  place: post.place,
                  dish: post.dish,
                  mapInfo: post.mapInfo,
                })
              }
            >
              {same ? <Check size={17} /> : <MapPin size={17} />}
              <b>{post.place}</b>
              <span>{post.dish}</span>
            </Button>
          );
        })}
      </div>
      <Entry
        {...props}
        before={
          <>
            <p className="near-prompt">가장 먼저 느낀 맛</p>
            <div className="walk-pills">
              {options.lead.map((t) => (
                <Button
                  key={t}
                  aria-pressed={lead === t}
                  onClick={() =>
                    change({
                      tasting: {
                        ...tasting,
                        lead: lead === t ? "" : t,
                        nuance: "",
                        support: "",
                        intensity: "",
                      },
                    })
                  }
                >
                  {t}
                </Button>
              ))}
            </div>
          </>
        }
        submit="한 끼 남기기"
      />
    </div>
  );
}
