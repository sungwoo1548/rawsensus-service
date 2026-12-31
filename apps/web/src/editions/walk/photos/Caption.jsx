import React from "react";
import Button from "../../../ui/Button";
import Entry from "../Entry";
import { limits, options } from "../../../../shared/sensory";
import "./book.css";

function Feel({ draft, change }) {
  const tasting = draft.tasting || {};
  const values = tasting.textures || [];
  function toggle(key) {
    const textures = values.includes(key)
      ? values.filter((t) => t !== key)
      : [...values, key];
    change({ tasting: { ...tasting, textures } });
  }
  return (
    <div className="bite-feel">
      <p>
        사진에 담기지 않는 식감 <small>최대 두 가지</small>
      </p>
      <div className="walk-pills">
        {options.textures.map((t) => (
          <Button
            key={t}
            aria-pressed={values.includes(t)}
            disabled={values.length >= limits.textures && !values.includes(t)}
            onClick={() => toggle(t)}
          >
            {t}
          </Button>
        ))}
      </div>
    </div>
  );
}
export default function Caption(props) {
  const { photo, change, places, draft } = props;
  return (
    <div className="walk-body bite-caption">
      <div className="walk-lead">
        <span>한입 핀 · 사진 기록</span>
        <h1>어떤 한입을 남길까요?</h1>
      </div>
      {photo}
      <div className="bite-picks">
        {places.map(({ post }) => (
          <Button
            key={post.id}
            aria-pressed={post.place === draft.place}
            onClick={() =>
              change({
                place: post.place,
                dish: post.dish,
                mapInfo: post.mapInfo,
              })
            }
          >
            {post.img && <img src={post.img} alt="" />}
            {post.place}
          </Button>
        ))}
      </div>
      <Entry
        {...props}
        noPhoto
        submit="사진첩에 남기기"
        before={
          <label>
            사진 한 줄 소개
            <input
              value={draft.tasting?.signature || ""}
              maxLength={limits.signature}
              placeholder="끝 조각엔 소금만 톡."
              onChange={(e) =>
                change({
                  tasting: { ...draft.tasting, signature: e.target.value },
                })
              }
            />
          </label>
        }
        after={<Feel {...props} />}
      />
    </div>
  );
}
