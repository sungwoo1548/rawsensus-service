import Button from "../../ui/Button";
import React from "react";
import BookmarkButton from "../../ui/BookmarkButton";
import { toggleBookmark } from "../guide/bookmarks";
import { ChevronRight, MapPin } from "lucide-react";
import { entries } from "../guide/catalog";

export default function TasteMatch({
  selected,
  data,
  save,
  openGuide,
  suggestion,
  cycle,
}) {
  const matches = selected.filter(
    (s, index) =>
      s.match &&
      selected.findIndex((x) => x.match?.[0] === s.match[0]) === index,
  );
  const match = matches[suggestion] || matches[0];
  const entry = match && entries[match.match[0]];
  const saved = entry && data.saved?.includes(entry.id);

  if (!entry)
    return selected.some((s) => s.match === null) ? (
      <p>
        아직 이 기준에 맞춰 추천할 메뉴가 없어요. 가이드에서 다른 한 끼를
        찾아보세요.
      </p>
    ) : null;

  return (
    <section className="taste-match">
      <div className="suggest-title">
        <h2>입맛에 맞을 만한 한 끼</h2>
        {matches.length > 1 && (
          <Button onClick={() => cycle((suggestion + 1) % matches.length)}>
            다른 메뉴 <ChevronRight size={15} />
          </Button>
        )}
      </div>
      <div className="match-img">
        <Button
          aria-label={entry.name + " 평가 노트"}
          onClick={() => openGuide(entry.id)}
        >
          <img src={entry.img} alt={entry.dish} />
        </Button>
        <BookmarkButton
          className="match-save"
          label={entry.name}
          saved={saved}
          size={20}
          onToggle={() => toggleBookmark(data, save, entry.id)}
        />
      </div>
      <Button className="taste-link" onClick={() => openGuide(entry.id)}>
        {entry.dish}
        <ChevronRight size={19} />
      </Button>
      <small>
        <MapPin size={14} />
        {entry.area} · {entry.name} · 가상 식당{" "}
        <Button
          className="match-locate"
          onClick={() => openGuide("map:" + entry.id)}
        >
          지도 보기
        </Button>
      </small>
      <p>
        <strong>
          {match.dimension.label} · {match.meaning}
        </strong>
        <br />
        {match.match[1]}
      </p>
    </section>
  );
}
